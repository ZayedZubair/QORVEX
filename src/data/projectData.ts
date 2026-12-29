export interface SchemaField {
  name: string;
  arcgisType: string;
  uniqueCount: string;
  nullCount: string;
  role: string;
  note: string;
}

export interface DatasetRequirement {
  requirement: string;
  status: 'Pass' | 'Partial Gap' | 'Simulation Needed' | 'Derived';
  detail: string;
}

export interface ChecklistItem {
  id: string;
  part: string;
  step: string;
  title: string;
  plannedFile: string;
  proof: string;
  screenshot: string;
  stageStatus: 'Stage 1 Ready' | 'Stage 2 Ready' | 'Stage 3 Ready' | 'Stage 4 Ready' | 'Stage 5 Ready' | 'Stage 6 Ready' | 'Stage 7 Ready' | 'Stage 8 Ready' | 'Manual Action' | 'Stage 2' | 'Stage 3' | 'Stage 4' | 'Stage 5' | 'Stage 6' | 'Stage 7' | 'Stage 8';
}

export interface SimulationField {
  field: string;
  flagField: string;
  missingReason: string;
  method: string;
  assumedRange: string;
  seed: string;
  approvalStatus: 'Pending Approval' | 'Approved Conditional' | 'Real / Derived';
}

export const PROJECT_META = {
  title: 'QORVEX — EV Charging Demand & Profit Prediction',
  tagline: 'Intelligence in Every Charge.',
  student: 'Mian Muhammad Zayed',
  program: 'BS Data Science (2023–2027)',
  institution: 'Institute of Management Sciences (IMSciences), Peshawar',
  instructor: 'Faiza Bibi',
  course: 'Big Data Analytics',
  deadline: '31 December 2026',
  proposalDate: '12 December 2026',
  datasetSource: 'City of Boulder Open Data (Electric Vehicle Charging Station Data)',
  datasetLicense: 'CC0 (Creative Commons Zero / Public Domain)',
  paperTitle: 'Duplicate records and target leakage inflate machine learning accuracy in electric vehicle charging energy prediction',
  paperMeta: 'Scientific Reports (Nature Portfolio), 29 Nov 2026 · DOI: 10.1038/s41598-026-79166-x',
  paperAuthors: 'Ashwani Sah, Anamika Yadav, Biswaranjan Acharya, Aliazar Deneke Deferisha & Aleena Swetapadma',
  endpointUrl: 'https://services.arcgis.com/ePKBjXrBZ2vEEgWd/arcgis/rest/services/Electric_Vehicle_Charging_Station_Data/FeatureServer/0',
  portalUrl: 'https://open-data.bouldercolorado.gov/',
  dataDictUrl: 'https://webappsprod.bouldercolorado.gov/opendata/ev_datadictionary.csv',
};

export const VERIFIED_KPIS = [
  { label: 'Total verified records', value: '148,136', sub: 'Exact match to proposal' },
  { label: 'Unique charging stations', value: '50', sub: '27 addresses · 5 ZIP codes' },
  { label: 'Verified date span', value: '2018–2023', sub: 'Jan 1, 2018 – Nov 30, 2023' },
  { label: 'Zero-energy sessions', value: '16,113', sub: '10.9% of total rows' },
];

export const YEAR_DISTRIBUTION = [
  { label: '2018', sub: 'US format', count: 13710, isIso: false },
  { label: '2019', sub: 'US format', count: 21620, isIso: false },
  { label: '2020', sub: 'US format', count: 10200, isIso: false },
  { label: '2021', sub: 'US format', count: 21850, isIso: false },
  { label: '2022', sub: 'US format', count: 37654, isIso: false },
  { label: '2023 (US)', sub: 'M/D/YYYY', count: 35286, isIso: false },
  { label: '2023 (ISO)', sub: 'YYYY-MM-DD', count: 7816, isIso: true },
];

export const SCHEMA_FIELDS: SchemaField[] = [
  { name: 'Station_Name', arcgisType: 'String', uniqueCount: '50', nullCount: '0', role: 'Location / Join Key', note: '4 operator prefixes before "/"' },
  { name: 'Address', arcgisType: 'String', uniqueCount: '27', nullCount: '0', role: 'Location', note: 'Multiple stations share addresses' },
  { name: 'City', arcgisType: 'String', uniqueCount: '1', nullCount: '0', role: 'Geography', note: 'Only "Boulder"' },
  { name: 'State_Province', arcgisType: 'String', uniqueCount: '1', nullCount: '0', role: 'Geography', note: 'Only "Colorado"' },
  { name: 'Zip_Postal_Code', arcgisType: 'String', uniqueCount: '5', nullCount: '0', role: 'Category / Geo', note: '80301, 80302, 80303, 80304, 80305' },
  { name: 'Start_Date___Time', arcgisType: 'String', uniqueCount: '—', nullCount: '0', role: 'Timestamp', note: 'Mixed: 140,320 US + 7,816 ISO' },
  { name: 'Start_Time_Zone', arcgisType: 'String', uniqueCount: '2', nullCount: '0', role: 'Category', note: 'MDT or MST' },
  { name: 'End_Date___Time', arcgisType: 'String', uniqueCount: '—', nullCount: '4', role: 'Timestamp', note: '4 missing values verified live' },
  { name: 'End_Time_Zone', arcgisType: 'String', uniqueCount: '2+', nullCount: '—', role: 'Metadata', note: 'Pair with Start_Time_Zone for UTC' },
  { name: 'Total_Duration__hh_mm_ss_', arcgisType: 'String', uniqueCount: '—', nullCount: '0', role: 'Duration', note: 'Cast to seconds/minutes in cleaning' },
  { name: 'Charging_Time__hh_mm_ss_', arcgisType: 'String', uniqueCount: '—', nullCount: '0', role: 'Leakage Risk', note: 'Warned by 2026 Nature paper' },
  { name: 'Energy__kWh_', arcgisType: 'String', uniqueCount: '—', nullCount: '0', role: 'Numeric Target', note: 'Cast to float; 16,113 zero rows' },
  { name: 'GHG_Savings__kg_', arcgisType: 'String', uniqueCount: '—', nullCount: '0', role: 'Leakage Risk', note: 'Directly proportional to kWh' },
  { name: 'Gasoline_Savings__gallons_', arcgisType: 'String', uniqueCount: '—', nullCount: '0', role: 'Leakage Risk', note: 'Directly proportional to kWh' },
  { name: 'Port_Type', arcgisType: 'String', uniqueCount: '1', nullCount: '0', role: 'Gap Flagged', note: '100% "Level 2" — no DC Fast' },
  { name: 'ObjectID', arcgisType: 'String', uniqueCount: 'Non-unique', nullCount: '0', role: 'Legacy ID', note: 'Resets! Row 148,136 has ID 77941' },
  { name: 'ObjectId2', arcgisType: 'OID', uniqueCount: '148,136', nullCount: '0', role: 'ArcGIS PK', note: 'True unique row ID (1–148,136)' },
];

export const REAL_SAMPLE_ROWS = [
  {
    ObjectId2: 1,
    ObjectID: '0',
    Station_Name: 'BOULDER / JUNCTION ST1',
    Address: '2280 Junction Pl',
    Zip_Postal_Code: '80301',
    Start_Date___Time: '1/1/2018 17:49',
    End_Date___Time: '1/1/2018 19:52',
    Total_Duration__hh_mm_ss_: '2:03:02',
    Charging_Time__hh_mm_ss_: '2:02:44',
    Energy__kWh_: '6.504',
    Port_Type: 'Level 2',
  },
  {
    ObjectId2: 2,
    ObjectID: '1',
    Station_Name: 'BOULDER / JUNCTION ST1',
    Address: '2280 Junction Pl',
    Zip_Postal_Code: '80301',
    Start_Date___Time: '1/2/2018 8:52',
    End_Date___Time: '1/2/2018 9:16',
    Total_Duration__hh_mm_ss_: '0:24:34',
    Charging_Time__hh_mm_ss_: '0:24:19',
    Energy__kWh_: '2.481',
    Port_Type: 'Level 2',
  },
  {
    ObjectId2: 148136,
    ObjectID: '77941',
    Station_Name: 'BOULDER / FACILITIES ST1',
    Address: '1745 14th street',
    Zip_Postal_Code: '80302',
    Start_Date___Time: '11/30/2023 23:27',
    End_Date___Time: '12/1/2023 9:02',
    Total_Duration__hh_mm_ss_: '9:35:17',
    Charging_Time__hh_mm_ss_: '3:50:19',
    Energy__kWh_: '17.755',
    Port_Type: 'Level 2',
  },
];

export const ALL_STATIONS: string[] = [
  'BOULDER / AIRPORT ST1', 'BOULDER / ALPINE ST1', 'BOULDER / ANNEX ST1', 'BOULDER / ATRIUM ST1',
  'BOULDER / BASELINE ST1', 'BOULDER / BOULDER PARK S1', 'BOULDER / BOULDER PARK S2',
  'BOULDER / CARPENTER PARK1', 'BOULDER / CARPENTER PARK2', 'BOULDER / EAST REC',
  'BOULDER / FACILITIES ST1', 'BOULDER / FLT MNT E1', 'BOULDER / FLT MNT E2', 'BOULDER / FLT MNT E3',
  'BOULDER / FLT MNT E4', 'BOULDER / FLT MNT E5', 'BOULDER / FLT MNT E6', 'BOULDER / FLT MNT E7',
  'BOULDER / FLT MNT E8', 'BOULDER / JUNCTION ST1', 'BOULDER / MSC E1', 'BOULDER / MSC E2',
  'BOULDER / N BOULDER REC 1', 'BOULDER / OSMP FLEET 1', 'BOULDER / OSMP FLEET 2',
  'BOULDER / REC CENTER ST1', 'BOULDER / REC CENTER ST2', 'BOULDER / RESERVOIR ST1',
  'BOULDER / RESERVOIR ST2', 'BOULDER / VALMONT ST1', 'BOULDER / VALMONT ST2',
  'BOULDERJUNCTION / JUNCTION ST1',
  'COMM VITALITY / 1000WALNUT1', 'COMM VITALITY / 1000WALNUT2', 'COMM VITALITY / 1100WALNUT1',
  'COMM VITALITY / 1104 SPRUCE1', 'COMM VITALITY / 1400 WALNUT1', 'COMM VITALITY / 1500PEARL1',
  'COMM VITALITY / 1500PEARL2', 'COMM VITALITY / 2200 BROADWAY1', 'COMM VITALITY / 5050 PEARL 1',
  'COMM VITALITY / BOULDER JCTN',
  'MUNICIPAL SC / 1000WALNUT1', 'MUNICIPAL SC / 1000WALNUT2', 'MUNICIPAL SC / 1100WALNUT1',
  'MUNICIPAL SC / 1104 SPRUCE1', 'MUNICIPAL SC / 1400 WALNUT1', 'MUNICIPAL SC / 1500PEARL1',
  'MUNICIPAL SC / 1500PEARL2', 'MUNICIPAL SC / 2200 BROADWAY1',
];

export const DATASET_REQUIREMENTS: DatasetRequirement[] = [
  { requirement: 'At least 10,000 rows', status: 'Pass', detail: '148,136 verified real records (14.8× minimum).' },
  { requirement: 'Dates covering at least 3 years', status: 'Pass', detail: 'Jan 2018 – Nov 2023 (~5.9 years).' },
  { requirement: 'Location column with ≥ 5 distinct values', status: 'Pass', detail: '50 Station_Name values, 27 addresses, 5 ZIP codes.' },
  { requirement: 'Product/item type + 2 category columns', status: 'Partial Gap', detail: 'Port_Type only has 1 value ("Level 2"). Real alternatives exist: Station_Operator (4 prefixes), Zip_Postal_Code (5 values), Start_Time_Zone (2 values), plus derived Time_of_Day / Day_Type / Season.' },
  { requirement: 'Quantity, unit price, unit cost', status: 'Simulation Needed', detail: 'Energy__kWh_ is the real quantity. Electricity_Tariff_PKR_per_kWh and Operating_Cost_PKR_per_kWh are missing from the raw dataset and need instructor approval before simulation.' },
  { requirement: 'Text review / comment field', status: 'Simulation Needed', detail: 'No customer reviews exist in Boulder Open Data. Requires approved synthetic comments (clearly flagged) plus real YouTube comments in Steps 7.7–7.8.' },
  { requirement: 'Numerical prediction target', status: 'Pass', detail: 'Energy__kWh_ after casting string to float and documenting 16,113 zero-kWh rows.' },
  { requirement: 'Classification target', status: 'Derived', detail: 'Charging_Demand_Category (Low / Medium / High) at station-hour level using training-set 33rd & 67th percentiles.' },
  { requirement: 'Keys linking to ≥ 1 second table', status: 'Pass', detail: 'Station_Name connects cleanly to a normalized Station_Information table (50 unique stations). Do NOT rely on ObjectID (resets).' },
  { requirement: 'Geographic coordinates for maps', status: 'Simulation Needed', detail: 'Latitude/Longitude are absent in the FeatureServer. Confirm whether to geocode the 27 real addresses or label coordinates separately.' },
];

export const SIMULATION_FIELDS: SimulationField[] = [
  {
    field: 'Electricity_Tariff_PKR_per_kWh',
    flagField: 'Is_Tariff_Simulated',
    missingReason: 'Boulder Open Data records energy delivered, not PKR selling prices.',
    method: 'Documented PKR tariff schedule by time-of-day (e.g., off-peak vs peak assumption) or constant PKR 60/kWh baseline.',
    assumedRange: 'PKR 45 – 75 / kWh (proposed)',
    seed: '42 (deterministic)',
    approvalStatus: 'Pending Approval',
  },
  {
    field: 'Operating_Cost_PKR_per_kWh',
    flagField: 'Is_Operating_Cost_Simulated',
    missingReason: 'Utility procurement and maintenance cost per kWh are private operational figures.',
    method: 'Documented assumption strictly below tariff (e.g., baseline PKR 35/kWh + reproducible variation).',
    assumedRange: 'PKR 28 – 45 / kWh (proposed)',
    seed: '42 (deterministic)',
    approvalStatus: 'Pending Approval',
  },
  {
    field: 'Customer_Comment & Rating',
    flagField: 'Is_Comment_Simulated',
    missingReason: 'No driver feedback or star ratings exist in municipal meter logs.',
    method: 'Predefined EV charging experience templates mapped to session features (never presented as genuine reviews).',
    assumedRange: '3 sentiment buckets / 1–5 synthetic rating',
    seed: '42 (deterministic)',
    approvalStatus: 'Pending Approval',
  },
  {
    field: 'Latitude / Longitude',
    flagField: 'Is_Coord_Simulated',
    missingReason: 'FeatureServer layer exposes street addresses & ZIP codes without point geometry.',
    method: 'Prefer geocoding the 27 real Boulder street addresses; otherwise label any approximate centroid coordinates.',
    assumedRange: 'Boulder, CO (~40.01°N, -105.27°W)',
    seed: 'N/A (geocoded)',
    approvalStatus: 'Pending Approval',
  },
  {
    field: 'Revenue_PKR, Electricity_Cost_PKR, Profit_PKR',
    flagField: 'Data_Source_Type = Calculated',
    missingReason: 'Derived directly from real Energy__kWh_ and approved tariff/cost assumptions.',
    method: 'Exact formulas: kWh × Tariff, kWh × Cost, Revenue − Cost (contribution profit).',
    assumedRange: 'Computed per session',
    seed: 'N/A (exact math)',
    approvalStatus: 'Approved Conditional',
  },
  {
    field: 'Station_Operator',
    flagField: 'Data_Source_Type = Calculated',
    missingReason: 'Extracted cleanly from real Station_Name prefix before "/".',
    method: 'BOULDER, COMM VITALITY, MUNICIPAL SC, BOULDERJUNCTION.',
    assumedRange: '4 real prefixes',
    seed: 'N/A (exact split)',
    approvalStatus: 'Real / Derived',
  },
];

export const CHECKLIST_ITEMS: ChecklistItem[] = [
  // Setup
  { id: 'setup-a', part: 'Setup', step: 'A–C', title: 'WSL Ubuntu 22.04, personal user, OpenJDK 11 & SSH', plannedFile: 'README.md', proof: 'Username, Java 11 version & localhost SSH login', screenshot: 'Full screen prompt, username, clock & date', stageStatus: 'Manual Action' },
  { id: 'setup-d', part: 'Setup', step: 'D–G', title: 'Hadoop 3.4.1 single-node HDFS configuration (port 9000 / 9870)', plannedFile: 'README.md', proof: 'core-site/hdfs-site, jps output & NameNode UI', screenshot: 'Both config files, process list & start time', stageStatus: 'Manual Action' },
  { id: 'setup-h', part: 'Setup', step: 'H–I', title: 'Python venv ~/bda with exact pinned versions + Spark 3.5.7 test', plannedFile: 'requirements.txt', proof: 'Spark 3.5.7 print + 5 rows written/read on HDFS', screenshot: 'Terminal + notebook output with clock', stageStatus: 'Stage 1 Ready' },
  // Part 1
  { id: 'p1-1', part: 'Part 1', step: '1.1', title: 'Register topic (1-page approved & signed proposal)', plannedFile: 'documentation/dataset_verification.md', proof: 'Signed and dated proposal page', screenshot: 'Photo showing signature, date & dataset link', stageStatus: 'Manual Action' },
  { id: 'p1-2', part: 'Part 1', step: '1.2', title: 'Study domain, hand-drawn Big Data ecosystem, Hadoop vs Spark', plannedFile: 'documentation/architecture.md', proof: 'Dated hand drawing + source list', screenshot: 'Photo of dated drawing & references', stageStatus: 'Stage 2 Ready' },
  { id: 'p1-3', part: 'Part 1', step: '1.3–1.4', title: 'Prepare Ubuntu/Java/SSH & install HDFS 3.4.1', plannedFile: 'documentation/wsl_hadoop_setup.md', proof: 'Working HDFS Web UI on port 9870', screenshot: 'Config files, NameNode start time, clock', stageStatus: 'Stage 2 Ready' },
  { id: 'p1-5', part: 'Part 1', step: '1.5', title: 'HDFS commands (mkdir, put, ls, cat, get, du, fsck)', plannedFile: 'documentation/wsl_hadoop_setup.md', proof: 'HDFS file listing with dates', screenshot: 'Each HDFS command + output together', stageStatus: 'Stage 2 Ready' },
  { id: 'p1-6', part: 'Part 1', step: '1.6', title: 'Two Google Sheets (Option B: 2 dataset parts, ≤500 rows, comma col)', plannedFile: 'scripts/prepare_sheets_sample.py', proof: 'Both Sheets & row counts', screenshot: 'Browser bar + Google account + row counts', stageStatus: 'Stage 2 Ready' },
  { id: 'p1-7', part: 'Part 1', step: '1.7', title: 'Pandas EDA sample (100 rows, random_state=7), head/shape/dtypes/info', plannedFile: 'notebooks/01_EDA_Pandas.ipynb', proof: 'Executable notebook', screenshot: 'Code & outputs + part code comment', stageStatus: 'Stage 2 Ready' },
  { id: 'p1-8', part: 'Part 1', step: '1.8', title: 'Missing, duplicates, both describe(), value_counts, text loop, crosstab', plannedFile: 'notebooks/01_EDA_Pandas.ipynb', proof: '5 handwritten observations', screenshot: 'Outputs + dated photo of notes', stageStatus: 'Stage 2 Ready' },
  { id: 'p1-9', part: 'Part 1', step: '1.9', title: 'Yearly/monthly trends, rank averages & below-average periods', plannedFile: 'notebooks/01_EDA_Pandas.ipynb', proof: '1 average checked by hand', screenshot: 'Ranked trends + below-average rows', stageStatus: 'Stage 2 Ready' },
  { id: 'p1-10', part: 'Part 1', step: '1.10', title: 'Spark DataFrames (tuples/dicts), Excel→CSV, HDFS CSV read comparisons', plannedFile: 'notebooks/02_PySpark_HDFS.ipynb', proof: 'Spark Web UI (port 4040)', screenshot: 'DataFrames, schema comparison & App ID', stageStatus: 'Stage 2 Ready' },
  { id: 'p1-11', part: 'Part 1', step: '1.11', title: 'Explore columns, add constant/calculated/conditional columns, drop one', plannedFile: 'notebooks/02_PySpark_HDFS.ipynb', proof: 'Live threshold change', screenshot: 'Exploration + new/dropped columns', stageStatus: 'Stage 2 Ready' },
  { id: 'p1-12', part: 'Part 1', step: '1.12', title: 'Filters (>, =, !=, like, isin, between, null, AND/OR) & grouping', plannedFile: 'notebooks/02_PySpark_HDFS.ipynb', proof: 'Row count for every filter', screenshot: 'Filter counts + grouped results', stageStatus: 'Stage 2 Ready' },
  { id: 'p1-13', part: 'Part 1', step: '1.13', title: 'Cleaning (3 missing strategies, cast, dedup, text, math, 2 date methods)', plannedFile: 'notebooks/03_Data_Cleaning.ipynb', proof: 'Clean a new row live', screenshot: 'Before & after each cleaning method', stageStatus: 'Stage 2 Ready' },
  { id: 'p1-live', part: 'Part 1', step: 'Live 1', title: 'Match Pandas vs PySpark cleaning and grouping results', plannedFile: 'notebooks/03_Data_Cleaning.ipynb', proof: 'Exact agreement or explained diff', screenshot: 'Both outputs side by side', stageStatus: 'Stage 2 Ready' },
  // Part 2
  { id: 'p2-1', part: 'Part 2', step: '2.1', title: 'Split columns (- and ** delimiters) incl. combined type, location, dummy email', plannedFile: 'notebooks/04_SQL_Analysis.ipynb', proof: 'Before & after rows', screenshot: 'Columns before & after split', stageStatus: 'Stage 3 Ready' },
  { id: 'p2-2', part: 'Part 2', step: '2.2', title: 'Aggregations (totals by place, averages, counts, monthly, multi-agg)', plannedFile: 'notebooks/04_SQL_Analysis.ipynb', proof: '1 total checked by hand', screenshot: 'Each aggregation result', stageStatus: 'Stage 3 Ready' },
  { id: 'p2-3', part: 'Part 2', step: '2.3', title: 'Pivot tables (basic, limited, zero-filled, %, multi-agg) & 2 crosstabs', plannedFile: 'notebooks/04_SQL_Analysis.ipynb', proof: 'Create new pivot live', screenshot: 'Every pivot & crosstab', stageStatus: 'Stage 3 Ready' },
  { id: 'p2-4', part: 'Part 2', step: '2.4', title: 'UDFs (initial, tagging, banding, normalization + empty/null handling)', plannedFile: 'notebooks/04_SQL_Analysis.ipynb', proof: 'Write new UDF live', screenshot: 'Each UDF & its output', stageStatus: 'Stage 3 Ready' },
  { id: 'p2-5', part: 'Part 2', step: '2.5', title: 'Spark SQL: SELECT, WHERE, ORDER BY, CASE, subquery, HAVING', plannedFile: 'sql/analysis_queries.sql', proof: 'Explain each query result', screenshot: 'Each SQL query & result', stageStatus: 'Stage 3 Ready' },
  { id: 'p2-6', part: 'Part 2', step: '2.6', title: 'Window functions: rank, dense_rank, row_number, lead, lag, 2 running totals', plannedFile: 'sql/analysis_queries.sql', proof: '6 rows calculated by hand', screenshot: 'Each window result', stageStatus: 'Stage 3 Ready' },
  { id: 'p2-7', part: 'Part 2', step: '2.7', title: 'Joins: inner, left, right, full, left anti + unmatched rows', plannedFile: 'notebooks/04_SQL_Analysis.ipynb', proof: 'Hand-drawn join diagram', screenshot: 'Each join & unmatched count', stageStatus: 'Stage 3 Ready' },
  { id: 'p2-8', part: 'Part 2', step: '2.8', title: 'Text case study: schema, summary, missing, dedup, clean text, avg rating', plannedFile: 'notebooks/07_Sentiment_Analysis.ipynb', proof: '5 before/after rows', screenshot: 'Schema, summary & cleaned text', stageStatus: 'Stage 3 Ready' },
  { id: 'p2-9', part: 'Part 2', step: '2.9', title: 'Sentiment rule + Seaborn & Plotly (bar, pie, location map)', plannedFile: 'notebooks/07_Sentiment_Analysis.ipynb', proof: 'Explain a chart live', screenshot: 'Every generated chart', stageStatus: 'Stage 3 Ready' },
  { id: 'p2-10', part: 'Part 2', step: '2.10', title: 'Save CSV & Parquet to HDFS, compare sizes, fix orders_udf bug', plannedFile: 'notebooks/07_Sentiment_Analysis.ipynb', proof: 'HDFS listing & error message', screenshot: 'Sizes + error & fix', stageStatus: 'Stage 3 Ready' },
  { id: 'p2-live', part: 'Part 2', step: 'Live 2', title: 'Optimize query: replace UDF w/ built-ins, SQL pivot, compare explain() & time', plannedFile: 'notebooks/04_SQL_Analysis.ipynb', proof: 'Plan & runtime comparison', screenshot: 'Before/after plans & timings', stageStatus: 'Stage 3 Ready' },
  // Part 3
  { id: 'p3-1', part: 'Part 3', step: '3.1–3.2', title: 'GCP sandbox project bda-yourname, service account (no committed key), sales_dw & survey', plannedFile: 'notebooks/11_BigQuery_ETL.ipynb', proof: 'Console + datasets (no JSON key)', screenshot: 'Project ID & Google account', stageStatus: 'Stage 4 Ready' },
  { id: 'p3-3', part: 'Part 3', step: '3.3–3.4', title: '500+ row Sheet → 3 normalized tables + load_data + to_gbq / query / list_rows / read_gbq', plannedFile: 'notebooks/11_BigQuery_ETL.ipynb', proof: 'Sheet version history + real Job IDs', screenshot: 'Loads, 3 reads & Job IDs', stageStatus: 'Stage 4 Ready' },
  { id: 'p3-5', part: 'Part 3', step: '3.5–3.7', title: 'Combine Step 1.6 sheets, clean, standardize, explode multi-answers, load twice', plannedFile: 'notebooks/11_BigQuery_ETL.ipynb', proof: 'Row counts before/after', screenshot: 'Both loaded tables', stageStatus: 'Stage 4 Ready' },
  { id: 'p3-8', part: 'Part 3', step: '3.8–3.10', title: 'Public BigQuery taxi dataset queries 1–10 (2018 assigned month) + 1 custom query', plannedFile: 'sql/bigquery_queries.sql', proof: 'Real BigQuery Job IDs', screenshot: 'Results + interpretation', stageStatus: 'Stage 4 Ready' },
  { id: 'p3-live', part: 'Part 3', step: 'Live 3', title: 'Idempotent reload (running twice adds 0 duplicates, 1 update reflected)', plannedFile: 'notebooks/11_BigQuery_ETL.ipynb', proof: 'Rerun proof', screenshot: 'Counts before & after rerun', stageStatus: 'Stage 4 Ready' },
  // Part 4
  { id: 'p4-1', part: 'Part 4', step: '4.1–4.4', title: 'Regression pipeline (seed=7), 5-fold CV Elastic Net, RMSE/MAE/R², save/reload HDFS', plannedFile: 'notebooks/08_Machine_Learning_Regression.ipynb', proof: 'Hand-drawn pipeline + best params', screenshot: 'Metrics before/after + HDFS model', stageStatus: 'Stage 5 Ready' },
  { id: 'p4-5', part: 'Part 4', step: '4.5–4.7', title: 'Classification: Logistic Regression & Random Forest (100 trees, depth 5) + feature importance', plannedFile: 'notebooks/09_Machine_Learning_Classification.ipynb', proof: 'Train/test Accuracy, F1 & comparison', screenshot: 'Metrics, predictions & chart', stageStatus: 'Stage 5 Ready' },
  { id: 'p4-8', part: 'Part 4', step: '4.8', title: 'Two separate Gradio apps w/ validation, logging & traceback handling', plannedFile: 'gradio_apps/', proof: 'Classmate tests valid & invalid input', screenshot: 'Both apps running locally', stageStatus: 'Stage 5 Ready' },
  { id: 'p4-live', part: 'Part 4', step: 'Live 4', title: 'Check data leakage, drop top 3 features, explain impact & model limits', plannedFile: 'notebooks/09_Machine_Learning_Classification.ipynb', proof: 'Comparison & explanation', screenshot: 'Before/after metrics', stageStatus: 'Stage 5 Ready' },
  // Part 5
  { id: 'p5-1', part: 'Part 5', step: '5.1–5.2', title: 'Sort by date, ≥20 CSV batches, copy script to HDFS, explicit schema readStream', plannedFile: 'scripts/streaming_producer.py', proof: 'HDFS batch listing + console batch', screenshot: 'Dates + schema + new batch', stageStatus: 'Stage 6 Ready' },
  { id: 'p5-3', part: 'Part 5', step: '5.3–5.5', title: 'UTC event-time window + watermark, update vs append, checkpoint restart, lookup join + ML', plannedFile: 'scripts/streaming_processor.py', proof: 'Counts before/after restart + preds', screenshot: 'Parquet output & joined predictions', stageStatus: 'Stage 6 Ready' },
  { id: 'p5-live', part: 'Part 5', step: 'Live 5', title: 'Modify window/grouping & restart with a fresh checkpoint folder', plannedFile: 'notebooks/12_Streaming.ipynb', proof: 'Explain checkpoint behavior', screenshot: 'Updated stream output', stageStatus: 'Stage 6 Ready' },
  // Part 6
  { id: 'p6-1', part: 'Part 6', step: '6.1–6.2', title: '≥10 PySpark DQ rules + seed=7 injected-error verification table', plannedFile: 'notebooks/10_Data_Quality.ipynb', proof: 'Violation counts (added vs found)', screenshot: 'Each rule & violation count', stageStatus: 'Stage 6 Ready' },
  { id: 'p6-3', part: 'Part 6', step: '6.3–6.5', title: 'Masking, salted SHA-256 (salt hidden), bias check, license/ethics & HDFS chmod guest test', plannedFile: 'notebooks/10_Data_Quality.ipynb', proof: 'Refused access message as guest', screenshot: 'Before/after protection & chmod error', stageStatus: 'Stage 6 Ready' },
  { id: 'p6-live', part: 'Part 6', step: 'Live 6', title: 'Add a new data-quality rule live for instructor-specified issue', plannedFile: 'notebooks/10_Data_Quality.ipynb', proof: 'New rule violation count', screenshot: 'Rule code + output', stageStatus: 'Stage 6 Ready' },
  // Part 7
  { id: 'p7-1', part: 'Part 7', step: '7.1–7.5', title: 'MySQL + Excel/CSV/JSON, Power Query, DAX measures, 6-page interactive Power BI dashboard', plannedFile: 'powerbi/dashboard_blueprint.md', proof: '1 value checked by hand + slicers', screenshot: 'All views & filtered/unfiltered pages', stageStatus: 'Stage 7 Ready' },
  { id: 'p7-6', part: 'Part 7', step: '7.6', title: 'Live Google Sheet → non-personal tab CSV → Power BI Get Data > Web refresh', plannedFile: 'powerbi/dax_measures.md', proof: 'Live row add & refresh', screenshot: 'Before/after refresh + Sheet row', stageStatus: 'Stage 7 Ready' },
  { id: 'p7-7', part: 'Part 7', step: '7.7–7.8', title: 'YouTube API script (channel, 20 videos, comments, TextBlob) + dated CSVs + 20 manual labels', plannedFile: 'scripts/youtube_data_collection.py', proof: 'Dated CSV snapshots + comparison', screenshot: 'Sentiment dashboard & word cloud', stageStatus: 'Stage 7 Ready' },
  { id: 'p7-live', part: 'Part 7', step: 'Live 7', title: 'Trace 1 new record end-to-end: Google Sheets → BigQuery → Power BI', plannedFile: 'powerbi/dashboard_blueprint.md', proof: 'End-to-end live trace', screenshot: 'Each tool reflecting the change', stageStatus: 'Stage 7 Ready' },
  // Part 8
  { id: 'p8-1', part: 'Part 8', step: '8.1–8.5', title: 'Final report (real results only), hand-drawn architecture, poster, slides, viva & recordings', plannedFile: 'documentation/project_report.md', proof: 'Complete Git history + defence', screenshot: 'Contents page, poster, slides, Git log', stageStatus: 'Stage 8 Ready' },
  { id: 'p8-live', part: 'Part 8', step: 'Live 8', title: 'Reproduce a number from your final report live and explain it', plannedFile: 'documentation/viva_questions.md', proof: 'Live reproduction', screenshot: 'Matching live output', stageStatus: 'Stage 8 Ready' },
];
