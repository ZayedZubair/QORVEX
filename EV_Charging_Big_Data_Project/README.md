# QORVEX

**Intelligence in Every Charge.** — EV Charging Demand & Profit Prediction Platform

**Student:** Mian Muhammad Zayed  
**Program:** BS Data Science (Session 2023–2027)  
**Institution:** Institute of Management Sciences (IMSciences), Peshawar, Pakistan  
**Course:** Big Data Analytics  
**Instructor:** Faiza Bibi  
**Submission Deadline:** 31 December 2026  

---

## Project Overview

This repository implements an end-to-end Big Data Analytics project analyzing historical Electric Vehicle (EV) charging sessions from the **City of Boulder, Colorado Open Data** portal (referenced in *Scientific Reports*, 2026, DOI: `10.1038/s41598-026-79166-x`).

The project covers all eight parts required by the instructor's official Big Data Analytics Project brief:
1. Setup, HDFS, EDA, and PySpark (Steps 1.1–1.13)
2. Analysis, SQL, Window Functions, Joins, and Text Case Study (Steps 2.1–2.10)
3. Google BigQuery Sandbox and ETL (Steps 3.1–3.10)
4. Machine Learning — Regression & Classification + Gradio Apps (Steps 4.1–4.8)
5. Spark Structured Streaming with CSV files on HDFS (Steps 5.1–5.5)
6. Data Quality Rules, Privacy Masking/Hashing, Bias & HDFS Permissions (Steps 6.1–6.5)
7. Power BI Dashboards, DAX, Live Sheet & YouTube Sentiment (Steps 7.1–7.8)
8. Final Report, Architecture Drawing, Poster, Slides & Viva (Steps 8.1–8.5)

---

## Current Stage

**Stage 1 Complete (Inspection, Dataset Verification, Requirements Checklist & Starter Script):**
- Verified both reference PDFs (Approved Proposal + 14-page Instructor Brief).
- Verified the live official Boulder EV Charging Station Data endpoint (`148,136` records, `50` unique stations, `2018–2023`).
- Documented real data gaps (`Port_Type` has only `Level 2`, missing tariff/cost/comment columns, mixed US/ISO timestamp formats, `16,113` zero-energy rows, `ObjectID` resets).
- Created the runnable `scripts/data_collection.py` download & inspection script.

**Next stages will only begin after your confirmation and instructor sign-off where required.**

---

## Verified Software Environment (Instructor Exact Versions)

| Software | Required Version | Purpose |
| :--- | :--- | :--- |
| Ubuntu on Windows | Ubuntu 22.04 (WSL) | Linux environment (`username: yourfirstname`) |
| Java | OpenJDK 11 | Required by Hadoop and Spark |
| Hadoop | 3.4.1 (HDFS only, single node) | Distributed storage (`localhost:9000`, Web UI `9870`) |
| PySpark | 3.5.7 | Distributed processing, MLlib, Structured Streaming |
| NumPy | 1.26.4 | Numerical computing |
| Pandas | 2.2.3 | Local EDA & CSV handling |
| PyArrow | 17.0.0 | Parquet / Arrow interop |
| Gradio | 6.32.0 | Local ML web apps (Step 4.8) |
| pandas-gbq | 0.35.3 | BigQuery integration (Part 3) |
| MySQL Community Server | Instructor-specified on Windows | Power BI relational source (Step 7.1) |
| Power BI Desktop | Latest Windows Desktop | Interactive dashboards (Part 7) |

---

## Planned Folder Structure

```text
EV_Charging_Big_Data_Project/
├── README.md
├── requirements.txt
├── data/
│   ├── raw/                 # Original unmodified Boulder CSV download
│   ├── processed/           # Cleaned datasets, station-hour demand table
│   ├── simulated/           # Clearly labelled hypothetical fields (pending approval)
│   ├── streaming/           # 20+ date-sorted CSV batches for Part 5
│   └── output/              # Model outputs, summaries, exports
├── notebooks/               # 01_EDA_Pandas.ipynb through 12_Streaming.ipynb
├── scripts/
│   ├── data_collection.py   # [Stage 1] Real API downloader & verifier
│   ├── simulate_missing_columns.py
│   ├── calculate_financial_metrics.py
│   ├── streaming_producer.py
│   ├── streaming_processor.py
│   └── youtube_data_collection.py
├── sql/
│   ├── create_tables.sql
│   ├── analysis_queries.sql
│   └── bigquery_queries.sql
├── models/
│   ├── regression/
│   └── classification/
├── gradio_apps/
│   ├── energy_prediction.py
│   └── demand_classification.py
├── powerbi/
│   └── dashboard_data/
├── documentation/
│   ├── dataset_verification.md    # [Stage 1]
│   ├── requirements_checklist.md  # [Stage 1]
│   ├── project_report.md
│   ├── data_dictionary.md
│   ├── simulation_methodology.md
│   ├── demand_methodology.md
│   ├── financial_methodology.md
│   ├── architecture.md
│   └── viva_questions.md
└── evidence/
    └── README.md                  # [Stage 1] Screenshot rules & naming
```

---

## How to Run Stage 1 Locally (Windows + WSL Ubuntu 22.04)

```bash
# 1. Create and activate your virtual environment named bda
python3 -m venv ~/bda
source ~/bda/bin/activate

# 2. Install exact required Python packages
pip install -r requirements.txt

# 3. Download the real 148,136-record Boulder dataset and print audit stats
python3 scripts/data_collection.py
```

The script downloads records directly from the official City of Boulder ArcGIS FeatureServer in paginated batches of 1,000, writes `data/raw/boulder_ev_charging_raw.csv`, and prints/saves a JSON inspection report to `data/output/raw_dataset_audit.json`.

---

## Important Integrity Note

- Never commit passwords, API keys, service-account JSON files, or real personal information.
- Always add your instructor-assigned **personal part code** as the first comment line of every notebook and script once assigned.
- Commit after every single step using `"Step X.Y - short description"`.
- No fake screenshots, job IDs, or simulated numbers presented as real.
