# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 4 CODE HERE BEFORE RUNNING]
"""
gradio_apps/ev_ml_studio.py
Unified Commercial ML Studio for QORVEX — Intelligence in Every Charge.
(Port 7862).

Note: This studio complements — and does NOT replace — the two standalone
Step 4.8 apps required by your instructor brief:
  - gradio_apps/energy_prediction.py      (Port 7860)
  - gradio_apps/demand_classification.py  (Port 7861)

Features:
1. Energy Consumption Prediction (kWh) — saved PySpark LinearRegression model
2. Charging Demand Classification (Low / Medium / High) — saved Random Forest
   (displays class probabilities ONLY when supported by the loaded model)
3. Profit Estimation (PKR) — exact shared formulas across Web, Power BI & Gradio
4. Model Evaluation — reads real metrics from data/output/web_analytics_bundle.json
   or honestly states "Pending model training" (zero fake scores).

Run locally (WSL Ubuntu 22.04, ~/bda venv):
  source ~/bda/bin/activate
  python3 EV_Charging_Big_Data_Project/gradio_apps/ev_ml_studio.py
"""

from __future__ import annotations

import json
import traceback
from pathlib import Path

import gradio as gr
from pyspark.ml import PipelineModel
from pyspark.sql import SparkSession

PROJECT_ROOT = Path(__file__).resolve().parent.parent
REG_MODEL_PATH = PROJECT_ROOT / "models" / "regression" / "energy_lr_model"
CLF_MODEL_PATH = PROJECT_ROOT / "models" / "classification" / "demand_rf_model"
BUNDLE_PATH = PROJECT_ROOT / "data" / "output" / "web_analytics_bundle.json"

VALID_OPERATORS = ["BOULDER", "COMM VITALITY", "MUNICIPAL SC", "BOULDERJUNCTION"]
VALID_ZIPS = ["80301", "80302", "80303", "80304", "80305"]
VALID_TZS = ["MDT", "MST"]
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
    .appName("QORVEX_ML_Studio")
    .config("spark.sql.session.timeZone", "UTC")
    .getOrCreate()
)

reg_model = PipelineModel.load(f"file://{REG_MODEL_PATH.resolve()}") if REG_MODEL_PATH.exists() else None
clf_model = PipelineModel.load(f"file://{CLF_MODEL_PATH.resolve()}") if CLF_MODEL_PATH.exists() else None


def predict_energy_tab(
    operator: str,
    zip_code: str,
    time_zone: str,
    year: float,
    month: float,
    hour: float,
    day_of_week: float,
    duration_hours: float,
) -> str:
    try:
        if reg_model is None:
            return (
                "MODEL STATUS: Pending training.\n"
                f"Expected saved model at: {REG_MODEL_PATH}\n"
                "Run notebooks/08_Machine_Learning_Regression.ipynb first."
            )
        yr, mo, hr, dow = int(year), int(month), int(hour), int(day_of_week)
        dur = float(duration_hours)
        if not (2018 <= yr <= 2030):
            raise ValueError("Year must be between 2018 and 2030.")
        if not (1 <= mo <= 12):
            raise ValueError("Month must be between 1 and 12.")
        if not (0 <= hr <= 23):
            raise ValueError("Hour must be between 0 and 23.")
        if not (1 <= dow <= 7):
            raise ValueError("Day of Week must be 1 (Sun) .. 7 (Sat).")
        if not (0.05 <= dur <= 48.0):
            raise ValueError("Duration must be between 0.05 and 48.0 hours.")

        is_weekend = 1 if dow in (1, 7) else 0
        row_df = spark.createDataFrame(
            [(operator, zip_code, time_zone, yr, mo, hr, dow, is_weekend, dur)],
            [
                "Station_Operator", "Zip_Postal_Code", "Start_Time_Zone",
                "Year", "Month", "Hour", "DayOfWeek", "Is_Weekend", "Duration_Hours_Calc",
            ],
        )
        pred_kwh = max(0.0, float(reg_model.transform(row_df).select("prediction").collect()[0][0]))
        return (
            f"Predicted Energy Consumption: {pred_kwh:.3f} kWh\n"
            f"Model: Saved PySpark LinearRegression Pipeline (Elastic Net CV)\n"
            f"Inputs: {operator} | ZIP {zip_code} | {yr}-{mo:02d} {hr:02d}:00 | {dur:.2f} hrs"
        )
    except Exception as exc:
        return f"INPUT / PREDICTION ERROR: {exc}\n{traceback.format_exc(limit=2)}"


def classify_demand_tab(
    station_name: str,
    operator: str,
    demand_hour: float,
    month: float,
    day_of_week: float,
    total_sessions: float,
) -> str:
    try:
        if clf_model is None:
            return (
                "MODEL STATUS: Pending training.\n"
                f"Expected saved model at: {CLF_MODEL_PATH}\n"
                "Run notebooks/09_Machine_Learning_Classification.ipynb first."
            )
        if not station_name or not station_name.strip():
            raise ValueError("Station Name cannot be empty.")
        hr, mo, dow, sess = int(demand_hour), int(month), int(day_of_week), int(total_sessions)
        if not (0 <= hr <= 23):
            raise ValueError("Demand Hour must be between 0 and 23.")
        if not (1 <= mo <= 12):
            raise ValueError("Month must be between 1 and 12.")
        if not (1 <= dow <= 7):
            raise ValueError("Day of Week must be 1 (Sun) .. 7 (Sat).")
        if not (1 <= sess <= 100):
            raise ValueError("Total Sessions must be between 1 and 100.")

        is_weekend = 1 if dow in (1, 7) else 0
        row_df = spark.createDataFrame(
            [(station_name.strip().upper(), operator, hr, mo, dow, is_weekend, sess)],
            ["Station_Name", "Station_Operator", "Demand_Hour", "Month", "DayOfWeek", "Is_Weekend", "Total_Sessions"],
        )

        transformed = clf_model.transform(row_df)
        label_indexer_model = clf_model.stages[0]
        has_probs = "probability" in transformed.columns
        select_cols = ["prediction", "probability"] if has_probs else ["prediction"]
        pred_row = transformed.select(*select_cols).collect()[0]

        pred_label = label_indexer_model.labels[int(pred_row["prediction"])]
        lines = [
            f"Predicted Demand Category: {pred_label}",
            "Model: Saved PySpark Random Forest (100 trees, maxDepth=5)",
            "Methodology: Station-hour P33/P67 thresholds (training set only)",
        ]
        if has_probs and pred_row["probability"] is not None:
            probs = [round(float(p) * 100, 1) for p in pred_row["probability"]]
            prob_str = ", ".join(f"{lbl}: {p}%" for lbl, p in zip(label_indexer_model.labels, probs))
            lines.insert(1, f"Model Class Probabilities: {prob_str}")
        else:
            lines.insert(1, "Model Class Probabilities: Not exposed by loaded model.")
        return "\n".join(lines)
    except Exception as exc:
        return f"INPUT / PREDICTION ERROR: {exc}\n{traceback.format_exc(limit=2)}"


def estimate_profit_tab(energy_kwh: float, tariff_pkr: float, operating_cost_pkr: float) -> str:
    try:
        kwh = float(energy_kwh)
        tariff = float(tariff_pkr)
        cost_rate = float(operating_cost_pkr)
        if kwh < 0 or tariff < 0 or cost_rate < 0:
            raise ValueError("Energy, tariff, and operating cost must be non-negative.")
        revenue = kwh * tariff
        cost = kwh * cost_rate
        profit = revenue - cost
        margin = (profit / revenue * 100.0) if revenue > 0 else 0.0
        status = "POSITIVE PROFIT" if profit >= 0 else "OPERATING LOSS"
        return (
            f"Revenue:          PKR {revenue:,.2f}\n"
            f"Operating Costs:  PKR {cost:,.2f}\n"
            f"Estimated Profit: PKR {profit:,.2f} ({status} | Margin: {margin:.1f}%)\n"
            "\nNote: Uses the exact shared formula across Web App, Power BI DAX, and Gradio.\n"
            "Tariff & cost inputs represent documented PKR assumptions (not raw Boulder billing)."
        )
    except Exception as exc:
        return f"CALCULATION ERROR: {exc}"


def load_evaluation_summary() -> str:
    if not BUNDLE_PATH.exists():
        return (
            "EVALUATION STATUS: Pending local export.\n"
            f"File not found: {BUNDLE_PATH}\n\n"
            "Run notebooks 08 & 09 locally, then run:\n"
            "  python3 EV_Charging_Big_Data_Project/scripts/export_web_bundle.py\n"
            "No placeholder or fake model metrics are displayed."
        )
    try:
        bundle = json.loads(BUNDLE_PATH.read_text(encoding="utf-8"))
        lines = [f"Loaded Real Export: {BUNDLE_PATH.name} (Generated: {bundle.get('generatedAtUtc', 'unknown')})"]

        reg = bundle.get("regression")
        if reg:
            lines.append("\n=== Regression: Energy Consumption (kWh) ===")
            lines.append(f"Model: {reg.get('modelName', 'LinearRegression')}")
            lines.append(f"RMSE:  {reg.get('rmse'):.4f} | MAE: {reg.get('mae'):.4f} | R²: {reg.get('r2'):.4f}")
        else:
            lines.append("\n=== Regression ===\nPending training / metrics export.")

        clf = bundle.get("classification") or {}
        for key, label in (("logisticRegression", "Logistic Regression"), ("randomForest", "Random Forest")):
            m = clf.get(key)
            if m:
                lines.append(f"\n=== Classification: {label} ===")
                lines.append(
                    f"Accuracy: {m.get('testAccuracy', 0)*100:.2f}% | "
                    f"Precision: {m.get('precision', 0)*100:.2f}% | "
                    f"Recall: {m.get('recall', 0)*100:.2f}% | "
                    f"F1: {m.get('f1', 0)*100:.2f}%"
                )
                cm = m.get("confusionMatrix")
                if cm:
                    lines.append("Confusion Matrix (rows=actual, cols=predicted):")
                    lines.append("  Labels: " + ", ".join(cm.get("labels", [])))
                    for lbl, row in zip(cm.get("labels", []), cm.get("matrix", [])):
                        lines.append(f"  {lbl:14s}: {row}")
            else:
                lines.append(f"\n=== Classification: {label} ===\nPending training / metrics export.")

        return "\n".join(lines)
    except Exception as exc:
        return f"ERROR reading {BUNDLE_PATH}: {exc}"


CUSTOM_CSS = """
body, .gradio-container {
    background-color: #F6F7F9 !important;
    color: #0F172A !important;
    font-family: 'DM Sans', system-ui, sans-serif !important;
}
h1, h2, h3 {
    color: #0F172A !important;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif !important;
}
.prose p, .prose li {
    color: #475569 !important;
}
.tabs, .tabitem, .block, .form, .panel {
    background-color: #FFFFFF !important;
    border-color: #E5E8EE !important;
    border-radius: 12px !important;
}
input, textarea, select {
    background-color: #FFFFFF !important;
    color: #0F172A !important;
    border-color: #CBD2DC !important;
}
button.primary {
    background-color: #0B1220 !important;
    border-color: #0B1220 !important;
    color: #FFFFFF !important;
    font-weight: 600 !important;
    border-radius: 9px !important;
}
button.primary:hover {
    background-color: #2563EB !important;
    border-color: #2563EB !important;
}
.tab-nav button.selected {
    color: #2563EB !important;
    border-bottom-color: #2563EB !important;
    font-weight: 600 !important;
}
.tab-nav button {
    color: #64748B !important;
}
"""

with gr.Blocks(title="QORVEX — ML Studio", css=CUSTOM_CSS) as studio:
    gr.Markdown(
        "# QORVEX — ML Prediction Studio\n"
        "**Intelligence in Every Charge.**  \n"
        "Connected interface for **Energy Prediction**, **Demand Classification**, **PKR Profit Estimation**, and **Real Model Evaluation**. "
        "Metrics display strictly from saved local models/exports — zero fake results."
    )

    with gr.Tab("Energy Consumption Prediction"):
        with gr.Row():
            e_op = gr.Dropdown(VALID_OPERATORS, value="BOULDER", label="Station Operator")
            e_zip = gr.Dropdown(VALID_ZIPS, value="80302", label="ZIP Postal Code")
            e_tz = gr.Dropdown(VALID_TZS, value="MDT", label="Time Zone")
        with gr.Row():
            e_yr = gr.Number(value=2023, label="Year")
            e_mo = gr.Number(value=8, label="Month (1–12)")
            e_hr = gr.Number(value=18, label="Start Hour (0–23)")
            e_dow = gr.Number(value=3, label="Day of Week (1=Sun..7=Sat)")
            e_dur = gr.Number(value=2.5, label="Duration (hours)")
        e_btn = gr.Button("Predict Energy (kWh)", variant="primary")
        e_out = gr.Textbox(label="Prediction Result", lines=4)
        e_btn.click(predict_energy_tab, [e_op, e_zip, e_tz, e_yr, e_mo, e_hr, e_dow, e_dur], e_out)

    with gr.Tab("Charging Demand Classification"):
        with gr.Row():
            c_st = gr.Dropdown(SAMPLE_STATIONS, value="BOULDER / JUNCTION ST1", allow_custom_value=True, label="Station Name")
            c_op = gr.Dropdown(VALID_OPERATORS, value="BOULDER", label="Station Operator")
        with gr.Row():
            c_hr = gr.Number(value=18, label="Demand Hour (0–23)")
            c_mo = gr.Number(value=8, label="Month (1–12)")
            c_dow = gr.Number(value=3, label="Day of Week (1=Sun..7=Sat)")
            c_sess = gr.Number(value=3, label="Sessions in Hour (1–100)")
        c_btn = gr.Button("Classify Demand", variant="primary")
        c_out = gr.Textbox(label="Demand Prediction", lines=5)
        c_btn.click(classify_demand_tab, [c_st, c_op, c_hr, c_mo, c_dow, c_sess], c_out)

    with gr.Tab("Profit Estimation (PKR)"):
        with gr.Row():
            p_kwh = gr.Number(value=40, label="Energy Consumed (kWh)")
            p_tar = gr.Number(value=60, label="Electricity Tariff (PKR/kWh)")
            p_cost = gr.Number(value=35, label="Operating Cost (PKR/kWh)")
        p_btn = gr.Button("Calculate Revenue & Profit", variant="primary")
        p_out = gr.Textbox(label="Financial Summary", lines=6)
        p_btn.click(estimate_profit_tab, [p_kwh, p_tar, p_cost], p_out)

    with gr.Tab("Model Evaluation"):
        eval_btn = gr.Button("Refresh Real Metrics from Local Export", variant="primary")
        eval_out = gr.Textbox(value=load_evaluation_summary(), label="Evaluation Report", lines=16)
        eval_btn.click(load_evaluation_summary, [], eval_out)


if __name__ == "__main__":
    studio.launch(server_name="127.0.0.1", server_port=7862)
