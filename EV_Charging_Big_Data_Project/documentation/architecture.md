# Domain Study, Big Data Ecosystem & Architecture (Steps 1.2 & 8.2)

**Project:** Smart EV Charging Demand & Profit Prediction System  
**Student:** Mian Muhammad Zayed (BS Data Science 2023–2027, IMSciences Peshawar)  

> **Manual Requirement (Steps 1.2 & 8.2):** Use this document as your study reference, then **draw the Big Data & Spark ecosystem diagram by hand on dated paper** and photograph it clearly for `evidence/`.

---

## 1. How Data Is Used in EV Charging Analytics

Public EV charging networks log every plug-in transaction as timestamped session records containing station identifiers, plug-in/plug-out times, active charging durations, energy delivered (kWh), and estimated emissions savings. Utilities and charging operators analyze these logs to:
1. **Forecast station-level load** so transformers and distribution feeders avoid peak congestion.
2. **Optimize charger placement** by identifying consistently saturated vs underused locations.
3. **Design time-of-use tariffs** and estimate station-level contribution margin (revenue minus electricity procurement/operating cost).
4. **Detect data anomalies** such as zero-energy sessions, stuck meters, duplicate session uploads, and missing end timestamps.
5. **Prevent ML target leakage** (highlighted in *Scientific Reports*, 2026, DOI: `10.1038/s41598-026-79166-x`), where derived columns like `GHG_Savings__kg_`, `Gasoline_Savings__gallons_`, or `Charging_Time__hh_mm_ss_` trivially reveal `Energy__kWh_` if left inside regression features.

---

## 2. Traditional Processing vs Hadoop vs Apache Spark

| Dimension | Traditional Single-Machine (Pandas / Excel) | Apache Hadoop (HDFS + MapReduce) | Apache Spark (PySpark 3.5.7) |
| :--- | :--- | :--- | :--- |
| **Storage** | Local disk / RAM | Distributed across HDFS blocks | Reads from HDFS, cloud, JDBC, Parquet |
| **Processing Model** | Single-threaded in-memory | Disk-based batch (Map → Shuffle → Reduce) | In-memory DAG execution & Catalyst optimizer |
| **Speed** | Fast for small data; crashes on very large files | Slower for iterative ML (disk I/O per step) | Much faster for iterative ML, SQL & streaming |
| **Fault Tolerance** | Manual restart | Block replication + task retry | RDD/DataFrame lineage recomputation |
| **SQL / ML / Streaming** | Separate tools (SQLite, scikit-learn) | Separate ecosystem (Hive, Mahout) | Unified APIs (Spark SQL, MLlib, Structured Streaming) |
| **Role in This Project** | Quick 100-row sample EDA & local checks | Reliable raw/processed/model storage (`localhost:9000`) | Primary ETL, SQL, MLlib, Streaming & DQ engine |

---

## 3. End-to-End Project Architecture (Reference for Hand Drawing)

```text
[City of Boulder ArcGIS API]        [2 Google Sheets (Step 1.6)]        [YouTube Data API (Step 7.7)]
   148,136 real EV sessions          ≤500 rows each + comma tags          20 videos + public comments
            │                                    │                                  │
            ▼                                    ▼                                  ▼
   scripts/data_collection.py       Google BigQuery Sandbox (Part 3)     TextBlob Sentiment CSVs
            │                         sales_dw & survey datasets                    │
            ▼                         + 2018 public taxi queries                    │
    HDFS 3.4.1 (localhost:9000)                  │                                  │
   /user/<name>/ev_project/                      │                                  │
      raw/ → processed/ → output/                │                                  │
            │                                    │                                  │
            ▼                                    │                                  │
    PySpark 3.5.7 Engine                         │                                  │
   ├── Cleaning & Mixed Date Parsing             │                                  │
   ├── Spark SQL, Windows & Joins                │                                  │
   ├── MLlib Regression & Classification         │                                  │
   ├── Structured Streaming (CSV + Watermark)    │                                  │
   └── 10+ Data Quality & Privacy Rules          │                                  │
            │                                    │                                  │
     ┌──────┴──────────┐                         │                                  │
     ▼                 ▼                         ▼                                  ▼
Gradio Apps      MySQL + CSV/Excel/JSON ───► Power BI Desktop (6-page dashboard + live Sheet refresh)
(Step 4.8)       (Part 7.1)
```

---

## 4. Real-World EV Big Data Use Cases
- **Grid Peak Shaving:** Predicting hourly station-level kWh demand (`Low` / `Medium` / `High`) to schedule battery buffering or load balancing.
- **Zero-Energy Session Auditing:** Identifying stations with unusually high rates of `0 kWh` transactions (like the `16,113` zero-kWh rows found in Boulder data) to flag hardware faults or user plug-in errors.
- **Dynamic Pricing & Profitability Analysis:** Modeling contribution profit (`Revenue_PKR − Electricity_Cost_PKR`) across peak vs off-peak windows.
- **Real-Time Fleet Monitoring:** Ingesting live charging CSV batches with Spark Structured Streaming, computing event-time windows with watermarks, and scoring incoming sessions with the saved MLlib regression model.

---

## 5. Sources Cited for Step 1.2
1. City of Boulder Open Data Portal — *Electric Vehicle Charging Station Data* (CC0 Public Domain): `https://open-data.bouldercolorado.gov/`
2. Sah, A., Yadav, A., Acharya, B., Deferisha, A. D., & Swetapadma, A. (2026). *Duplicate records and target leakage inflate machine learning accuracy in electric vehicle charging energy prediction.* **Scientific Reports**, DOI: `10.1038/s41598-026-79166-x`.
3. Apache Hadoop 3.4.1 Documentation — HDFS Architecture Guide: `https://hadoop.apache.org/docs/r3.4.1/`
4. Apache Spark 3.5.7 Documentation — PySpark, SQL, MLlib & Structured Streaming: `https://spark.apache.org/docs/3.5.7/`
