# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 4 CODE HERE BEFORE RUNNING]
"""
gradio_apps/demand_classification.py
Step 4.8 (App 2 of 2): Standalone Gradio 6.32.0 app for classifying station-hour
Charging_Demand_Category (Low / Medium / High Demand) using the saved PySpark
RandomForestClassifier (100 trees, maxDepth=5) or LogisticRegression model.

Page 14 Fix Applied:
- Uses ONE output Textbox and ALWAYS returns a single string value (both for
  valid predictions and validation/runtime errors).
- Logs every prediction/error attempt to data/output/gradio_classification_logs.csv.
"""

from __future__ import annotations

import csv
import traceback
from datetime import datetime, timezone
from pathlib import Path

import gradio as gr
from pyspark.ml import PipelineModel
from pyspark.sql import SparkSession

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RF_MODEL_PATH = PROJECT_ROOT / "models" / "classification" / "demand_rf_model"
LOG_PATH = PROJECT_ROOT / "data" / "output" / "gradio_classification_logs.csv"

VALID_OPERATORS = ["BOULDER", "COMM VITALITY", "MUNICIPAL SC", "BOULDERJUNCTION"]
SAMPLE_STATIONS = [
    "BOULDER / JUNCTION ST1",
    "BOULDER / FACILITIES ST1",
    "BOULDER / REC CENTER ST1",
    "BOULDER / CARPENTER PARK1",
    "COMM VITALITY / 1000WALNUT1",
    "MUNICIPAL SC / 1500PEARL1",
]

spark = (
    SparkSession.builder
    .appName("Gradio_Demand_Classification")
    .config("spark.sql.session.timeZone", "UTC")
    .getOrCreate()
)
model = PipelineModel.load(f"file://{RF_MODEL_PATH.resolve()}") if RF_MODEL_PATH.exists() else None


def log_prediction(status: str, payload: dict, message: str) -> None:
    LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    write_header = not LOG_PATH.exists()
    with LOG_PATH.open("a", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        if write_header:
            writer.writerow(["timestamp_utc", "status", "inputs", "output_summary"])
        writer.writerow([datetime.now(timezone.utc).isoformat(), status, str(payload), message[:300]])


def classify_demand(
    station_name: str,
    operator: str,
    demand_hour: float,
    month: float,
    day_of_week: float,
    total_sessions: float,
) -> str:
    payload = {
        "station_name": station_name, "operator": operator,
        "demand_hour": demand_hour, "month": month,
        "day_of_week": day_of_week, "total_sessions": total_sessions,
    }
    try:
        if model is None:
            msg = f"ERROR: Saved model not found at {RF_MODEL_PATH}. Run notebooks/09_Machine_Learning_Classification.ipynb first."
            log_prediction("MISSING_MODEL", payload, msg)
            return msg

        if not station_name or not station_name.strip():
            raise ValueError("Station Name cannot be empty.")
        if operator not in VALID_OPERATORS:
            raise ValueError(f"Operator must be one of: {VALID_OPERATORS}")

        hr, mo, dow, sess = int(demand_hour), int(month), int(day_of_week), int(total_sessions)
        if not (0 <= hr <= 23):
            raise ValueError("Demand Hour must be between 0 and 23.")
        if not (1 <= mo <= 12):
            raise ValueError("Month must be between 1 and 12.")
        if not (1 <= dow <= 7):
            raise ValueError("Day of Week must be 1 (Sun) through 7 (Sat).")
        if not (1 <= sess <= 100):
            raise ValueError("Total Sessions in station-hour must be between 1 and 100.")

        is_weekend = 1 if dow in (1, 7) else 0
        row_df = spark.createDataFrame(
            [(station_name.strip().upper(), operator, hr, mo, dow, is_weekend, sess)],
            ["Station_Name", "Station_Operator", "Demand_Hour", "Month", "DayOfWeek", "Is_Weekend", "Total_Sessions"],
        )

        # Recover class label string directly from the fitted StringIndexer stage
        label_indexer_model = model.stages[0]
        pred_row = model.transform(row_df).select("prediction", "probability").collect()[0]
        pred_idx = int(pred_row["prediction"])
        pred_label = label_indexer_model.labels[pred_idx]
        probs = [round(float(p) * 100, 1) for p in pred_row["probability"]]
        prob_str = ", ".join(f"{lbl}: {p}%" for lbl, p in zip(label_indexer_model.labels, probs))

        result = (
            f"Predicted Demand Category: {pred_label}\n"
            f"Class Probabilities: {prob_str}\n"
            f"Model: Saved PySpark Random Forest (100 trees, maxDepth=5)\n"
            f"Unit: Station-Hour (train-only P33/P67 thresholds)"
        )
        log_prediction("OK", payload, pred_label)
        return result

    except Exception as exc:
        tb = traceback.format_exc(limit=3)
        msg = f"INPUT / PREDICTION ERROR: {exc}\n\nDetails:\n{tb}"
        log_prediction("ERROR", payload, str(exc))
        return msg


demo = gr.Interface(
    fn=classify_demand,
    inputs=[
        gr.Dropdown(SAMPLE_STATIONS, value="BOULDER / JUNCTION ST1", allow_custom_value=True, label="Station Name"),
        gr.Dropdown(VALID_OPERATORS, value="BOULDER", label="Station Operator"),
        gr.Number(value=18, label="Demand Hour (0–23)"),
        gr.Number(value=8, label="Month (1–12)"),
        gr.Number(value=3, label="Day of Week (1=Sun .. 7=Sat)"),
        gr.Number(value=3, label="Active / Total Sessions in Hour (1–100)"),
    ],
    outputs=gr.Textbox(label="Demand Classification / Validation Message", lines=5),
    title="QORVEX — Charging Demand Classifier",
    description="Intelligence in Every Charge. Step 4.8 App 2 — Uses saved PySpark Random Forest (100 trees, depth 5). Invalid inputs return a single safe error message.",
)

if __name__ == "__main__":
    demo.launch(server_name="127.0.0.1", server_port=7861)
