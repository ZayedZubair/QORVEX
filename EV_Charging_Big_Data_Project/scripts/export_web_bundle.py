# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 4 CODE HERE BEFORE RUNNING]
"""
scripts/export_web_bundle.py
Shared integration bridge linking your REAL locally executed PySpark/Python
outputs directly to:
  1. The React Web Analytics Platform (via "Import Export" button)
  2. Gradio QORVEX ML Studio ("Model Evaluation" tab)
  3. Power BI Desktop (same field definitions & PKR formulas)

ZERO fabricated values: only metrics present in your actual local CSV/JSON
outputs are written into data/output/web_analytics_bundle.json.

Usage (WSL Ubuntu 22.04, ~/bda venv):
  source ~/bda/bin/activate
  python3 EV_Charging_Big_Data_Project/scripts/export_web_bundle.py
"""

from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = PROJECT_ROOT / "data"
RAW_CSV = DATA_DIR / "raw" / "boulder_ev_charging_raw.csv"
CLEANED_CSV = DATA_DIR / "processed" / "boulder_ev_cleaned.csv"
FINANCIAL_CSV = DATA_DIR / "simulated" / "boulder_ev_financial_enriched.csv"
STATION_HOUR_CSV = DATA_DIR / "processed" / "station_hour_demand.csv"
OUTPUT_DIR = DATA_DIR / "output"
OUT_JSON = OUTPUT_DIR / "web_analytics_bundle.json"

# Optional JSON artifacts saved by your notebooks when run locally
MODEL_METRICS_JSON = OUTPUT_DIR / "model_metrics.json"
STREAMING_SUMMARY_JSON = OUTPUT_DIR / "streaming_summary.json"
DQ_RESULTS_JSON = OUTPUT_DIR / "dq_results.json"
YOUTUBE_LATEST_COMMENTS = PROJECT_ROOT / "powerbi" / "dashboard_data" / "youtube_comments_latest.csv"
YOUTUBE_LATEST_VIDEOS = PROJECT_ROOT / "powerbi" / "dashboard_data" / "youtube_videos_latest.csv"


def load_optional_json(path: Path) -> Optional[Dict[str, Any]]:
    if not path.exists():
        return None
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return None


def select_source() -> tuple[Path, bool]:
    if FINANCIAL_CSV.exists():
        return FINANCIAL_CSV, True
    if CLEANED_CSV.exists():
        return CLEANED_CSV, False
    if RAW_CSV.exists():
        return RAW_CSV, False
    raise FileNotFoundError(
        "No EV dataset CSV found locally.\n"
        "Run scripts/data_collection.py and notebooks/03_Data_Cleaning.ipynb first."
    )


def build_bundle() -> Dict[str, Any]:
    source_path, includes_sim = select_source()
    print(f"Reading real local dataset: {source_path}")
    df = pd.read_csv(source_path, low_memory=False)

    energy_col = "Energy_kWh" if "Energy_kWh" in df.columns else "Energy__kWh_"
    df[energy_col] = pd.to_numeric(df[energy_col], errors="coerce").fillna(0.0)

    if "Station_Operator" not in df.columns:
        df["Station_Operator"] = df["Station_Name"].astype(str).str.split("/").str[0].str.strip()

    ts_col = "Start_Timestamp" if "Start_Timestamp" in df.columns else "Start_Date___Time"
    parsed_ts = pd.to_datetime(df[ts_col], format="mixed", errors="coerce")
    df["_ts"] = parsed_ts
    df["_period"] = parsed_ts.dt.strftime("%Y-%m")
    df["_hour"] = parsed_ts.dt.hour

    has_fin = all(c in df.columns for c in ("Revenue_PKR", "Electricity_Cost_PKR", "Profit_PKR"))
    if has_fin:
        for c in ("Revenue_PKR", "Electricity_Cost_PKR", "Profit_PKR"):
            df[c] = pd.to_numeric(df[c], errors="coerce").fillna(0.0)

    total_rev = float(df["Revenue_PKR"].sum()) if has_fin else None
    total_cost = float(df["Electricity_Cost_PKR"].sum()) if has_fin else None
    total_profit = (total_rev - total_cost) if (total_rev is not None and total_cost is not None) else None
    margin_pct = ((total_profit / total_rev) * 100.0) if (total_profit is not None and total_rev and total_rev > 0) else None

    kpis: Dict[str, Any] = {
        "cleanedSessions": int(len(df)),
        "totalEnergyKwh": round(float(df[energy_col].sum()), 2),
        "avgEnergyKwh": round(float(df[energy_col].mean()), 4),
        "zeroEnergySessions": int((df[energy_col] == 0).sum()),
    }
    if has_fin:
        kpis["totalRevenuePkr"] = round(total_rev, 2)
        kpis["totalOperatingCostPkr"] = round(total_cost, 2)
        kpis["totalProfitPkr"] = round(total_profit, 2)
        kpis["profitMarginPct"] = round(margin_pct or 0.0, 2)

    # Monthly trends
    monthly_df = df.dropna(subset=["_period"]).groupby("_period").agg(
        sessions=(energy_col, "count"),
        energyKwh=(energy_col, "sum"),
        **({"revenuePkr": ("Revenue_PKR", "sum"), "costPkr": ("Electricity_Cost_PKR", "sum"), "profitPkr": ("Profit_PKR", "sum")} if has_fin else {}),
    ).reset_index().sort_values("_period")
    monthly_trends: List[Dict[str, Any]] = []
    for _, row in monthly_df.iterrows():
        item: Dict[str, Any] = {
            "period": str(row["_period"]),
            "sessions": int(row["sessions"]),
            "energyKwh": round(float(row["energyKwh"]), 2),
        }
        if has_fin:
            item["revenuePkr"] = round(float(row["revenuePkr"]), 2)
            item["costPkr"] = round(float(row["costPkr"]), 2)
            item["profitPkr"] = round(float(row["revenuePkr"] - row["costPkr"]), 2)
        monthly_trends.append(item)

    # Hourly demand
    hourly_df = df.dropna(subset=["_hour"]).groupby("_hour").agg(
        sessions=(energy_col, "count"),
        energyKwh=(energy_col, "sum"),
        avgEnergyKwh=(energy_col, "mean"),
    ).reset_index().sort_values("_hour")
    hourly_demand = [
        {
            "hour": int(row["_hour"]),
            "sessions": int(row["sessions"]),
            "energyKwh": round(float(row["energyKwh"]), 2),
            "avgEnergyKwh": round(float(row["avgEnergyKwh"]), 3),
        }
        for _, row in hourly_df.iterrows()
    ]

    # Station-wise metrics
    zip_col = "Zip_Postal_Code"
    station_df = df.groupby(["Station_Name", "Station_Operator", zip_col], dropna=False).agg(
        sessions=(energy_col, "count"),
        energyKwh=(energy_col, "sum"),
        avgEnergyKwh=(energy_col, "mean"),
        **({"revenuePkr": ("Revenue_PKR", "sum"), "costPkr": ("Electricity_Cost_PKR", "sum"), "profitPkr": ("Profit_PKR", "sum")} if has_fin else {}),
    ).reset_index().sort_values("energyKwh", ascending=False)
    station_metrics: List[Dict[str, Any]] = []
    for _, row in station_df.iterrows():
        item = {
            "stationName": str(row["Station_Name"]),
            "operator": str(row["Station_Operator"]),
            "zipCode": str(row[zip_col]),
            "sessions": int(row["sessions"]),
            "energyKwh": round(float(row["energyKwh"]), 2),
            "avgEnergyKwh": round(float(row["avgEnergyKwh"]), 3),
        }
        if has_fin:
            rev = float(row["revenuePkr"])
            cst = float(row["costPkr"])
            item["revenuePkr"] = round(rev, 2)
            item["costPkr"] = round(cst, 2)
            item["profitPkr"] = round(rev - cst, 2)
        station_metrics.append(item)

    bundle: Dict[str, Any] = {
        "schemaVersion": "1.0.0",
        "generatedAtUtc": datetime.now(timezone.utc).isoformat(),
        "sourceFile": source_path.name,
        "includesSimulatedColumns": includes_sim,
        "kpis": kpis,
        "monthlyTrends": monthly_trends,
        "hourlyDemand": hourly_demand,
        "stationMetrics": station_metrics,
    }

    # Optional station-hour demand distribution
    if STATION_HOUR_CSV.exists():
        sh = pd.read_csv(STATION_HOUR_CSV)
        if "Demand_Category" in sh.columns and "Hourly_Energy_kWh" in sh.columns:
            p33 = float(sh["P33_Threshold_kWh"].iloc[0]) if "P33_Threshold_kWh" in sh.columns else float(sh["Hourly_Energy_kWh"].quantile(0.33))
            p67 = float(sh["P67_Threshold_kWh"].iloc[0]) if "P67_Threshold_kWh" in sh.columns else float(sh["Hourly_Energy_kWh"].quantile(0.67))
            vc = sh["Demand_Category"].value_counts()
            bundle["demand"] = {
                "low": int(vc.get("Low Demand", 0)),
                "medium": int(vc.get("Medium Demand", 0)),
                "high": int(vc.get("High Demand", 0)),
                "p33ThresholdKwh": round(p33, 3),
                "p67ThresholdKwh": round(p67, 3),
            }

    # Attach optional ML, streaming, and DQ JSON exports if present
    model_metrics = load_optional_json(MODEL_METRICS_JSON)
    if model_metrics:
        if "regression" in model_metrics:
            bundle["regression"] = model_metrics["regression"]
        if "classification" in model_metrics:
            bundle["classification"] = model_metrics["classification"]

    streaming = load_optional_json(STREAMING_SUMMARY_JSON)
    if streaming:
        bundle["streaming"] = streaming

    dq = load_optional_json(DQ_RESULTS_JSON)
    if dq:
        bundle["dataQuality"] = dq

    # Attach optional YouTube sentiment summary
    if YOUTUBE_LATEST_COMMENTS.exists() and YOUTUBE_LATEST_VIDEOS.exists():
        c_df = pd.read_csv(YOUTUBE_LATEST_COMMENTS)
        v_df = pd.read_csv(YOUTUBE_LATEST_VIDEOS)
        vc = c_df["sentiment_label"].value_counts() if "sentiment_label" in c_df.columns else {}
        bundle["youtubeSentiment"] = {
            "snapshotDate": str(c_df["snapshot_date"].iloc[0]) if len(c_df) and "snapshot_date" in c_df.columns else "unknown",
            "channelTitle": "YouTube EV Channel",
            "videosCount": int(len(v_df)),
            "commentsCount": int(len(c_df)),
            "positiveCount": int(vc.get("Positive", 0)),
            "neutralCount": int(vc.get("Neutral", 0)),
            "negativeCount": int(vc.get("Negative", 0)),
        }

    return bundle


def main() -> None:
    bundle = build_bundle()
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(bundle, indent=2), encoding="utf-8")
    print(f"\n[OK] Exported shared analytics bundle: {OUT_JSON}")
    print("Upload this JSON via the Web App's 'Import Export' button and open Gradio's 'Model Evaluation' tab.")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
