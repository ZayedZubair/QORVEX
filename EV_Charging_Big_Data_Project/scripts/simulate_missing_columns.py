# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 2 CODE HERE BEFORE RUNNING]
"""
simulate_missing_columns.py
Generates clearly labelled, reproducible (seed=42) hypothetical columns ONLY
when explicitly approved by the instructor via `--approve-simulation`.

Never modifies data/raw/boulder_ev_charging_raw.csv!
Writes output to a separate folder:
  data/simulated/ev_simulated_enrichment.csv
  data/simulated/station_zip_centroids_approx.csv
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

import numpy as np
import pandas as pd

RANDOM_SEED = 42

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_CSV = PROJECT_ROOT / "data" / "raw" / "boulder_ev_charging_raw.csv"
SIM_DIR = PROJECT_ROOT / "data" / "simulated"

# Documented hypothetical PKR-per-kWh tariff schedule (Time-of-Use assumption)
TARIFF_OFF_PEAK = 50.0   # 22:00 - 05:59
TARIFF_STANDARD = 60.0   # 06:00 - 16:59
TARIFF_PEAK = 72.0       # 17:00 - 21:59

# Clearly labelled synthetic comment templates (NOT real customer reviews)
POSITIVE_TEMPLATES = [
    "Charging started smoothly and delivered reliable Level 2 power. [SYNTHETIC]",
    "Convenient Boulder parking spot and consistent charging session. [SYNTHETIC]",
    "Good energy delivery speed with no interruption during plug-in. [SYNTHETIC]",
]
NEUTRAL_TEMPLATES = [
    "Standard plug-in session completed as expected at this station. [SYNTHETIC]",
    "Average charging experience; space was available on arrival. [SYNTHETIC]",
    "Session recorded normally with typical Level 2 output. [SYNTHETIC]",
]
ISSUE_TEMPLATES = [
    "Zero energy delivered during plug-in; connector check recommended. [SYNTHETIC]",
    "Session ended with no charge recorded, possibly user or port issue. [SYNTHETIC]",
    "Plugged in but meter logged 0 kWh; station maintenance review advised. [SYNTHETIC]",
]

# Approximate Boulder ZIP-code centroids (NOT exact station GPS)
BOULDER_ZIP_CENTROIDS = [
    {"Zip_Postal_Code": "80301", "Approx_Lat": 40.0445, "Approx_Lon": -105.2116, "Is_Coord_Simulated": True},
    {"Zip_Postal_Code": "80302", "Approx_Lat": 40.0176, "Approx_Lon": -105.2797, "Is_Coord_Simulated": True},
    {"Zip_Postal_Code": "80303", "Approx_Lat": 39.9922, "Approx_Lon": -105.2165, "Is_Coord_Simulated": True},
    {"Zip_Postal_Code": "80304", "Approx_Lat": 40.0561, "Approx_Lon": -105.2825, "Is_Coord_Simulated": True},
    {"Zip_Postal_Code": "80305", "Approx_Lat": 39.9786, "Approx_Lon": -105.2528, "Is_Coord_Simulated": True},
]


def assign_tariff_period(hour: float) -> tuple[str, float]:
    """Map hour of day to hypothetical PKR tariff code and rate."""
    if pd.isna(hour):
        return ("STANDARD", TARIFF_STANDARD)
    h = int(hour)
    if 17 <= h < 22:
        return ("PEAK", TARIFF_PEAK)
    if 6 <= h < 17:
        return ("STANDARD", TARIFF_STANDARD)
    return ("OFF_PEAK", TARIFF_OFF_PEAK)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate clearly labelled synthetic columns (requires instructor approval)."
    )
    parser.add_argument(
        "--approve-simulation",
        action="store_true",
        help="Confirm Instructor Faiza Bibi approved simulating tariff, cost, and comments.",
    )
    args = parser.parse_args()

    if not args.approve_simulation:
        print("STOPPED: Simulation is marked PENDING INSTRUCTOR APPROVAL.")
        print("Review documentation/simulation_methodology.md with your instructor first.")
        print("Once approved, rerun with:")
        print("  python3 scripts/simulate_missing_columns.py --approve-simulation")
        sys.exit(0)

    if not RAW_CSV.exists():
        print(f"ERROR: Raw CSV not found at {RAW_CSV}. Run scripts/data_collection.py first.")
        sys.exit(1)

    rng = np.random.default_rng(RANDOM_SEED)
    print(f"Loading raw keys from {RAW_CSV} ...")
    df = pd.read_csv(
        RAW_CSV,
        usecols=["ObjectId2", "Start_Date___Time", "Energy__kWh_"],
        dtype=str,
        keep_default_na=False,
    )

    parsed_start = pd.to_datetime(df["Start_Date___Time"].str.strip(), format="mixed", errors="coerce")
    hours = parsed_start.dt.hour
    energy = pd.to_numeric(df["Energy__kWh_"].str.strip(), errors="coerce").fillna(0.0)

    periods = [assign_tariff_period(h) for h in hours]
    tariff_codes = [p[0] for p in periods]
    tariffs = np.array([p[1] for p in periods], dtype=float)

    # Operating cost strictly below tariff (margin between PKR 18 and PKR 26/kWh)
    margin = rng.uniform(18.0, 26.0, size=len(df))
    operating_costs = np.round(tariffs - margin, 2)

    # Validate financial assumption bounds
    assert np.all(operating_costs > 0), "Operating cost must stay positive"
    assert np.all(operating_costs < tariffs), "Operating cost must stay below tariff"

    # Synthetic comments & ratings aligned honestly with energy outcome
    comments = []
    ratings = []
    for kwh in energy:
        if kwh == 0:
            comments.append(ISSUE_TEMPLATES[int(rng.integers(0, len(ISSUE_TEMPLATES)))])
            ratings.append(int(rng.integers(1, 3)))
        elif kwh >= 10:
            comments.append(POSITIVE_TEMPLATES[int(rng.integers(0, len(POSITIVE_TEMPLATES)))])
            ratings.append(int(rng.integers(4, 6)))
        else:
            comments.append(NEUTRAL_TEMPLATES[int(rng.integers(0, len(NEUTRAL_TEMPLATES)))])
            ratings.append(int(rng.integers(3, 5)))

    out = pd.DataFrame({
        "ObjectId2": df["ObjectId2"],
        "Tariff_Period_Code": tariff_codes,
        "Electricity_Tariff_PKR_per_kWh": tariffs,
        "Operating_Cost_PKR_per_kWh": operating_costs,
        "Customer_Comment": comments,
        "Synthetic_Rating": ratings,
        "Is_Tariff_Simulated": True,
        "Is_Operating_Cost_Simulated": True,
        "Is_Comment_Simulated": True,
        "Data_Source_Type": "Simulated_Assumptions_Seed42",
    })

    SIM_DIR.mkdir(parents=True, exist_ok=True)
    sim_path = SIM_DIR / "ev_simulated_enrichment.csv"
    zip_path = SIM_DIR / "station_zip_centroids_approx.csv"

    out.to_csv(sim_path, index=False, encoding="utf-8")
    pd.DataFrame(BOULDER_ZIP_CENTROIDS).to_csv(zip_path, index=False, encoding="utf-8")

    print(f"Saved {len(out):,} simulated enrichment rows -> {sim_path}")
    print(f"Saved {len(BOULDER_ZIP_CENTROIDS)} approximate ZIP centroids -> {zip_path}")
    print("Original raw CSV was NOT modified.")
    print(f"Tariff range: PKR {tariffs.min():.2f} – {tariffs.max():.2f}/kWh")
    print(f"Cost range:   PKR {operating_costs.min():.2f} – {operating_costs.max():.2f}/kWh")


if __name__ == "__main__":
    main()
