# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 5 CODE HERE BEFORE RUNNING]
"""
scripts/streaming_processor.py
Steps 5.2–5.5: Spark Structured Streaming processor reading CSV batches from HDFS.

Run modes (pick via --mode):
  console_raw      Step 5.2: explicit schema stream printed directly to console
  window_update    Step 5.3: event-time window + watermark in UPDATE mode
  window_append    Step 5.3: event-time window + watermark in APPEND mode
  parquet_append   Step 5.4: Parquet output in APPEND mode with checkpoint recovery
  enrich_predict   Step 5.5: join w/ Station_Information + apply saved regression model

Page 14 Notes Applied:
- Sets spark.sql.session.timeZone = UTC so event-time windows never shift.
- Always uses a fresh checkpoint folder when changing window/grouping logic!
- Run as a script (not hidden inside Jupyter) so console micro-batches are clearly visible.
"""

from __future__ import annotations

import argparse
import os
from pathlib import Path

from pyspark.ml import PipelineModel
from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.types import DoubleType, IntegerType, StringType, StructField, StructType

# Explicit schema REQUIRED by Spark Structured Streaming (Step 5.2)
STREAM_SCHEMA = StructType([
    StructField("ObjectId2", IntegerType(), True),
    StructField("Station_Name", StringType(), True),
    StructField("Station_Operator", StringType(), True),
    StructField("Zip_Postal_Code", StringType(), True),
    StructField("Start_Time_Zone", StringType(), True),
    StructField("Start_Timestamp_UTC", StringType(), True),
    StructField("Duration_Hours_Calc", DoubleType(), True),
    StructField("Energy_kWh", DoubleType(), True),
    StructField("Port_Type", StringType(), True),
])


def main() -> None:
    parser = argparse.ArgumentParser(description="Spark Structured Streaming EV Charging Processor (No Kafka).")
    parser.add_argument(
        "--mode",
        choices=["console_raw", "window_update", "window_append", "parquet_append", "enrich_predict"],
        default="console_raw",
    )
    parser.add_argument("--window", default="1 day", help="Event-time window duration (e.g., '1 hour', '1 day').")
    parser.add_argument("--watermark", default="2 days", help="Watermark delay (e.g., '2 hours', '2 days').")
    parser.add_argument("--checkpoint-tag", default="v1", help="Change tag (e.g. v2) when altering window/grouping!")
    args = parser.parse_args()

    linux_user = os.environ.get("USER", "yourname")
    hdfs_base = f"hdfs://localhost:9000/user/{linux_user}/ev_project"
    stream_input = f"{hdfs_base}/streaming_input"
    checkpoint_dir = f"{hdfs_base}/checkpoints/{args.mode}_{args.checkpoint_tag}"
    parquet_out = f"{hdfs_base}/streaming_output/{args.mode}_{args.checkpoint_tag}"

    spark = (
        SparkSession.builder
        .appName(f"EV_Streaming_{args.mode}")
        .config("spark.sql.session.timeZone", "UTC")
        .getOrCreate()
    )
    spark.sparkContext.setLogLevel("WARN")

    print(f"Spark Version:  {spark.version}")
    print(f"Mode:           {args.mode}")
    print(f"Watching HDFS:  {stream_input}")
    print(f"Checkpoint dir: {checkpoint_dir}")

    raw_stream = (
        spark.readStream
        .schema(STREAM_SCHEMA)
        .option("header", True)
        .option("maxFilesPerTrigger", 1)
        .csv(stream_input)
        .withColumn("event_time", F.to_timestamp("Start_Timestamp_UTC", "yyyy-MM-dd HH:mm:ss"))
        .withColumn("Year", F.year("event_time"))
        .withColumn("Month", F.month("event_time"))
        .withColumn("Hour", F.hour("event_time"))
        .withColumn("DayOfWeek", F.dayofweek("event_time"))
        .withColumn("Is_Weekend", F.when(F.dayofweek("event_time").isin(1, 7), 1).otherwise(0))
    )

    if args.mode == "console_raw":
        query = (
            raw_stream.select("ObjectId2", "Station_Name", "event_time", "Energy_kWh", "Zip_Postal_Code")
            .writeStream
            .format("console")
            .outputMode("append")
            .option("truncate", False)
            .option("numRows", 10)
            .option("checkpointLocation", checkpoint_dir)
            .start()
        )
    elif args.mode in ("window_update", "window_append"):
        out_mode = "update" if args.mode == "window_update" else "append"
        windowed = (
            raw_stream
            .withWatermark("event_time", args.watermark)
            .groupBy(
                F.window("event_time", args.window),
                F.col("Zip_Postal_Code"),
            )
            .agg(
                F.count("*").alias("Total_Sessions"),
                F.round(F.sum("Energy_kWh"), 3).alias("Total_Energy_kWh"),
            )
        )
        query = (
            windowed.writeStream
            .format("console")
            .outputMode(out_mode)
            .option("truncate", False)
            .option("checkpointLocation", checkpoint_dir)
            .start()
        )
    elif args.mode == "parquet_append":
        # Note: in append mode, watermarked windows are written ONLY once later data moves past the watermark!
        windowed_flat = (
            raw_stream
            .withWatermark("event_time", args.watermark)
            .groupBy(
                F.window("event_time", args.window),
                F.col("Zip_Postal_Code"),
            )
            .agg(
                F.count("*").alias("Total_Sessions"),
                F.round(F.sum("Energy_kWh"), 3).alias("Total_Energy_kWh"),
            )
            .select(
                F.col("window.start").alias("window_start"),
                F.col("window.end").alias("window_end"),
                "Zip_Postal_Code",
                "Total_Sessions",
                "Total_Energy_kWh",
            )
        )
        query = (
            windowed_flat.writeStream
            .format("parquet")
            .outputMode("append")
            .option("path", parquet_out)
            .option("checkpointLocation", checkpoint_dir)
            .start()
        )
    else:
        # Step 5.5: Static lookup join + apply saved regression model
        lookup_path = f"{hdfs_base}/processed/station_information"
        stations_lookup = spark.read.parquet(lookup_path).select(
            F.col("Station_Name").alias("Lookup_Station_Name"),
            F.col("Address_Clean").alias("Station_Address"),
        )
        model_path = f"{hdfs_base}/models/regression/energy_lr_model"
        local_fallback = Path(__file__).resolve().parent.parent / "models" / "regression" / "energy_lr_model"
        chosen_model_path = model_path if local_fallback.exists() is False else f"file://{local_fallback.resolve()}"
        reg_model = PipelineModel.load(chosen_model_path)

        enriched = raw_stream.join(
            stations_lookup,
            raw_stream["Station_Name"] == stations_lookup["Lookup_Station_Name"],
            "left",
        )
        scored = reg_model.transform(enriched).select(
            "ObjectId2",
            "Station_Name",
            "Station_Address",
            "event_time",
            F.round("Energy_kWh", 3).alias("Actual_kWh"),
            F.round("prediction", 3).alias("Predicted_kWh"),
        )
        query = (
            scored.writeStream
            .format("console")
            .outputMode("append")
            .option("truncate", False)
            .option("numRows", 10)
            .option("checkpointLocation", checkpoint_dir)
            .start()
        )

    print("Streaming query started. Press Ctrl+C to stop cleanly.")
    query.awaitTermination()


if __name__ == "__main__":
    main()
