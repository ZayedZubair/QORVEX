# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 2 CODE HERE BEFORE RUNNING]
"""
calculate_financial_metrics.py
Computes estimated session-level, station-level, monthly, and yearly Revenue,
Electricity Expense, and Contribution Profit in PKR.

Formulas:
  Revenue_PKR          = Energy_Consumed_kWh * Electricity_Tariff_PKR_per_kWh
  Electricity_Cost_PKR = Energy_Consumed_kWh * Operating_Cost_PKR_per_kWh
  Profit_PKR           = Revenue_PKR - Electricity_Cost_PKR

Note: Contribution profit only — excludes rent, salaries, taxes, and fixed overheads.
"""

from __future__ import annotations

import sys
from pathlib import Path
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_CSV = PROJECT_ROOT / "data" / "raw" / "boulder_ev_charging_raw.csv"
SIM_CSV = PROJECT_ROOT / "data" / "simulated" / "ev_simulated_enrichment.csv"
OUT_DIR = PROJECT_ROOT / "data" / "output"


def validate_manual_example() -> None:
    """Assert formulas match the exact worked example from the project brief."""
    energy_kwh = 40.0
    tariff_pkr = 60.0
    cost_pkr = 35.0

    revenue = energy_kwh * tariff_pkr
    expense = energy_kwh * cost_pkr
    profit = revenue - expense

    assert revenue == 2400.0, f"Expected 2400, got {revenue}"
    assert expense == 1400.0, f"Expected 1400, got {expense}"
    assert profit == 1000.0, f"Expected 1000, got {profit}"
    print("Manual formula validation PASSED: 40 kWh -> Rev PKR 2,400 | Cost PKR 1,400 | Profit PKR 1,000")


def main() -> None:
    validate_manual_example()

    if not RAW_CSV.exists():
        print(f"ERROR: Raw CSV missing: {RAW_CSV}. Run data_collection.py first.")
        sys.exit(1)

    if not SIM_CSV.exists():
        print(f"ERROR: Approved simulated enrichment CSV missing: {SIM_CSV}")
        print("After instructor approval, run: python3 scripts/simulate_missing_columns.py --approve-simulation")
        sys.exit(1)

    raw = pd.read_csv(RAW_CSV, dtype=str, keep_default_na=False)
    sim = pd.read_csv(SIM_CSV, dtype={"ObjectId2": str})

    df = raw.merge(sim, on="ObjectId2", how="inner")
    df["Energy_Consumed_kWh"] = pd.to_numeric(df["Energy__kWh_"].str.strip(), errors="coerce").fillna(0.0)
    df["Start_Timestamp"] = pd.to_datetime(df["Start_Date___Time"].str.strip(), format="mixed", errors="coerce")
    df["Year"] = df["Start_Timestamp"].dt.year
    df["YearMonth"] = df["Start_Timestamp"].dt.to_period("M").astype(str)

    # Exact financial formulas (PKR)
    df["Revenue_PKR"] = (df["Energy_Consumed_kWh"] * df["Electricity_Tariff_PKR_per_kWh"]).round(2)
    df["Electricity_Cost_PKR"] = (df["Energy_Consumed_kWh"] * df["Operating_Cost_PKR_per_kWh"]).round(2)
    df["Profit_PKR"] = (df["Revenue_PKR"] - df["Electricity_Cost_PKR"]).round(2)

    # Verify manual spot-check on first 3 rows
    for _, row in df.head(3).iterrows():
        rev_chk = round(row["Energy_Consumed_kWh"] * row["Electricity_Tariff_PKR_per_kWh"], 2)
        cost_chk = round(row["Energy_Consumed_kWh"] * row["Operating_Cost_PKR_per_kWh"], 2)
        prof_chk = round(rev_chk - cost_chk, 2)
        assert abs(row["Revenue_PKR"] - rev_chk) < 0.01
        assert abs(row["Electricity_Cost_PKR"] - cost_chk) < 0.01
        assert abs(row["Profit_PKR"] - prof_chk) < 0.01

    OUT_DIR.mkdir(parents=True, exist_ok=True)

    station_summary = (
        df.groupby("Station_Name", as_index=False)
          .agg(
              Sessions=("ObjectId2", "count"),
              Total_kWh=("Energy_Consumed_kWh", "sum"),
              Total_Revenue_PKR=("Revenue_PKR", "sum"),
              Total_Cost_PKR=("Electricity_Cost_PKR", "sum"),
              Total_Profit_PKR=("Profit_PKR", "sum"),
          )
          .sort_values("Total_Profit_PKR", ascending=False)
    )
    monthly_summary = (
        df.groupby("YearMonth", as_index=False)
          .agg(
              Sessions=("ObjectId2", "count"),
              Total_kWh=("Energy_Consumed_kWh", "sum"),
              Total_Revenue_PKR=("Revenue_PKR", "sum"),
              Total_Cost_PKR=("Electricity_Cost_PKR", "sum"),
              Total_Profit_PKR=("Profit_PKR", "sum"),
          )
          .sort_values("YearMonth")
    )
    yearly_summary = (
        df.groupby("Year", as_index=False)
          .agg(
              Sessions=("ObjectId2", "count"),
              Total_kWh=("Energy_Consumed_kWh", "sum"),
              Total_Revenue_PKR=("Revenue_PKR", "sum"),
              Total_Cost_PKR=("Electricity_Cost_PKR", "sum"),
              Total_Profit_PKR=("Profit_PKR", "sum"),
          )
          .sort_values("Year")
    )

    station_summary.to_csv(OUT_DIR / "financial_by_station_pkr.csv", index=False)
    monthly_summary.to_csv(OUT_DIR / "financial_by_month_pkr.csv", index=False)
    yearly_summary.to_csv(OUT_DIR / "financial_by_year_pkr.csv", index=False)

    print(f"Saved station, monthly, and yearly PKR summaries to {OUT_DIR}")
    print("\nTop 5 Most Profitable Stations (Hypothetical PKR):")
    print(station_summary.head(5).to_string(index=False))
    print("\nBottom 5 Least Profitable Stations (Hypothetical PKR):")
    print(station_summary.tail(5).to_string(index=False))


if __name__ == "__main__":
    main()
