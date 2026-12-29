# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 8 CODE HERE]
# Final Project Report
## Smart EV Charging Demand & Profit Prediction System

- **Student Name:** Mian Muhammad Zayed
- **Program:** BS Data Science (Session 2023–2027)
- **Institution:** Institute of Management Sciences (IMSciences), Peshawar, Pakistan
- **Course:** Big Data Analytics
- **Instructor:** Faiza Bibi
- **Proposal Date:** 12 December 2026
- **Submission Deadline:** 31 December 2026
- **Git Repository:** `[INSERT YOUR PRIVATE GIT REPOSITORY URL]`

> **Academic Integrity Notice:** This report template contains **zero fabricated results**. Every `[INSERT REAL OUTPUT]` placeholder MUST be filled exclusively with verified outputs produced on your own machine, accompanied by matching unedited screenshots in `evidence/`, Git commit dates, and handwritten logbook notes.

---

## Table of Contents
1. Introduction & Problem Statement
2. Dataset Verification & Data Dictionary Summary
3. Part 1 — Setup, HDFS, EDA & PySpark
4. Part 2 — SQL, Demand Classification, Financials & Sentiment
5. Part 3 — Google BigQuery Sandbox & ETL
6. Part 4 — Machine Learning & Gradio Deployment
7. Part 5 — Spark Structured Streaming (HDFS CSV)
8. Part 6 — Data Quality, Privacy & Access Control
9. Part 7 — Power BI Dashboard, Live Sheet & YouTube Sentiment
10. Instructor Change Requests Log
11. Consolidated Results
12. Limitations & Data Honesty
13. Ethics, Privacy & Licensing
14. Conclusion & Future Work
15. References

---

## 1. Introduction & Problem Statement
Electric vehicle (EV) adoption increases pressure on municipal charging networks to balance energy demand, operating expenses, and station availability. This individual Big Data Analytics project implements an end-to-end pipeline—spanning HDFS, PySpark, MySQL, Google BigQuery, Spark MLlib, Gradio, Spark Structured Streaming, and Power BI—to analyze historical EV charging sessions, measure station-hour demand, predict energy consumption (`kWh`), classify demand levels (`Low`, `Medium`, `High`), estimate station-level PKR financials (pending instructor approval), and evaluate real-time public EV sentiment.

**Objectives:**
- Analyze historical charging sessions by station, date, hour, operator, and ZIP code.
- Define charging demand mathematically at the station-hour level without train/test leakage.
- Predict numerical energy consumption (`Energy_kWh`) and classify station-hour demand (`Low` / `Medium` / `High`).
- Deliver reproducible SQL, BigQuery ETL, Spark Structured Streaming, DQ/privacy audits, and interactive Power BI dashboards.

---

## 2. Dataset Verification & Data Dictionary Summary
Verified directly against the official City of Boulder ArcGIS REST FeatureServer:
- **Dataset:** Electric Vehicle Charging Station Data (Boulder, Colorado)
- **Endpoint:** `https://services.arcgis.com/ePKBjXrBZ2vEEgWd/arcgis/rest/services/Electric_Vehicle_Charging_Station_Data/FeatureServer/0`
- **License:** CC0 (Creative Commons Zero / Public Domain)
- **Actual Row Count:** `148,136` records (exact match to proposal)
- **Columns:** `17` raw fields (`16` string fields + `ObjectId2` OID `1–148,136`)
- **Date Range:** `1/1/2018 17:49` to `11/30/2023 23:27` (last session end: `12/1/2023 9:02`)
- **Locations:** `50` unique `Station_Name` values, `27` unique `Address` values, `5` ZIP codes (`80301`–`80305`), `4` real operator prefixes (`BOULDER`, `COMM VITALITY`, `MUNICIPAL SC`, `BOULDERJUNCTION`).
- **Key Verified Gaps & Findings:**
  - `Port_Type` contains **only one value (`Level 2`)** across all 148,136 rows (no DC Fast chargers).
  - **Mixed timestamp formats:** `140,320` US slash (`M/D/YYYY H:MM`) + `7,816` ISO (`YYYY-MM-DD HH:MM:SS`) starting around June 2023.
  - **Zero-energy sessions:** `16,113` (~10.9%) and **`4` missing `End_Date___Time`**.
  - **Resetting legacy key:** `ObjectID` resets (e.g., `ObjectId2 = 148,136` has `ObjectID = '77941'`). Always use `ObjectId2` or `Station_Name` for joins.
  - **Target leakage risks** (per 2026 *Scientific Reports* paper): `GHG_Savings__kg_`, `Gasoline_Savings__gallons_`, and `Charging_Time__hh_mm_ss_` are excluded from regression features.
  - **Missing operational fields** (simulated ONLY if instructor-approved, clearly flagged with `Is_*_Simulated = 1`, deterministic `seed = 42`): `Electricity_Tariff_PKR_per_kWh`, `Operating_Cost_PKR_per_kWh`, `Customer_Comment` / rating, and `Latitude` / `Longitude`.

See full column-level metadata in `documentation/data_dictionary.md`.

---

## 3. Part 1 — Setup, HDFS, EDA & PySpark (Steps 1.1–1.13)
*(Summarize in your own words — keep to ≤ 1 page after feedback from your stage review.)*
- **Environment:** WSL Ubuntu 22.04, OpenJDK 11, Hadoop `3.4.1` (HDFS ports `9000` / `9870`), Python venv `~/bda` with PySpark `3.5.7`, NumPy `1.26.4`, Pandas `2.2.3`, PyArrow `17.0.0`.
- **HDFS Evidence:** `[INSERT REAL OUTPUT: hdfs dfs -ls dates, fsck summary, NameNode start time]`
- **EDA Findings (Pandas, `01_EDA_Pandas.ipynb`):** `[INSERT REAL OUTPUT: 5 key handwritten observations, yearly/monthly averages, hand-checked average]`
- **Cleaning & Live Challenge 1 (`03_Data_Cleaning.ipynb`):** `[INSERT REAL OUTPUT: row counts before/after dedup, Pandas vs PySpark agreement table & explanation of any difference]`

---

## 4. Part 2 — SQL, Demand Classification, Financials & Sentiment (Steps 2.1–2.10)
*(Keep to ≤ 1 page in your own words.)*
- **Relational Schema:** `Station_Information`, `Charging_Tariff_Information`, `EV_Charging_Sessions`, `Station_Hour_Demand`.
- **Demand Methodology (Station-Hour Level):**
  - $\text{Hourly Charging Demand} = \sum \text{Energy (kWh)}$ per station and hour.
  - Thresholds computed on **training data only** (no leakage):
    - Low: $\le P_{33}$ (`[INSERT REAL P33 VALUE kWh]`)
    - Medium: $(P_{33}, P_{67}]$ (`[INSERT REAL P67 VALUE kWh]`)
    - High: $> P_{67}$
- **PKR Financial Formulas** *(only if simulated tariff/cost approved)*:
  - $\text{Revenue}_{\text{PKR}} = \text{Energy (kWh)} \times \text{Tariff}_{\text{PKR/kWh}}$
  - $\text{Electricity Cost}_{\text{PKR}} = \text{Energy (kWh)} \times \text{Operating Cost}_{\text{PKR/kWh}}$
  - $\text{Profit}_{\text{PKR}} = \text{Revenue}_{\text{PKR}} - \text{Electricity Cost}_{\text{PKR}}$
  - Manual baseline check: `40 kWh × PKR 60 = PKR 2,400`; `40 kWh × PKR 35 = PKR 1,400`; `Profit = PKR 1,000`.
  - Dataset totals: `[INSERT REAL OUTPUT: Revenue, Cost, Profit, Profit Margin %]`
- **SQL, Windows, Joins & Live Challenge 2:** `[INSERT REAL OUTPUT: explain() plan & runtime comparison replacing UDF with built-in functions]`
- **Sentiment Case Study & Parquet vs CSV Size:** `[INSERT REAL OUTPUT: HDFS CSV vs Parquet byte sizes and orders_udf bug fix summary]`

---

## 5. Part 3 — Google BigQuery Sandbox & ETL (Steps 3.1–3.10)
*(Keep to ≤ 1 page in your own words.)*
- **GCP Sandbox Project ID:** `[INSERT YOUR bda-yourname PROJECT ID]`
- **Datasets Created (US):** `sales_dw` and `survey`.
- **Normalized Load & Idempotency (Live Challenge 3):** `[INSERT REAL OUTPUT: table row counts before/after rerun + proof of 0 duplicates & 1 updated row]`
- **2018 NYC Yellow Taxi Queries (Steps 3.8–3.10):** Assigned month: `[INSERT MONTH]`. Real Job IDs: `[INSERT REAL JOB IDS FOR Q1–Q10 + CUSTOM EV QUERY]`.

---

## 6. Part 4 — Machine Learning & Gradio Deployment (Steps 4.1–4.8)
*(Keep to ≤ 1 page in your own words.)*
- **Regression (`08_Machine_Learning_Regression.ipynb`, `seed=7`, 5-fold CV Elastic Net):**
  - Target: `Energy_kWh` (leakage features removed).
  - Baseline RMSE / MAE / R²: `[INSERT REAL OUTPUT]`
  - Tuned RMSE / MAE / R² & best `regParam` / `elasticNetParam`: `[INSERT REAL OUTPUT]`
- **Classification (`09_Machine_Learning_Classification.ipynb`, Station-Hour Demand):**
  - Logistic Regression (Train/Test Accuracy & F1): `[INSERT REAL OUTPUT]`
  - Random Forest (`100` trees, maxDepth `5`) (Train/Test Accuracy & F1): `[INSERT REAL OUTPUT]`
  - Top 5 important features: `[INSERT REAL OUTPUT]`
- **Live Challenge 4 (Drop Top 3 Features):** `[INSERT REAL OUTPUT: metrics delta & model limitation explanation]`
- **Dual Gradio 6.32.0 Apps:** `energy_prediction.py` (port `7860`) and `demand_classification.py` (port `7861`), single-output-textbox error handling verified with classmate testing.

---

## 7. Part 5 — Spark Structured Streaming (Steps 5.1–5.5)
*(Keep to ≤ 1 page in your own words.)*
- **Architecture:** Chronological CSV batches (`>= 20` files) copied to HDFS (no Kafka), explicit `StructType` schema, UTC session timezone, event-time windows + watermark, static station lookup join, and saved regression pipeline inference.
- **Recovery Check:** `[INSERT REAL OUTPUT: Parquet row counts before/after stop & restart + duplicate count]`
- **Live Challenge 5 (`--checkpoint-tag v2`):** `[INSERT REAL OUTPUT: changed window/grouping & why fresh checkpoint was required]`

---

## 8. Part 6 — Data Quality, Privacy & Access Control (Steps 6.1–6.5)
*(Keep to ≤ 1 page in your own words.)*
- **13 PySpark DQ Rules & `seed=7` Injection Test:** `[INSERT REAL OUTPUT: injected count vs detected count table]`
- **Privacy Protections (Salt Hidden):** Dummy PII masking, env-var salted `SHA-256`, and numeric binning.
- **Model Bias Audit:** `[INSERT REAL OUTPUT: MAE / error by Station_Operator / ZIP / Demand group]`
- **HDFS Access Control:** `chmod 700` + refused `HADOOP_USER_NAME=guest` output (`[INSERT REAL OUTPUT]`) and explanation of why client-side username switching is not real Kerberos/ACL security.
- **Live Challenge 6:** `[INSERT REAL OUTPUT: instructor's custom rule & violation count]`

---

## 9. Part 7 — Power BI Dashboard, Live Sheet & YouTube Sentiment (Steps 7.1–7.8)
*(Keep to ≤ 1 page in your own words.)*
- **Multi-Source Model:** CSV, Excel, JSON, and Windows MySQL (`ev_charging_bda`).
- **Core DAX Verification (Step 7.4):** `[INSERT REAL HAND-CHECKED STATION/SLICE VALUES]` (`Profit = [Total Revenue] - [Total Expenses]`).
- **Step 7.6 Live Sheet Refresh:** `[INSERT REAL BEFORE/AFTER ROW COUNT & TIMESTAMP]` (publishing stopped after review).
- **YouTube Live Sentiment (Steps 7.7–7.8):** Channel: `[INSERT CHANNEL]`; Dated snapshots: `[INSERT DATES]`; TextBlob vs 20 manual labels exact agreement: `[INSERT REAL % & CONFUSION MATRIX]`.
- **Live Challenge 7 End-to-End Trace:** `[INSERT REAL RECORD ID TRACE: Sheets → BigQuery → Power BI]`.

---

## 10. Instructor Change Requests Log
| Part | Date | Instructor Change Request | How Implemented | Evidence Screenshot |
|------|------|---------------------------|-----------------|---------------------|
| Part 1 | `[DATE]` | `[DESCRIPTION]` | `[CHANGE]` | `[FILENAME]` |
| Part 2 | `[DATE]` | `[DESCRIPTION]` | `[CHANGE]` | `[FILENAME]` |
| Part 3 | `[DATE]` | `[DESCRIPTION]` | `[CHANGE]` | `[FILENAME]` |
| Part 4 | `[DATE]` | `[DESCRIPTION]` | `[CHANGE]` | `[FILENAME]` |
| Part 5 | `[DATE]` | `[DESCRIPTION]` | `[CHANGE]` | `[FILENAME]` |
| Part 6 | `[DATE]` | `[DESCRIPTION]` | `[CHANGE]` | `[FILENAME]` |
| Part 7 | `[DATE]` | `[DESCRIPTION]` | `[CHANGE]` | `[FILENAME]` |
| Part 8 | `[DATE]` | `[DESCRIPTION]` | `[CHANGE]` | `[FILENAME]` |

---

## 11. Consolidated Results
Summarize your verified numbers in a single clean table once all notebooks have been executed:
- Total cleaned records analyzed: `[INSERT REAL OUTPUT]`
- Total energy delivered (kWh): `[INSERT REAL OUTPUT]`
- Peak station & peak hour: `[INSERT REAL OUTPUT]`
- Regression best RMSE / MAE / R²: `[INSERT REAL OUTPUT]`
- Classification best Test Accuracy / F1: `[INSERT REAL OUTPUT]`
- YouTube TextBlob vs manual agreement (%): `[INSERT REAL OUTPUT]`

---

## 12. Limitations & Data Honesty
1. **Single Port Type:** Boulder raw records only contain `Level 2` chargers; results cannot generalize directly to DC Fast Charging hubs.
2. **Simulated Commercial Fields:** If approved, PKR tariffs, operating costs, and synthetic session comments reflect transparent academic assumptions—not real utility billing or real driver reviews.
3. **Geography Gap:** Raw FeatureServer lacks point geometry (`Lat/Lon`), requiring geocoded street addresses or ZIP-level mapping.
4. **Zero-Energy Sessions:** `16,113` sessions recorded `0 kWh` (e.g., failed handshakes or fully charged EVs) and materially influence regression averages if unhandled.
5. **Single-City Scope:** Data covers Boulder, Colorado (2018–2023); applying findings to Peshawar/Pakistan requires local tariff, grid reliability, and fleet data.

---

## 13. Ethics, Privacy & Licensing
- Dataset license: **CC0 (Public Domain)** — free to analyze and publish with attribution.
- No personal names, emails, phone numbers, vehicle plates, API keys, or hashing salts are committed to Git.
- Public YouTube comments are stripped of commenter display names/IDs prior to export; Google Sheets Step 7.6 publishes only non-personal columns and is stopped after grading.
- Model fairness/bias across operators and ZIP codes is audited in Part 6.

---

## 14. Conclusion & Future Work
Summarize your genuine findings after filling in Sections 3–11: `[WRITE 2–3 PARAGRAPHS IN YOUR OWN WORDS]`.
Future extensions include real-time OCPP charger telemetry, DC Fast Charger multi-class modeling, dynamic time-of-use utility pricing, and integration with local Pakistani grid load datasets.

---

## 15. References
1. City of Boulder Open Data Portal — *Electric Vehicle Charging Station Data* (CC0). https://open-data.bouldercolorado.gov/
2. Sah, A., Yadav, A., Acharya, B., Deferisha, A. D., & Swetapadma, A. (2026). *Duplicate records and target leakage inflate machine learning accuracy in electric vehicle charging energy prediction.* Scientific Reports, DOI: `10.1038/s41598-026-79166-x`.
3. Apache Hadoop 3.4.1 Documentation. https://hadoop.apache.org/docs/r3.4.1/
4. Apache Spark 3.5.7 Documentation (PySpark SQL, MLlib & Structured Streaming). https://spark.apache.org/docs/3.5.7/
5. Google BigQuery Public Datasets (`bigquery-public-data.new_york_taxi_trips.tlc_yellow_trips_2018`).
6. YouTube Data API v3 Documentation. https://developers.google.com/youtube/v3
7. TextBlob Simplified Text Processing. https://textblob.readthedocs.io/
8. Microsoft Power BI Desktop & DAX Reference. https://learn.microsoft.com/en-us/dax/
