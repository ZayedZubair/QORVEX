# Complete Requirements Traceability Checklist

Aligned strictly with **IMSciences Big Data Analytics Project** (14-page Instructor Brief, Submission: 31 Dec 2026) and the approved **Smart EV Charging Demand & Profit Prediction System** proposal.

---

## Global Rules & Evidence Requirements
- [ ] One-page proposal signed & dated by Instructor Faiza Bibi **before starting technical work**
- [ ] Personal Linux username in WSL Ubuntu 22.04 = first name, lowercase, no spaces
- [ ] Personal **part code** (issued at start of each part) placed as line 1 comment of every notebook/script, folder name, cloud label, and Power BI page text box
- [ ] Private Git repository — commit after **every step** with `"Step X.Y - short description"`
- [ ] Unedited full-screen screenshots showing Windows taskbar, clock/date, username, machine name (or browser URL + account), and part code
- [ ] Handwritten logbook maintained daily (what you did, errors, fixes, hand calculations)
- [ ] Zero passwords, API keys, service-account JSON keys, or real PII committed to Git
- [ ] One unbroken screen recording per part with clock visible, explained in your own voice

---

## Environment Setup Checklist (Parts A–I)
- [ ] **Setup A:** Install Ubuntu 22.04 on Windows via WSL
- [ ] **Setup B:** Create personal lowercase user with sudo/admin rights
- [ ] **Setup C:** Install OpenJDK 11, SSH server, Python tools, Git, wget; configure passwordless SSH to localhost
- [ ] **Setup D:** Download & unpack Hadoop 3.4.1 to `~/hadoop`
- [ ] **Setup E:** Add Java, Hadoop, PySpark Python env vars to shell config and `hadoop-env.sh`
- [ ] **Setup F:** Configure HDFS (`fs.defaultFS` port 9000, replication 1, NameNode/DataNode dirs in home)
- [ ] **Setup G:** Format NameNode ONCE, start HDFS, verify NameNode/DataNode/SecondaryNameNode, open port 9870
- [ ] **Setup H:** Create Python venv `~/bda`, install exact `requirements.txt` versions, launch Jupyter
- [ ] **Setup I:** Verify Spark version is **3.5.7**, write 5 rows to HDFS and read them back

---

## Part 1: Setup, HDFS, EDA and PySpark
| Step | Requirement | Planned File / Artifact | Proof Required | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1.1 | Register topic (1-page signed proposal) | Proposal PDF + `documentation/dataset_verification.md` | Photo of signed & dated page | Manual Action |
| 1.2 | Study domain, hand-drawn ecosystem, Hadoop vs Spark | `documentation/architecture.md` + hand drawing | Dated hand drawing + sources | Pending |
| 1.3 | Setup parts A–C (Ubuntu, Java 11, SSH) | `README.md` setup commands | Username, Java version, SSH login | Manual Action |
| 1.4 | Setup parts D–G (Hadoop 3.4.1 HDFS) | `README.md` HDFS config reference | Config files, `jps`, port 9870 | Manual Action |
| 1.5 | HDFS commands (`mkdir, put, ls, cat, get, du, fsck`) | `notebooks/02_PySpark_HDFS.ipynb` | Listing with file dates | Stage 2 |
| 1.6 | Two Google Sheets (Option B: 2 dataset parts, ≤500 rows, comma-separated col) | `scripts/prepare_sheets_sample.py` + 2 Sheets | Both sheets, row counts, Google acct | Stage 2 |
| 1.7 | Setup H–I + Pandas 100-row sample (`random_state=7`), `head, shape, dtypes, info` | `notebooks/01_EDA_Pandas.ipynb` | Notebook output | Stage 2 |
| 1.8 | Missing, duplicates, both `describe()`, `value_counts()`, text loop, `nunique/unique`, top 3, crosstab | `notebooks/01_EDA_Pandas.ipynb` | 5 handwritten observations | Stage 2 |
| 1.9 | Yearly/monthly trends, rank averages, below-average periods | `notebooks/01_EDA_Pandas.ipynb` | 1 average checked by hand | Stage 2 |
| 1.10 | Spark DataFrames (tuples/dicts), Excel→CSV, read CSV w/ & w/o header/inferSchema | `notebooks/02_PySpark_HDFS.ipynb` | Spark UI port 4040 + App ID | Stage 2 |
| 1.11 | Explore (`show, take, tail, orderBy, printSchema, select, describe, count, distinct`), add/drop cols | `notebooks/02_PySpark_HDFS.ipynb` | Live threshold change | Stage 2 |
| 1.12 | Filter (`>, =, !=, like, not like, isin, between, null, AND/OR`) & group stats | `notebooks/02_PySpark_HDFS.ipynb` | Row count per filter | Stage 2 |
| 1.13 | Clean data (3 missing-value methods, cast, dedup, text, concat, math, 2 date methods) | `notebooks/03_Data_Cleaning.ipynb` | Clean a new row live | Stage 2 |
| Live 1 | Match Pandas vs PySpark cleaning & grouping results | `notebooks/03_Data_Cleaning.ipynb` | Matching totals or explanation | Stage 2 |

---

## Part 2: Analysis, SQL and Case Study
| Step | Requirement | Planned File / Artifact | Proof Required | Status |
| :--- | :--- | :--- | :--- | :--- |
| 2.1 | Split combined type, location, dummy email (`-` and `**` delimiters) | `notebooks/04_SQL_Analysis.ipynb` | Before/after rows | Stage 3 |
| 2.2 | Aggregations (totals by place, avg by category, counts, monthly, multi-agg) | `notebooks/04_SQL_Analysis.ipynb` | 1 total checked by hand | Stage 3 |
| 2.3 | Pivot tables (basic, limited, zero-filled, %, multi-agg) & 2 crosstabs | `notebooks/04_SQL_Analysis.ipynb` | New pivot live | Stage 3 |
| 2.4 | UDFs (initial, tagging, banding, normalization + null handling) | `notebooks/04_SQL_Analysis.ipynb` | New UDF live | Stage 3 |
| 2.5 | Spark SQL (`SELECT, WHERE, ORDER BY, CASE, subquery, HAVING`) | `sql/analysis_queries.sql` | Explain each result | Stage 3 |
| 2.6 | Window functions (`rank, dense_rank, row_number, lead, lag, 2 running totals`) | `sql/analysis_queries.sql` | 6 rows calculated by hand | Stage 3 |
| 2.7 | Joins (inner, left, right, full, left anti) + unmatched rows | `notebooks/04_SQL_Analysis.ipynb` | Hand-drawn join result | Stage 3 |
| 2.8 | Text case study: schema, summary, missing, dedup, clean text, avg rating | `notebooks/07_Sentiment_Analysis.ipynb` | 5 before/after rows | Stage 3 |
| 2.9 | Sentiment rule + Seaborn & Plotly (bar, pie, location map) | `notebooks/07_Sentiment_Analysis.ipynb` | Explain 1 chart | Stage 3 |
| 2.10 | Save CSV & Parquet in HDFS, compare sizes, debug `orders_udf` error | `notebooks/07_Sentiment_Analysis.ipynb` | Error msg, fix & HDFS sizes | Stage 3 |
| Live 2 | Replace UDF w/ built-ins, SQL pivot, compare `explain()` & runtimes | `notebooks/04_SQL_Analysis.ipynb` | Timing & plan comparison | Stage 3 |

---

## Part 3: BigQuery and ETL
| Step | Requirement | Planned File / Artifact | Proof Required | Status |
| :--- | :--- | :--- | :--- | :--- |
| 3.1 | Create GCP project `bda-yourname` (free sandbox) | `notebooks/11_BigQuery_ETL.ipynb` | Cloud console + Project ID | Manual + Stage 4 |
| 3.2 | Service account (`BigQueryAdmin`, JSON key never committed), `sales_dw` & `survey` (US) | `notebooks/11_BigQuery_ETL.ipynb` | Datasets without keys | Manual + Stage 4 |
| 3.3 | 500+ rows in Google Sheet → normalize to 3 tables + `load_data` timestamp + dedup | `notebooks/11_BigQuery_ETL.ipynb` | Sheet version history | Stage 4 |
| 3.4 | Load w/ `to_gbq`; read w/ `client.query`, `client.list_rows`, `read_gbq` | `notebooks/11_BigQuery_ETL.ipynb` | Real Job IDs | Stage 4 |
| 3.5 | Combine both sheets from step 1.6, standardize cols, concat | `notebooks/11_BigQuery_ETL.ipynb` | Row counts before/after | Stage 4 |
| 3.6 | Drop nickname/ID, fill missing, cast types, standardize spellings, dedup | `notebooks/11_BigQuery_ETL.ipynb` | List of changes | Stage 4 |
| 3.7 | Explode multiple answers; load via official client & `to_gbq` | `notebooks/11_BigQuery_ETL.ipynb` | Row counts before/after | Stage 4 |
| 3.8 | Public **taxi** dataset queries 1–4 (2018 assigned month) | `sql/bigquery_queries.sql` | Real Job IDs | Stage 4 |
| 3.9 | Public **taxi** dataset queries 5–7 (same month) | `sql/bigquery_queries.sql` | Interpretation | Stage 4 |
| 3.10 | Public **taxi** dataset queries 8–10 + 1 custom query | `sql/bigquery_queries.sql` | Live query edit | Stage 4 |
| Live 3 | Idempotent reload (running twice adds 0 duplicates, 1 update appears) | `notebooks/11_BigQuery_ETL.ipynb` | Rerun proof | Stage 4 |

---

## Part 4: Machine Learning
| Step | Requirement | Planned File / Artifact | Proof Required | Status |
| :--- | :--- | :--- | :--- | :--- |
| 4.1 | Regression prep: explore, missing/dedup, drop unused & leakage cols, outliers | `notebooks/08_Machine_Learning_Regression.ipynb` | Row counts per stage | Stage 5 |
| 4.2 | Pipeline: `StringIndexer → OneHotEncoder → VectorAssembler → StandardScaler → LinearRegression` (`seed=7`) | `notebooks/08_Machine_Learning_Regression.ipynb` | Hand-drawn pipeline | Stage 5 |
| 4.3 | RMSE, MAE, R² before & after 5-fold CV w/ Elastic Net | `notebooks/08_Machine_Learning_Regression.ipynb` | Best parameters | Stage 5 |
| 4.4 | Save pipeline & model to HDFS, reload, predict new session | `notebooks/08_Machine_Learning_Regression.ipynb` | HDFS dates + prediction | Stage 5 |
| 4.5 | Classification Logistic Regression (`Low/Medium/High` demand, station-hour train percentiles) | `notebooks/09_Machine_Learning_Classification.ipynb` | Explain each feature | Stage 5 |
| 4.6 | Evaluate LR: train & test Accuracy, F1, confusion matrix, precision/recall | `notebooks/09_Machine_Learning_Classification.ipynb` | Explain train/test gap | Stage 5 |
| 4.7 | Random Forest (100 trees, maxDepth 5), save, reload, plot feature importance | `notebooks/09_Machine_Learning_Classification.ipynb` | Model comparison | Stage 5 |
| 4.8 | **Two separate Gradio apps** w/ input validation, logging, traceback handling | `gradio_apps/energy_prediction.py`, `gradio_apps/demand_classification.py` | Valid & invalid input tests | Stage 5 |
| Live 4 | Leakage check, remove top 3 features, explain change & limits | `notebooks/09_Machine_Learning_Classification.ipynb` | Comparison table | Stage 5 |

---

## Part 5: Streaming Data
| Step | Requirement | Planned File / Artifact | Proof Required | Status |
| :--- | :--- | :--- | :--- | :--- |
| 5.1 | Sort by date, split into ≥20 CSV files, copy script to HDFS folder | `scripts/streaming_producer.py` | Files + dates in HDFS | Stage 6 |
| 5.2 | Explicit schema, `readStream`, console output | `scripts/streaming_processor.py` | New batch screenshot | Stage 6 |
| 5.3 | Event-time window + watermark, compare `update` vs `append` mode (UTC timezone!) | `notebooks/12_Streaming.ipynb` | Explain late records | Stage 6 |
| 5.4 | Parquet append output + checkpoint, stop/restart, verify 0 duplicates | `scripts/streaming_processor.py` | Counts before/after | Stage 6 |
| 5.5 | Join stream w/ `Station_Information` lookup & apply saved regression model | `scripts/streaming_processor.py` | Joined rows + predictions | Stage 6 |
| Live 5 | Change window/grouping, restart w/ new checkpoint folder | `notebooks/12_Streaming.ipynb` | Explanation | Stage 6 |

---

## Part 6: Data Quality and Privacy
| Step | Requirement | Planned File / Artifact | Proof Required | Status |
| :--- | :--- | :--- | :--- | :--- |
| 6.1 | ≥10 PySpark data-quality rules | `notebooks/10_Data_Quality.ipynb` | Violation count per rule | Stage 6 |
| 6.2 | Inject known errors (`seed=7`) & verify rules catch them | `notebooks/10_Data_Quality.ipynb` | Added vs found table | Stage 6 |
| 6.3 | Masking, salted SHA-256 (`sha2`), binning sensitive cols (salt hidden) | `notebooks/10_Data_Quality.ipynb` | Before/after rows | Stage 6 |
| 6.4 | Bias analysis of ML errors across location & category | `notebooks/10_Data_Quality.ipynb` | Group error table | Stage 6 |
| 6.5 | License/ethics note, HDFS `chmod` restriction tested as `guest` | `notebooks/10_Data_Quality.ipynb` | Refused access message | Stage 6 |
| Live 6 | Add new DQ rule live for instructor-described problem | `notebooks/10_Data_Quality.ipynb` | Violation count | Stage 6 |

---

## Part 7: Power BI and Real-Time Data
| Step | Requirement | Planned File / Artifact | Proof Required | Status |
| :--- | :--- | :--- | :--- | :--- |
| 7.1 | Install MySQL, load Excel, CSV, JSON, MySQL table; show Report/Data/Model views | `powerbi/dashboard_data/` + `sql/create_tables.sql` | All sources & 3 views | Stage 7 |
| 7.2 | Power Query profile, transforms, conditional/index cols, DAX measure/col/table | `powerbi/dax_measures.md` | Applied Steps | Stage 7 |
| 7.3 | Visual practice: card, bar, line, scatter, pie, heatmap, treemap, waterfall, funnel, gauge, map | `.pbix` file | Every visual type | Stage 7 |
| 7.4 | Core DAX measures (`Total Energy, Revenue, Expenses, Profit = Rev - Exp, Sessions, Avg Energy, Distinct Stations`) | `powerbi/dax_measures.md` | 1 value checked by hand | Stage 7 |
| 7.5 | Full interactive dashboard (6 pages, Top/Bottom 5, forecast, slicers, nav/clear buttons, 2 tables) | `.pbix` file | Filtered & unfiltered shots | Stage 7 |
| 7.6 | Live Google Sheet → non-personal tab → Publish CSV → Get Data > Web → refresh | Sheet + `.pbix` | Before/after refresh | Stage 7 |
| 7.7 | YouTube API Python script (channel, 20 videos, stats, comments, TextBlob, dated CSV snapshots) | `scripts/youtube_data_collection.py` | Dated CSV snapshots | Stage 7 |
| 7.8 | Sentiment & subjectivity dashboard, word cloud, 20 manual labels vs TextBlob | `.pbix` + comparison CSV | Manual comparison table | Stage 7 |
| Live 7 | Trace 1 record end-to-end: Google Sheets → BigQuery → Power BI | Live demo | End-to-end check | Stage 7 |

---

## Part 8: Report, Presentation and Defence
| Step | Requirement | Planned File / Artifact | Proof Required | Status |
| :--- | :--- | :--- | :--- | :--- |
| 8.1 | Full project report (using REAL executed results only) | `documentation/project_report.md` | Contents page + full PDF | Stage 8 |
| 8.2 | Hand-drawn architecture diagram | `documentation/architecture.md` + dated photo | Explain any arrow | Stage 8 |
| 8.3 | One-page academic poster | Poster layout doc | Printed poster | Stage 8 |
| 8.4 | Presentation slides & live demonstration | Slides outline | Demo + Q&A | Stage 8 |
| 8.5 | Final submission + unseen viva changes | `documentation/viva_questions.md` | Git history + submission | Stage 8 |
| Live 8 | Reproduce a number from your report live and explain it | Full project | Live proof | Stage 8 |
