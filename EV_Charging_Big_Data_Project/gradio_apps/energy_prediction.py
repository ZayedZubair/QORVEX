# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 4 CODE HERE BEFORE RUNNING]
"""
gradio_apps/energy_prediction.py
Step 4.8 (App 1 of 2): Standalone Gradio 6.32.0 app for predicting EV charging
session Energy_kWh using the saved PySpark MLlib LinearRegression PipelineModel.

Page 14 Fix Applied:
- Uses ONE output Textbox and ALWAYS returns a single string value (both for
  valid predictions and validation/runtime errors), preventing Gradio's
  single-output mismatch error.
- Logs every prediction/error attempt to data/output/gradio_regression_logs.csv.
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
MODEL_PATH = PROJECT_ROOT / "models" / "regression" / "energy_lr_model"
LOG_PATH = PROJECT_ROOT / "data" / "output" / "gradio_regression_logs.csv"

VALID_OPERATORS = ["BOULDER", "COMM VITALITY", "MUNICIPAL SC", "BOULDERJUNCTION"]
VALID_ZIPS = ["80301", "80302", "80303", "80304", "80305"]
VALID_TZS = ["MDT", "MST"]

spark = (
    SparkSession.builder
    .appName("Gradio_Energy_Regression")
    .config("spark.sql.session.timeZone", "UTC")
    .getOrCreate()
)
model = PipelineModel.load(f"file://{MODEL_PATH.resolve()}") if MODEL_PATH.exists() else None


def log_prediction(status: str, payload: dict, message: str) -> None:
    """Append prediction attempts to a local CSV audit log."""
    LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    write_header = not LOG_PATH.exists()
    with LOG_PATH.open("a", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        if write_header:
            writer.writerow(["timestamp_utc", "status", "inputs", "output_summary"])
        writer.writerow([datetime.now(timezone.utc).isoformat(), status, str(payload), message[:300]])


def predict_energy(
    operator: str,
    zip_code: str,
    time_zone: str,
    year: float,
    month: float,
    hour: float,
    day_of_week: float,
    duration_hours: float,
) -> str:
    payload = {
        "operator": operator, "zip_code": zip_code, "time_zone": time_zone,
        "year": year, "month": month, "hour": hour,
        "day_of_week": day_of_week, "duration_hours": duration_hours,
    }
    try:
        # Input validation
        if model is None:
            msg = f"ERROR: Saved model not found at {MODEL_PATH}. Run notebooks/08_Machine_Learning_Regression.ipynb first."
            log_prediction("MISSING_MODEL", payload, msg)
            return msg

        if operator not in VALID_OPERATORS:
            raise ValueError(f"Station Operator must be one of: {VALID_OPERATORS}")
        if zip_code not in VALID_ZIPS:
            raise ValueError(f"ZIP Code must be one of: {VALID_ZIPS}")
        if time_zone not in VALID_TZS:
            raise ValueError(f"Time Zone must be one of: {VALID_TZS}")

        yr, mo, hr, dow = int(year), int(month), int(hour), int(day_of_week)
        dur = float(duration_hours)
        if not (2018 <= yr <= 2030):
            raise ValueError("Year must be between 2018 and 2030.")
        if not (1 <= mo <= 12):
            raise ValueError("Month must be between 1 and 12.")
        if not (0 <= hr <= 23):
            raise ValueError("Hour must be between 0 and 23.")
        if not (1 <= dow <= 7):
            raise ValueError("Day of Week must be 1 (Sun) through 7 (Sat).")
        if not (0.05 <= dur <= 48.0):
            raise ValueError("Duration (hours) must be between 0.05 and 48.0.")

        is_weekend = 1 if dow in (1, 7) else 0
        row_df = spark.createDataFrame(
            [(operator, zip_code, time_zone, yr, mo, hr, dow, is_weekend, dur)],
            [
                "Station_Operator", "Zip_Postal_Code", "Start_Time_Zone",
                "Year", "Month", "Hour", "DayOfWeek", "Is_Weekend", "Duration_Hours_Calc",
            ],
        )
        pred_kwh = float(model.transform(row_df).select("prediction").collect()[0][0])
        pred_kwh_clamped = max(0.0, pred_kwh)
        result = (
            f"Predicted Energy Consumption: {pred_kwh_clamped:.3f} kWh\n"
            f"Model: Saved PySpark LinearRegression Pipeline (Elastic Net tuned)\n"
            f"Inputs: {operator} | ZIP {zip_code} | {yr}-{mo:02d} {hr:02d}:00 | {dur:.2f} hrs"
        )
        log_prediction("OK", payload, f"{pred_kwh_clamped:.3f} kWh")
        return result

    except Exception as exc:
        tb = traceback.format_exc(limit=3)
        msg = f"INPUT / PREDICTION ERROR: {exc}\n\nDetails:\n{tb}"
        log_prediction("ERROR", payload, str(exc))
        return msg


demo = gr.Interface(
    fn=predict_energy,
    inputs=[
        gr.Dropdown(VALID_OPERATORS, value="BOULDER", label="Station Operator"),
        gr.Dropdown(VALID_ZIPS, value="80302", label="ZIP Postal Code"),
        gr.Dropdown(VALID_TZS, value="MDT", label="Time Zone"),
        gr.Number(value=2023, label="Year (2018–2030)"),
        gr.Number(value=8, label="Month (1–12)"),
        gr.Number(value=18, label="Start Hour (0–23)"),
        gr.Number(value=3, label="Day of Week (1=Sun .. 7=Sat)"),
        gr.Number(value=2.5, label="Planned Plug-In Duration (hours)"),
    ],
    outputs=gr.Textbox(label="Prediction Result / Validation Message", lines=5),
    title="QORVEX — Energy Consumption Predictor (kWh)",
    description="Intelligence in Every Charge. Step 4.8 App 1 — Uses saved PySpark MLlib LinearRegression model. Invalid inputs return a single safe error message.",
)

if __name__ == "__main__":
    demo.launch(server_name="127.0.0.1", server_port=7860)
