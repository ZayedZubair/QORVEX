# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 8 CODE HERE]
# Poster Layout, Slides Outline, Viva Q&A & Final Submission Checklist
**Smart EV Charging Demand & Profit Prediction System** (Steps 8.2–8.5 + Live Challenge 8)

---

## 1. Step 8.2 — Hand-Drawn Architecture Diagram Checklist
Draw on paper **by hand** (dated, with your **Part 8 code** written on the page), photograph clearly, and be ready to explain **every arrow**:
1. **Sources:** City of Boulder ArcGIS API (CC0) → Raw CSV; Google Sheets (Step 1.6 Option B); YouTube Data API v3 (dated snapshots).
2. **Storage:** Local WSL → HDFS (`port 9000` / NameNode UI `9870`) + MySQL (Windows `localhost:3306`) + Google BigQuery Sandbox (`sales_dw`, `survey`).
3. **Processing:** Pandas (EDA) → PySpark `3.5.7` (Cleaning, SQL, Windows, Joins, DQ, Privacy) → Spark Structured Streaming (CSV batches, watermark, checkpoint).
4. **Analytics & ML:** Spark MLlib (Elastic Net Regression, Logistic Regression, Random Forest) → Saved HDFS Models → Gradio `6.32.0` apps (`7860`, `7861`).
5. **Presentation:** Power BI Desktop (CSV/Excel/JSON/MySQL + Live Web CSV + Windows Python Word Cloud) → 6-page dashboard.

---

## 2. Step 8.3 — One-Page Poster Layout
Arrange on A3 / A2 landscape (clean white background, primary `#0F4C5C`, minimal text, readable from 1.5 m):
- **Header Banner:** Project title · Mian Muhammad Zayed · BS Data Science (2023–2027) · IMSciences Peshawar · Instructor: Faiza Bibi.
- **Box 1 — Problem & Motivation:** Why municipal EV operators need hourly demand forecasting and profit visibility.
- **Box 2 — Dataset & Data Honesty:** `148,136` real records (2018–2023, 50 stations, CC0); flag single `Level 2` Port_Type, 7,816 ISO timestamps, 16,113 zero-energy rows, and simulated-column disclosure.
- **Box 3 — Architecture & Method:** Insert photo of your hand-drawn pipeline + P33/P67 station-hour demand formula + PKR profit equation.
- **Box 4 — Key Verified Results:** `[INSERT REAL CHARTS & NUMBERS ONLY]` — Peak Station/Hour Heat Map, Regression RMSE/MAE/R², Classification Accuracy/F1, Revenue vs Profit chart, YouTube sentiment pie & agreement %.
- **Box 5 — Limitations & Future Work:** Single port type, single city, simulated commercial inputs, OCPP/DC fast future scope.

---

## 3. Step 8.4 — Presentation Slides Outline (10–12 Slides)
1. **Title Slide:** Topic, student name, course, instructor, date.
2. **Problem Statement & Objectives:** Demand + energy prediction + financials + sentiment.
3. **Dataset Audit & Gaps:** `148,136` live rows, CC0 license, 2026 *Scientific Reports* leakage warning, `ObjectID` reset.
4. **Architecture & Tech Stack:** WSL, Hadoop `3.4.1`, PySpark `3.5.7`, BigQuery, Gradio `6.32.0`, Power BI.
5. **Data Cleaning & Demand Methodology:** Dual US/ISO timestamp fix, station-hour P33/P67 (train only).
6. **SQL, Financial Model & Case Study:** Window functions, UDF vs built-in optimization, PKR formula.
7. **BigQuery ETL & Idempotency:** Normalized tables, `to_gbq` rerun safety, 2018 Taxi queries.
8. **ML Models & Gradio Demo:** Regression + Logistic/RF comparison + Live Challenge 4 leakage drop.
9. **Streaming, DQ & Privacy:** Watermarks/checkpoints, 13 DQ rules (`seed=7`), masking/hashing, `chmod` test.
10. **Power BI & Live YouTube Sentiment:** Screenshots of filtered dashboard + TextBlob vs 20 manual labels.
11. **Live Demonstration Plan:** Switch to live HDFS (`9870`), Gradio app, running stream/notebook, and Power BI refresh.
12. **Limitations, Ethics & Conclusion:** Honest boundaries + thank you / Q&A.

---

## 4. Expected Viva Questions & Key Answers
### Dataset & Methodology
- **Q1: Why couldn't you use `ObjectID` as your primary key?**  
  *A:* It resets mid-dataset in the official Boulder ArcGIS layer (e.g., `ObjectId2 = 148,136` has `ObjectID = '77941'`). `ObjectId2` is the unique row OID and `Station_Name` is the station dimension join key.
- **Q2: Why did you exclude `GHG_Savings__kg_`, `Gasoline_Savings__gallons_`, and `Charging_Time__hh_mm_ss_` from regression?**  
  *A:* Target leakage (flagged by the 2026 *Scientific Reports* paper). GHG/gasoline savings are calculated directly from `Energy_kWh`, and charging duration isn't known before a session completes.
- **Q3: Why must P33 and P67 demand thresholds be computed on training data only?**  
  *A:* Computing percentiles across the full dataset leaks test-set distribution information into the training labels and inflates evaluation metrics.
- **Q4: How did you handle mixed date formats in 2023?**  
  *A:* `140,320` rows use US slash (`M/D/YYYY H:MM`) and `7,816` rows from June 2023 onward use ISO (`YYYY-MM-DD HH:MM:SS`). Using `coalesce(to_timestamp(..., fmt1), to_timestamp(..., fmt2))` in PySpark and `format='mixed'` in Pandas preserves 100% of records.
- **Q5: What did you do about `Port_Type` having only `Level 2`?**  
  *A:* Reported it honestly as a verified gap rather than fabricating DC Fast chargers, and used real alternative categorical columns (`Station_Operator`, `Zip_Postal_Code`, `Start_Time_Zone`).

### Hadoop, PySpark, SQL & BigQuery
- **Q6: Why do you import `from pyspark.sql import functions as F` instead of `import *`?**  
  *A:* Importing `*` overwrites Python built-ins like `sum`, `max`, and `round`, causing subtle runtime errors (noted in the instructor brief Page 14).
- **Q7: Why is replacing a Python UDF with built-in Spark SQL functions faster?**  
  *A:* Built-ins execute inside the JVM using Catalyst optimization and Tungsten memory layouts, avoiding expensive row-by-row JVM-to-Python serialization.
- **Q8: Why didn't you use `INSERT`/`UPDATE`/`DELETE` in BigQuery?**  
  *A:* The free BigQuery sandbox disallows DML statements; instead, idempotency is guaranteed by rebuilding the table in Pandas and reloading with overwrite/replace (`WRITE_TRUNCATE` / `if_exists="replace"`).

### Streaming, ML, Privacy & Power BI
- **Q9: Why didn't the final time window appear immediately in `append` mode?**  
  *A:* In Spark Structured Streaming `append` mode, a window is only emitted once later event-time data crosses past `window_end + watermark`.
- **Q10: Why must you pass a fresh checkpoint folder after changing a stream's window/grouping?**  
  *A:* The checkpoint persists previous state schema and processed file offsets; changing aggregation logic against an old checkpoint fails or skips already-seen batches.
- **Q11: Why does `HADOOP_USER_NAME=guest` + `chmod 700` NOT represent real production security?**  
  *A:* In simple (non-Kerberized) HDFS authentication, clients self-declare their username via environment variables. Real security requires Kerberos authentication, TLS encryption, and role-based ACLs (e.g., Apache Ranger).
- **Q12: Why is `Total Profit` defined as `[Total Revenue] - [Total Expenses]` in DAX?**  
  *A:* Measure-level subtraction guarantees correct dynamic recalculation across every slicer, drill-down, and filter context (Step 7.4 requirement).

---

## 5. Step 8.5 & Live Challenge 8 — Final Submission Checklist (Page 14)
Verify every item before final submission (31 December 2026):
- [ ] Private **Git repository link** — NO passwords, API keys, service account JSON keys, or salts committed.
- [ ] All **12 notebooks** (`01`–`12`), Python scripts, streaming scripts, DQ script, Gradio apps, and Power BI helpers.
- [ ] **SQL files** (`create_tables.sql`, `analysis_queries.sql`, `bigquery_queries.sql`, `mysql_load_powerbi.sql`).
- [ ] **HDFS file listing** and compiled **screenshot Word/PDF document** covering every step with one-line captions.
- [ ] **`evidence/` folder** with all original, unedited, full-screen PNG/JPG screenshots.
- [ ] **Power BI `.pbix` file(s)** with Part 7 Code text box on every page.
- [ ] **Scanned handwritten logbook** and **hand calculations** (dated, signed/initialed at stage reviews).
- [ ] **Final project report** (`project_report.md` exported cleanly to PDF/Word, zero placeholders remaining), **data dictionary**, and **hand-drawn architecture photo**.
- [ ] **Printed one-page poster** and **presentation slides**.
- [ ] **Unbroken screen recording for every part** with Windows clock visible, explained in **your own voice**.
- [ ] **Live Challenge 8 ready:** Pick any number from your final report and be prepared to re-run the exact cell/query live to reproduce it from scratch.
