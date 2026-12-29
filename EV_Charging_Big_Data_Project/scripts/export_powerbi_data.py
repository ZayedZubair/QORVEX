# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 7 CODE HERE BEFORE RUNNING]
"""
export_powerbi_data.py
Part 7 (Step 7.1): Prepares Power BI multi-format data sources (CSV, Excel,
JSON, and a MySQL LOAD script) from your REAL locally processed EV charging
datasets. Never invents or fabricates records.

Expected upstream inputs (generated when you run Stages 1–3 locally):
- data/processed/boulder_ev_cleaned.csv           (required — from 03_Data_Cleaning.ipynb)
- data/simulated/boulder_ev_financial_enriched.csv (optional — if instructor approved simulation)
- data/processed/station_hour_demand.csv          (optional — from 05_Demand_Classification.ipynb)

Outputs under powerbi/dashboard_data/:
- ev_sessions_powerbi.csv         (CSV source for Power BI)
- ev_sessions_powerbi_sample.xlsx (Excel workbook source — capped at 50,000 rows for fast Power BI load)
- station_information.csv         (Dimension table for Model view relationships)
- station_summary.json            (JSON source for Power BI)
- station_hour_demand.csv         (Copied if available)
- mysql_load_powerbi.sql          (Ready-to-run Windows MySQL loader script)
"""

from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path
from typing import Any, Dict, List

import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = PROJECT_ROOT / "data"
RAW_CSV = DATA_DIR / "raw" / "boulder_ev_charging_raw.csv"
CLEANED_CSV = DATA_DIR / "processed" / "boulder_ev_cleaned.csv"
FINANCIAL_CSV = DATA_DIR / "simulated" / "boulder_ev_financial_enriched.csv"
STATION_HOUR_CSV = DATA_DIR / "processed" / "station_hour_demand.csv"
OUT_DIR = PROJECT_ROOT / "powerbi" / "dashboard_data"

EXCEL_ROW_LIMIT = 50_000


def select_primary_dataset() -> tuple[Path, str]:
    if FINANCIAL_CSV.exists():
        return FINANCIAL_CSV, "financial_enriched (includes approved simulated columns)"
    if CLEANED_CSV.exists():
        return CLEANED_CSV, "cleaned_real_only (no simulated financial/comment columns yet)"
    if RAW_CSV.exists():
        return RAW_CSV, "raw_fallback (recommend running 03_Data_Cleaning.ipynb first)"
    raise FileNotFoundError(
        "No EV dataset CSV found locally.\n"
        "Run scripts/data_collection.py and notebooks/03_Data_Cleaning.ipynb first."
    )


def build_station_dimension(df: pd.DataFrame) -> pd.DataFrame:
    station_col = "Station_Name" if "Station_Name" in df.columns else None
    if not station_col:
        raise KeyError("Expected column 'Station_Name' in dataset.")

    cols = [c for c in ["Station_Name", "Station_Operator", "Address", "City", "State_Province", "Zip_Postal_Code", "Port_Type"] if c in df.columns]
    dim = df[cols].copy()

    if "Station_Operator" not in dim.columns:
        dim["Station_Operator"] = dim["Station_Name"].astype(str).str.split("/").str[0].str.strip()

    dim = (
        dim.drop_duplicates(subset=["Station_Name"])
        .sort_values("Station_Name")
        .reset_index(drop=True)
    )
    dim.insert(0, "Station_Dim_ID", range(1, len(dim) + 1))
    return dim


def build_station_summary_json(df: pd.DataFrame) -> List[Dict[str, Any]]:
    energy_col = "Energy_kWh" if "Energy_kWh" in df.columns else "Energy__kWh_"
    work = df.copy()
    work[energy_col] = pd.to_numeric(work[energy_col], errors="coerce").fillna(0.0)

    agg_dict: Dict[str, Any] = {
        "total_sessions": (energy_col, "count"),
        "total_energy_kwh": (energy_col, "sum"),
        "avg_energy_kwh": (energy_col, "mean"),
        "max_energy_kwh": (energy_col, "max"),
    }
    if "Revenue_PKR" in work.columns:
        work["Revenue_PKR"] = pd.to_numeric(work["Revenue_PKR"], errors="coerce").fillna(0.0)
        agg_dict["total_revenue_pkr"] = ("Revenue_PKR", "sum")
    if "Electricity_Cost_PKR" in work.columns:
        work["Electricity_Cost_PKR"] = pd.to_numeric(work["Electricity_Cost_PKR"], errors="coerce").fillna(0.0)
        agg_dict["total_cost_pkr"] = ("Electricity_Cost_PKR", "sum")
    if "Profit_PKR" in work.columns:
        work["Profit_PKR"] = pd.to_numeric(work["Profit_PKR"], errors="coerce").fillna(0.0)
        agg_dict["total_profit_pkr"] = ("Profit_PKR", "sum")

    summary = work.groupby("Station_Name", dropna=False).agg(**agg_dict).reset_index()
    for col in summary.columns:
        if summary[col].dtype.kind == "f":
            summary[col] = summary[col].round(2)

    return summary.sort_values("total_energy_kwh", ascending=False).to_dict(orient="records")


def write_mysql_loader(csv_path: Path, station_dim_path: Path, sql_out: Path) -> None:
    sql_text = f"""-- PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 7 CODE HERE]
-- MySQL Windows Loader Script for Power BI Step 7.1
-- Replace <YOUR_WINDOWS_PATH> with the copied folder path on Windows,
-- e.g., C:/Users/<you>/Documents/ev_powerbi/dashboard_data/

CREATE DATABASE IF NOT EXISTS ev_charging_bda;
USE ev_charging_bda;

CREATE TABLE IF NOT EXISTS dim_station (
    Station_Dim_ID INT PRIMARY KEY,
    Station_Name VARCHAR(120) NOT NULL UNIQUE,
    Station_Operator VARCHAR(60),
    Address VARCHAR(180),
    City VARCHAR(60),
    State_Province VARCHAR(60),
    Zip_Postal_Code VARCHAR(20),
    Port_Type VARCHAR(40)
);

-- Option 1 (recommended in MySQL Workbench):
-- Right-click 'dim_station' -> Table Data Import Wizard -> select:
--   {station_dim_path.name}
--
-- Option 2 (CLI with local_infile enabled):
-- LOAD DATA LOCAL INFILE '<YOUR_WINDOWS_PATH>/{station_dim_path.name}'
-- INTO TABLE dim_station
-- FIELDS TERMINATED BY ',' ENCLOSED BY '"'
-- LINES TERMINATED BY '\\n'
-- IGNORE 1 ROWS;
--
-- Also import {csv_path.name} (or a station-hour rollup) into MySQL Workbench
-- and connect Power BI Desktop via Get Data -> MySQL database (localhost:3306).
"""
    sql_out.write_text(sql_text, encoding="utf-8")


def main() -> None:
    source_path, source_label = select_primary_dataset()
    print(f"Source selected: {source_path} [{source_label}]")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(source_path, low_memory=False)
    print(f"Loaded rows: {len(df):,} | columns: {len(df.columns)}")

    # 1. CSV export (full dataset)
    out_csv = OUT_DIR / "ev_sessions_powerbi.csv"
    df.to_csv(out_csv, index=False)

    # 2. Excel export (capped cleanly for fast Power BI Desktop import)
    out_xlsx = OUT_DIR / "ev_sessions_powerbi_sample.xlsx"
    xlsx_df = df.head(EXCEL_ROW_LIMIT) if len(df) > EXCEL_ROW_LIMIT else df
    xlsx_df.to_excel(out_xlsx, index=False, sheet_name="EV_Sessions")

    # 3. Station dimension CSV (for Power BI Model view 1:* relationship)
    station_dim = build_station_dimension(df)
    out_dim = OUT_DIR / "station_information.csv"
    station_dim.to_csv(out_dim, index=False)

    # 4. Station summary JSON (JSON source for Step 7.1)
    summary_records = build_station_summary_json(df)
    out_json = OUT_DIR / "station_summary.json"
    out_json.write_text(json.dumps(summary_records, indent=2), encoding="utf-8")

    # 5. Optional station-hour demand rollup
    if STATION_HOUR_CSV.exists():
        shutil.copy2(STATION_HOUR_CSV, OUT_DIR / "station_hour_demand.csv")
        print(f"Copied station-hour table: {OUT_DIR / 'station_hour_demand.csv'}")

    # 6. MySQL loader helper
    out_sql = OUT_DIR / "mysql_load_powerbi.sql"
    write_mysql_loader(out_csv, out_dim, out_sql)

    print("\n=== Power BI Exports Complete ===")
    print(f"CSV:      {out_csv} ({len(df):,} rows)")
    print(f"Excel:    {out_xlsx} ({len(xlsx_df):,} rows)")
    print(f"Dim CSV:  {out_dim} ({len(station_dim):,} stations)")
    print(f"JSON:     {out_json} ({len(summary_records):,} station summaries)")
    print(f"MySQL:    {out_sql}")
    print("\nCopy this folder to Windows via File Explorer:")
    print(r"  \\wsl$\Ubuntu-22.04\home\<your_username>\...\powerbi\dashboard_data")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
