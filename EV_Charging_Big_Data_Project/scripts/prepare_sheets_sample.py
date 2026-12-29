# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 1 CODE HERE BEFORE RUNNING]
"""
prepare_sheets_sample.py
Step 1.6 (Option B): Split two parts of the REAL Boulder EV dataset (up to 500 rows each)
for upload to two separate Google Sheets, including one comma-separated column
(`Session_Tags`) derived strictly from real row attributes (never fabricated).

Why this satisfies Step 1.6 Option B & Step 3.5/3.7:
- Two separate CSVs: Year 2021 (500 rows) and Year 2022 (500 rows).
- Same column schema so they can be cleanly combined in Part 3.5.
- Contains a real comma-separated field (`Session_Tags`) for Step 3.7 `explode()`.
- No personal data (safe to share in Google Sheets & later publish non-personal tab in Step 7.6).
"""

from __future__ import annotations

from pathlib import Path
import sys
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_CSV = PROJECT_ROOT / "data" / "raw" / "boulder_ev_charging_raw.csv"
OUT_DIR = PROJECT_ROOT / "data" / "processed" / "sheets_step1_6"

SAMPLE_SIZE = 500
RANDOM_SEED = 7


def build_session_tags(row: pd.Series) -> str:
    """Create honest, comma-separated descriptive tags from real session attributes."""
    tags = []

    port = str(row.get("Port_Type", "")).strip()
    if port:
        tags.append(port)

    operator = str(row.get("Station_Name", "")).split("/")[0].strip()
    if operator:
        tags.append(operator.title())

    dt = row.get("_parsed_start")
    if pd.notna(dt):
        tags.append("Weekend" if dt.dayofweek >= 5 else "Weekday")
        hour = dt.hour
        if 5 <= hour < 12:
            tags.append("Morning")
        elif 12 <= hour < 17:
            tags.append("Afternoon")
        elif 17 <= hour < 21:
            tags.append("Evening")
        else:
            tags.append("Night")

    energy = row.get("_energy_num")
    if pd.notna(energy):
        if energy == 0:
            tags.append("ZeroEnergy")
        elif energy >= 10:
            tags.append("HighEnergySession")
        else:
            tags.append("StandardEnergySession")

    return ", ".join(tags)


def main() -> None:
    if not RAW_CSV.exists():
        print(f"ERROR: Raw CSV not found at {RAW_CSV}")
        print("Run `python3 scripts/data_collection.py` first.")
        sys.exit(1)

    print(f"Loading raw dataset: {RAW_CSV}")
    df = pd.read_csv(RAW_CSV, dtype=str, keep_default_na=False)

    # Parse mixed US slash & ISO timestamps cleanly without dropping 2023 ISO rows
    df["_parsed_start"] = pd.to_datetime(
        df["Start_Date___Time"].str.strip(), format="mixed", errors="coerce"
    )
    df["_year"] = df["_parsed_start"].dt.year
    df["_energy_num"] = pd.to_numeric(df["Energy__kWh_"].str.strip(), errors="coerce")

    # Select up to 500 deterministic rows from two distinct years (2021 and 2022)
    export_cols = [
        "ObjectId2",
        "Station_Name",
        "Address",
        "Zip_Postal_Code",
        "Start_Date___Time",
        "Start_Time_Zone",
        "End_Date___Time",
        "Total_Duration__hh_mm_ss_",
        "Charging_Time__hh_mm_ss_",
        "Energy__kWh_",
        "GHG_Savings__kg_",
        "Gasoline_Savings__gallons_",
        "Port_Type",
        "Session_Tags",
    ]

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    summary = []

    for year, sheet_label in [(2021, "sheet1_boulder_ev_2021_500rows.csv"), (2022, "sheet2_boulder_ev_2022_500rows.csv")]:
        subset = df[df["_year"] == year].copy()
        n = min(SAMPLE_SIZE, len(subset))
        if n == 0:
            print(f"WARNING: No rows found for year {year}.")
            continue

        sample = subset.sample(n=n, random_state=RANDOM_SEED).copy()
        sample["Session_Tags"] = sample.apply(build_session_tags, axis=1)

        out_path = OUT_DIR / sheet_label
        sample[export_cols].to_csv(out_path, index=False, encoding="utf-8")
        summary.append((year, n, out_path))
        print(f"Saved {n} real {year} rows -> {out_path}")

    print("\n--- Step 1.6 Upload Instructions ---")
    print("1. Open Google Sheets with your own Google account.")
    print("2. Create Sheet 1 and import sheet1_boulder_ev_2021_500rows.csv (Row count = 500 + header).")
    print("3. Create Sheet 2 and import sheet2_boulder_ev_2022_500rows.csv (Row count = 500 + header).")
    print("4. Put your personal Part 1 code in the Sheet title or description.")
    print("5. Capture full-screen browser screenshots showing URL, Google account, and row counts.")
    print("Total files created:", len(summary))


if __name__ == "__main__":
    main()
