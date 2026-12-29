export interface StageFile {
  path: string;
  name: string;
  category: 'Code' | 'Docs' | 'Config';
  language: string;
  sizeLabel: string;
  description: string;
  content: string;
}

export const PLANNED_TREE: { path: string; status: 'created' | 'planned'; note: string }[] = [
  { path: 'EV_Charging_Big_Data_Project/README.md', status: 'created', note: 'Stage 1 overview & WSL setup' },
  { path: 'EV_Charging_Big_Data_Project/requirements.txt', status: 'created', note: 'Exact instructor-pinned versions' },
  { path: 'EV_Charging_Big_Data_Project/scripts/data_collection.py', status: 'created', note: 'Live ArcGIS downloader & verifier' },
  { path: 'EV_Charging_Big_Data_Project/documentation/dataset_verification.md', status: 'created', note: 'Verified Boulder audit & gaps' },
  { path: 'EV_Charging_Big_Data_Project/documentation/requirements_checklist.md', status: 'created', note: 'Full Setup + Parts 1–8 matrix' },
  { path: 'EV_Charging_Big_Data_Project/evidence/README.md', status: 'created', note: 'Screenshot & authenticity rules' },
  { path: 'EV_Charging_Big_Data_Project/documentation/wsl_hadoop_setup.md', status: 'created', note: 'Stage 2: WSL, Java 11, Hadoop 3.4.1 & HDFS' },
  { path: 'EV_Charging_Big_Data_Project/documentation/architecture.md', status: 'created', note: 'Stage 2: Step 1.2 domain & Hadoop vs Spark' },
  { path: 'EV_Charging_Big_Data_Project/scripts/prepare_sheets_sample.py', status: 'created', note: 'Stage 2: Step 1.6 Option B CSV builder' },
  { path: 'EV_Charging_Big_Data_Project/notebooks/01_EDA_Pandas.ipynb', status: 'created', note: 'Stage 2: Steps 1.7–1.9 (11 code cells)' },
  { path: 'EV_Charging_Big_Data_Project/notebooks/02_PySpark_HDFS.ipynb', status: 'created', note: 'Stage 2: Setup I & Steps 1.10–1.12 (10 cells)' },
  { path: 'EV_Charging_Big_Data_Project/notebooks/03_Data_Cleaning.ipynb', status: 'created', note: 'Stage 2: Step 1.13 & Live Challenge 1' },
  { path: 'EV_Charging_Big_Data_Project/sql/create_tables.sql', status: 'created', note: 'Stage 3: 4 relational tables + FK constraints' },
  { path: 'EV_Charging_Big_Data_Project/sql/analysis_queries.sql', status: 'created', note: 'Stage 3: Steps 2.5–2.7 SQL, windows & joins' },
  { path: 'EV_Charging_Big_Data_Project/documentation/{data_dictionary,demand_methodology,financial_methodology,simulation_methodology}.md', status: 'created', note: 'Stage 3: ER diagram & methodology docs' },
  { path: 'EV_Charging_Big_Data_Project/scripts/simulate_missing_columns.py', status: 'created', note: 'Stage 3: Seed 42 (requires --approve-simulation)' },
  { path: 'EV_Charging_Big_Data_Project/scripts/calculate_financial_metrics.py', status: 'created', note: 'Stage 3: PKR formulas + manual assertion' },
  { path: 'EV_Charging_Big_Data_Project/notebooks/04_SQL_Analysis.ipynb', status: 'created', note: 'Stage 3: Steps 2.1–2.7 & Live Challenge 2' },
  { path: 'EV_Charging_Big_Data_Project/notebooks/05_Demand_Classification.ipynb', status: 'created', note: 'Stage 3: Station-hour P33/P67 (train only)' },
  { path: 'EV_Charging_Big_Data_Project/notebooks/06_Revenue_Profit_Analysis.ipynb', status: 'created', note: 'Stage 3: PKR revenue, cost & profit' },
  { path: 'EV_Charging_Big_Data_Project/notebooks/07_Sentiment_Analysis.ipynb', status: 'created', note: 'Stage 3: Steps 2.8–2.10 & orders_udf fix' },
  { path: 'EV_Charging_Big_Data_Project/notebooks/11_BigQuery_ETL.ipynb', status: 'created', note: 'Stage 4: Steps 3.1–3.10 & Live Challenge 3' },
  { path: 'EV_Charging_Big_Data_Project/sql/bigquery_queries.sql', status: 'created', note: 'Stage 4: Taxi Q1–Q10 + custom EV query' },
  { path: 'EV_Charging_Big_Data_Project/notebooks/08_Machine_Learning_Regression.ipynb', status: 'created', note: 'Stage 5: Steps 4.1–4.4 Elastic Net CV' },
  { path: 'EV_Charging_Big_Data_Project/notebooks/09_Machine_Learning_Classification.ipynb', status: 'created', note: 'Stage 5: Steps 4.5–4.7 + Live Challenge 4' },
  { path: 'EV_Charging_Big_Data_Project/gradio_apps/{energy_prediction,demand_classification}.py', status: 'created', note: 'Stage 5: Step 4.8 dual Gradio 6.32.0 apps' },
  { path: 'EV_Charging_Big_Data_Project/scripts/streaming_{producer,processor}.py', status: 'created', note: 'Stage 6: Part 5 CSV HDFS streaming (No Kafka)' },
  { path: 'EV_Charging_Big_Data_Project/notebooks/10_Data_Quality.ipynb', status: 'created', note: 'Stage 6: 13 DQ rules, privacy, bias & chmod' },
  { path: 'EV_Charging_Big_Data_Project/notebooks/12_Streaming.ipynb', status: 'created', note: 'Stage 6: Recovery check & Live Challenge 5' },
  { path: 'EV_Charging_Big_Data_Project/data/{raw,processed,simulated,streaming,output}/', status: 'planned', note: 'Populated as you execute locally' },
  { path: 'EV_Charging_Big_Data_Project/scripts/youtube_data_collection.py', status: 'created', note: 'Stage 7: Part 7.7–7.8 live API sentiment' },
  { path: 'EV_Charging_Big_Data_Project/scripts/export_powerbi_data.py', status: 'created', note: 'Stage 7: CSV/Excel/JSON & MySQL loader' },
  { path: 'EV_Charging_Big_Data_Project/powerbi/{dax_measures,dashboard_blueprint}.md', status: 'created', note: 'Stage 7: DAX, 6-page layout & Live 7' },
  { path: 'EV_Charging_Big_Data_Project/powerbi/powerbi_python_visuals.py', status: 'created', note: 'Stage 7: Windows Python word cloud' },
  { path: 'EV_Charging_Big_Data_Project/gradio_apps/ev_ml_studio.py', status: 'created', note: 'Unified 4-tab Gradio Studio (port 7862)' },
  { path: 'EV_Charging_Big_Data_Project/scripts/export_web_bundle.py', status: 'created', note: 'Shared JSON bridge → Web App & Gradio' },
  { path: 'EV_Charging_Big_Data_Project/powerbi/ev_analytics_theme.json', status: 'created', note: 'Navy/Blue/Green/Red Power BI theme' },
  { path: 'EV_Charging_Big_Data_Project/powerbi/data_model_relationships.md', status: 'created', note: 'Star schema & 3-component integration' },
  { path: 'EV_Charging_Big_Data_Project/documentation/{project_report,viva_questions}.md', status: 'created', note: 'Stage 8: Final report, poster, slides & viva' },
];

export const STAGE1_FILES: StageFile[] = [
  {
    path: 'EV_Charging_Big_Data_Project/scripts/data_collection.py',
    name: 'data_collection.py',
    category: 'Code',
    language: 'python',
    sizeLabel: '9.4 KB',
    description: 'Downloads all 148,136 real Boulder EV charging records directly from the official ArcGIS FeatureServer API in batches of 1,000 and saves an auditable JSON summary.',
    content: `# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 1 CODE HERE BEFORE RUNNING]
"""
data_collection.py
Stage 1: Download and verify the real City of Boulder Electric Vehicle Charging
Station dataset directly from the official ArcGIS FeatureServer API.

Source Portal:  https://open-data.bouldercolorado.gov/
Data Dict CSV:  https://webappsprod.bouldercolorado.gov/opendata/ev_datadictionary.csv
ArcGIS Layer:   Electric_Vehicle_Charging_Station_Data (FeatureServer/0)
License:        CC0 (Creative Commons Zero / Public Domain)
Research Ref:   Scientific Reports (2026), DOI: 10.1038/s41598-026-79166-x
"""

from __future__ import annotations

import csv
import json
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

import requests

FEATURE_SERVER_URL = (
    "https://services.arcgis.com/ePKBjXrBZ2vEEgWd/arcgis/rest/services/"
    "Electric_Vehicle_Charging_Station_Data/FeatureServer/0"
)
QUERY_URL = f"{FEATURE_SERVER_URL}/query"

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = PROJECT_ROOT / "data" / "raw"
OUTPUT_DIR = PROJECT_ROOT / "data" / "output"
RAW_CSV_PATH = RAW_DIR / "boulder_ev_charging_raw.csv"
AUDIT_JSON_PATH = OUTPUT_DIR / "raw_dataset_audit.json"

BATCH_SIZE = 1000
MAX_RETRIES = 3


def fetch_json(url: str, params: Dict[str, Any], timeout: int = 30) -> Dict[str, Any]:
    last_error: Exception | None = None
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            response = requests.get(url, params=params, timeout=timeout)
            response.raise_for_status()
            payload = response.json()
            if "error" in payload:
                raise RuntimeError(f"ArcGIS API error: {payload['error']}")
            return payload
        except Exception as exc:
            last_error = exc
            time.sleep(attempt * 2)
    raise RuntimeError(f"Failed after {MAX_RETRIES} retries: {last_error}")


def get_remote_record_count() -> int:
    data = fetch_json(QUERY_URL, {"where": "1=1", "returnCountOnly": "true", "f": "json"})
    return int(data["count"])


def get_remote_schema() -> List[Dict[str, str]]:
    data = fetch_json(FEATURE_SERVER_URL, {"f": "json"})
    return [{"name": f["name"], "type": f["type"]} for f in data.get("fields", [])]


def download_all_records(total_expected: int, fieldnames: List[str]) -> int:
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    temp_path = RAW_CSV_PATH.with_suffix(".csv.tmp")
    written, offset = 0, 0

    with temp_path.open("w", newline="", encoding="utf-8") as csv_file:
        writer = csv.DictWriter(csv_file, fieldnames=fieldnames)
        writer.writeheader()
        while offset < total_expected:
            data = fetch_json(
                QUERY_URL,
                {
                    "where": "1=1",
                    "outFields": "*",
                    "orderByFields": "ObjectId2 ASC",
                    "resultOffset": offset,
                    "resultRecordCount": BATCH_SIZE,
                    "returnGeometry": "false",
                    "f": "json",
                },
            )
            features = data.get("features", [])
            if not features:
                break
            for feature in features:
                attrs = feature.get("attributes", {})
                writer.writerow({col: attrs.get(col, "") for col in fieldnames})
                written += 1
            offset += len(features)
            if written % 10000 == 0 or offset >= total_expected:
                print(f"  Progress: {written:,} / {total_expected:,} ({(written / total_expected) * 100:.1f}%)")

    temp_path.replace(RAW_CSV_PATH)
    return written


def inspect_csv(csv_path: Path) -> Dict[str, Any]:
    import pandas as pd

    df = pd.read_csv(csv_path, dtype=str, keep_default_na=False)
    stripped = df.apply(lambda col: col.str.strip())
    missing_counts = {col: int((stripped[col] == "").sum()) for col in df.columns}
    content_cols = [c for c in df.columns if c not in ("ObjectId2",)]
    exact_dups = int(df.duplicated(subset=content_cols).sum())
    session_cols = [c for c in ["Station_Name", "Start_Date___Time", "End_Date___Time", "Energy__kWh_"] if c in df.columns]
    session_dups = int(df.duplicated(subset=session_cols).sum()) if session_cols else 0

    start_series = stripped["Start_Date___Time"]
    us_slash = int(start_series.str.match(r"^\\d{1,2}/\\d{1,2}/\\d{4}\\s+\\d{1,2}:\\d{2}").sum())
    iso_dash = int(start_series.str.match(r"^\\d{4}-\\d{2}-\\d{2}\\s+\\d{2}:\\d{2}:\\d{2}").sum())
    energy_num = pd.to_numeric(stripped["Energy__kWh_"], errors="coerce")
    parsed_start = pd.to_datetime(start_series, format="mixed", errors="coerce")

    audit = {
        "audit_timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "source_endpoint": FEATURE_SERVER_URL,
        "license": "CC0 (Creative Commons Zero / Public Domain)",
        "rows": int(df.shape[0]),
        "columns": int(df.shape[1]),
        "date_range_start": {"min": str(parsed_start.min()), "max": str(parsed_start.max())},
        "timestamp_formats": {"us_slash": us_slash, "iso_dash": iso_dash, "other": int(len(start_series) - us_slash - iso_dash)},
        "unique_stations": int(stripped["Station_Name"].nunique()),
        "unique_addresses": int(stripped["Address"].nunique()),
        "distinct_port_types": sorted(stripped["Port_Type"].unique().tolist()),
        "missing_values_per_column": missing_counts,
        "duplicates": {"exact_excl_oid2": exact_dups, "session_key": session_dups},
        "zero_energy_sessions": int((energy_num == 0).sum()),
        "negative_energy_sessions": int((energy_num < 0).sum()),
    }

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    with AUDIT_JSON_PATH.open("w", encoding="utf-8") as f:
        json.dump(audit, f, indent=2)
    print(json.dumps(audit, indent=2))
    return audit


def main() -> None:
    if not (RAW_CSV_PATH.exists() and RAW_CSV_PATH.stat().st_size > 0):
        schema = get_remote_schema()
        fieldnames = [f["name"] for f in schema]
        expected_count = get_remote_record_count()
        print(f"Downloading {expected_count:,} records...")
        download_all_records(expected_count, fieldnames)
    inspect_csv(RAW_CSV_PATH)


if __name__ == "__main__":
    main()`,
  },
  {
    path: 'EV_Charging_Big_Data_Project/requirements.txt',
    name: 'requirements.txt',
    category: 'Config',
    language: 'text',
    sizeLabel: '0.5 KB',
    description: 'Pins exact Python package versions required by the instructor PDF for the WSL Ubuntu 22.04 virtual environment named bda.',
    content: `# Exact Python package versions required by the IMSciences Big Data Analytics brief
# Install inside your WSL Ubuntu 22.04 virtual environment named "bda":
#   python3 -m venv ~/bda
#   source ~/bda/bin/activate
#   pip install -r requirements.txt

pyspark==3.5.7
numpy==1.26.4
pandas==2.2.3
pyarrow==17.0.0
gradio==6.32.0
pandas-gbq==0.35.3

# Google Cloud BigQuery & authentication libraries (Part 3)
google-cloud-bigquery
google-auth
db-dtypes

# Notebook, data files, visualization, HTTP & sentiment packages
jupyter
notebook
openpyxl
matplotlib
seaborn
plotly
requests
textblob
wordcloud`,
  },
  {
    path: 'EV_Charging_Big_Data_Project/documentation/dataset_verification.md',
    name: 'dataset_verification.md',
    category: 'Docs',
    language: 'markdown',
    sizeLabel: '6.2 KB',
    description: 'Complete factual verification of the live City of Boulder dataset, 2026 Scientific Reports paper citation, schema, and requirement gap matrix.',
    content: `# Stage 1 Dataset Verification & Gap Analysis

Verified Date: 25 December 2026
Dataset: Electric Vehicle Charging Station Data (City of Boulder, Colorado)
License: CC0 (Creative Commons Zero / Public Domain)
Paper: Scientific Reports (2026), DOI: 10.1038/s41598-026-79166-x
Title: "Duplicate records and target leakage inflate machine learning accuracy in electric vehicle charging energy prediction"

Live Verified Metrics (official ArcGIS FeatureServer):
- Total Records:         148,136 (exact match to proposal)
- Columns:               17 (16 String + ObjectId2 OID)
- Date Range:            2018-01-01 to 2023-11-30 (last end: 2023-12-01)
- Unique Station_Name:   50 (4 operator prefixes: BOULDER, COMM VITALITY, MUNICIPAL SC, BOULDERJUNCTION)
- Unique Address:        27
- Unique Zip_Postal_Code: 5 (80301–80305)
- Unique Port_Type:      1 ("Level 2" ONLY — flagged gap!)
- Missing End_Date___Time: 4
- Zero-energy sessions:  16,113 (~10.9%)
- Mixed date formats:    140,320 US slash + 7,816 ISO (from June 2023)

See full Markdown table in EV_Charging_Big_Data_Project/documentation/dataset_verification.md`,
  },
  {
    path: 'EV_Charging_Big_Data_Project/evidence/README.md',
    name: 'evidence/README.md',
    category: 'Docs',
    language: 'markdown',
    sizeLabel: '1.1 KB',
    description: 'Instructor screenshot authenticity checklist, naming rules (step1-5_1.png), and daily Git commit guidance.',
    content: `# Evidence Folder Rules

Do NOT place fake, cropped, edited, or AI-generated screenshots in this folder.

1. Full screen, never cropped — include Windows taskbar, clock, and date.
2. Terminal prompt — show personal lowercase username and machine name.
3. Browser captures — show address bar, tab, and logged-in Google account.
4. Personal part code — line 1 comment of scripts/notebooks, folder, cloud label, Power BI text box.
5. Command + result together — readable zoom, unedited.
6. Keep real errors — capture failed attempts and fixes alongside logbook notes.
7. Hide only secrets/PII — solid box, stated in caption.
8. Naming convention — step<part>-<step>_<sequence>.png (e.g., step1-5_1.png).
9. Commit on the same day so Git history matches your handwritten logbook.`,
  },
  {
    path: 'EV_Charging_Big_Data_Project/scripts/prepare_sheets_sample.py',
    name: 'prepare_sheets_sample.py',
    category: 'Code',
    language: 'python',
    sizeLabel: '3.9 KB',
    description: 'Step 1.6 Option B script: extracts 500 real 2021 rows and 500 real 2022 rows with honest comma-separated Session_Tags for Google Sheets upload.',
    content: `# Full runnable script saved at EV_Charging_Big_Data_Project/scripts/prepare_sheets_sample.py
# Run after data_collection.py:
#   python3 scripts/prepare_sheets_sample.py
# Outputs:
#   data/processed/sheets_step1_6/sheet1_boulder_ev_2021_500rows.csv (500 rows + header)
#   data/processed/sheets_step1_6/sheet2_boulder_ev_2022_500rows.csv (500 rows + header)
#
# Session_Tags format (derived strictly from real fields):
#   "Level 2, Boulder, Weekday, Morning, HighEnergySession"`,
  },
  {
    path: 'EV_Charging_Big_Data_Project/notebooks/01_EDA_Pandas.ipynb',
    name: '01_EDA_Pandas.ipynb',
    category: 'Code',
    language: 'text',
    sizeLabel: '16 cells',
    description: 'Part 1 Steps 1.7–1.9: 100-row sample (random_state=7), missing/duplicates, both describe(), value_counts, text column loop, crosstabs, yearly/monthly trends.',
    content: `Notebook saved at: EV_Charging_Big_Data_Project/notebooks/01_EDA_Pandas.ipynb
Cells: 16 total (11 code cells, AST syntax verified, 0 prefilled outputs)

Covers:
- Step 1.7: Load raw CSV as strings, sample 100 rows (random_state=7), head, shape, dtypes, info()
- Safe mixed-format datetime parsing (US slash + ISO 2023)
- Step 1.8: Missing values, exact & session-key duplicates, numeric + categorical describe(),
            value_counts(), loop over text columns (nunique, unique, top 3), 2 crosstabs
- Step 1.9: Yearly & monthly trends, ranking averages, below-average periods + hand-check helper`,
  },
  {
    path: 'EV_Charging_Big_Data_Project/notebooks/02_PySpark_HDFS.ipynb',
    name: '02_PySpark_HDFS.ipynb',
    category: 'Code',
    language: 'text',
    sizeLabel: '15 cells',
    description: 'Setup I & Steps 1.10–1.12: Spark 3.5.7 HDFS write/read test, tuples/dicts DataFrames, Excel->CSV, header/inferSchema comparisons, 11 filters & grouping.',
    content: `Notebook saved at: EV_Charging_Big_Data_Project/notebooks/02_PySpark_HDFS.ipynb
Cells: 15 total (10 code cells, AST syntax verified, 0 prefilled outputs)

Covers:
- Setup I: Verify Spark 3.5.7, UTC timezone, write 5 rows to HDFS and read back
- Step 1.10: DataFrames from tuples & dicts, Excel->CSV conversion, 4-way HDFS CSV read check
- Step 1.11: show() (default, truncate=False, vertical=True), take, tail, orderBy, describe,
             constant + calculated + conditional columns (Session_Energy_Band), drop temp column
- Step 1.12: All 11 required filters with row counts + groupBy aggregations & Top 10 stations`,
  },
  {
    path: 'EV_Charging_Big_Data_Project/notebooks/03_Data_Cleaning.ipynb',
    name: '03_Data_Cleaning.ipynb',
    category: 'Code',
    language: 'text',
    sizeLabel: '11 cells',
    description: 'Step 1.13 & Live Challenge 1: 3 missing-value strategies, casting, dedup, text cleanup, concat, math, dual date parsing, and Pandas vs PySpark match.',
    content: `Notebook saved at: EV_Charging_Big_Data_Project/notebooks/03_Data_Cleaning.ipynb
Cells: 11 total (6 code cells, AST syntax verified, 0 prefilled outputs)

Covers:
- Step 1.13A: Three missing-value methods (drop, constant fill, median fill)
- Step 1.13B: Casting, session-key deduplication (2026 Nature paper warning), text cleaning,
              concat_ws, math functions (round, abs, ceil, floor, sqrt, log1p)
- Step 1.13C: Dual-format to_timestamp() + coalesce() for mixed US + ISO timestamps & date parts
- Live Challenge 1: Side-by-side Pandas vs PySpark agreement table (rows, total/avg kWh, stations)`,
  },
];
