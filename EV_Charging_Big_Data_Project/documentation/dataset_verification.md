# Stage 1 Dataset Verification & Gap Analysis

**Verification Date:** 25 December 2026  
**Project:** Smart EV Charging Demand & Profit Prediction System  
**Student:** Mian Muhammad Zayed (BS Data Science 2023–2027, IMSciences Peshawar)  

---

## 1. Source Verification

| Item | Verified Value |
| :--- | :--- |
| **Dataset Name** | Electric Vehicle Charging Station Data (City of Boulder, Colorado) |
| **Official Portal** | `https://open-data.bouldercolorado.gov/` |
| **Official API Endpoint** | `https://services.arcgis.com/ePKBjXrBZ2vEEgWd/arcgis/rest/services/Electric_Vehicle_Charging_Station_Data/FeatureServer/0` |
| **Data Dictionary URL** | `https://webappsprod.bouldercolorado.gov/opendata/ev_datadictionary.csv` |
| **License** | **CC0 (Creative Commons Zero / Public Domain)** — free for academic and commercial use without attribution restrictions (we still cite both City of Boulder Open Data and the research paper). |
| **Proposal Research Link** | `https://www.nature.com/articles/s41598-026-79166-x` |
| **Verified Paper Title** | *Duplicate records and target leakage inflate machine learning accuracy in electric vehicle charging energy prediction* |
| **Journal & Publication Date** | *Scientific Reports* (Nature Portfolio), published 29 November 2026 |
| **Authors** | Ashwani Sah, Anamika Yadav, Biswaranjan Acharya, Aliazar Deneke Deferisha, and Aleena Swetapadma |

> **Research Warning Relevant to Part 4 (ML):** The exact paper cited in your proposal warns about **duplicate records** and **target leakage** (for example, using `Charging_Time__hh_mm_ss_`, `GHG_Savings__kg_`, or `Gasoline_Savings__gallons_` to predict `Energy__kWh_`). We must explicitly remove/test those leakage features in Part 4!

---

## 2. Live Dataset Audit Results (Queried Directly from Official FeatureServer)

| Metric | Proposal Estimate | Live Verified Result | Notes |
| :--- | :--- | :--- | :--- |
| **Total Records (Rows)** | ~148,136 | **148,136** | Exact match |
| **Total Columns** | Not specified | **17** | 16 string fields + `ObjectId2` (`esriFieldTypeOID`) |
| **Date Range** | 2018–2023 | **2018-01-01 to 2023-11-30** (last end: 2023-12-01) | Nearly 6 full years |
| **Unique `Station_Name`** | ~50 | **50** | Exact match |
| **Unique `Address`** | Not specified | **27** | Multiple stations share addresses |
| **Unique `City`** | Boulder | **1** (`Boulder`) | Single city |
| **Unique `State_Province`** | Colorado | **1** (`Colorado`) | Single state |
| **Unique `Zip_Postal_Code`** | Not specified | **5** (`80301`, `80302`, `80303`, `80304`, `80305`) | 5 distinct ZIP codes |
| **Unique `Port_Type`** | Multiple implied | **1** (`Level 2` only!) | **Critical gap — see Section 4** |
| **Time Zones (`Start_Time_Zone`)** | Not specified | **2** (`MDT`, `MST`) | Note UTC conversion requirement in Part 5 |
| **Missing `Energy__kWh_`** | Unknown | **0** | Checked via `IS NULL OR = ''` |
| **Missing `Station_Name`** | Unknown | **0** | Checked via `IS NULL OR = ''` |
| **Missing `Address`** | Unknown | **0** | Checked via `IS NULL OR = ''` |
| **Missing `Start_Date___Time`** | Unknown | **0** | Checked via `IS NULL OR = ''` |
| **Missing `End_Date___Time`** | Unknown | **4** | Must be documented & cleaned in Part 1 / Part 6 |
| **Zero-energy rows (`0`, `0.0`, `0.000`)** | Unknown | **16,113** (~10.9%) | Major EDA & quality finding |
| **Mixed date formats** | Unknown | **140,320 US slash + 7,816 ISO** | ISO format appears from June 2023 onward (`2023-06-02 05:23:17`) |

### Year-by-Year Breakdown (US-Format `M/D/YYYY H:MM` + Remaining ISO-Format Rows)
- **2018:** 13,710 rows
- **2019:** 21,620 rows
- **2020:** 10,200 rows (COVID-19 drop)
- **2021:** 21,850 rows
- **2022:** 37,654 rows
- **2023 (US slash format):** 35,286 rows
- **ISO-format rows (`YYYY-MM-DD HH:MM:SS`, verified sample from 2023-06):** 7,816 rows
- **Total Check:** `13,710 + 21,620 + 10,200 + 21,850 + 37,654 + 35,286 + 7,816 = 148,136` (100% accounted for)

---

## 3. Official 17-Column Schema (ArcGIS FeatureServer)

All 16 attribute columns are returned as `esriFieldTypeString` (`ObjectId2` is `esriFieldTypeOID`):

1. `Station_Name` (String) — Charging station identifier (50 unique)
2. `Address` (String) — Street address (27 unique)
3. `City` (String) — `Boulder` (1 unique)
4. `State_Province` (String) — `Colorado` (1 unique)
5. `Zip_Postal_Code` (String) — `80301`–`80305` (5 unique)
6. `Start_Date___Time` (String) — Session start timestamp (mixed US/ISO formats)
7. `Start_Time_Zone` (String) — `MDT` or `MST`
8. `End_Date___Time` (String) — Session end timestamp (4 missing)
9. `End_Time_Zone` (String) — Time zone at end
10. `Total_Duration__hh_mm_ss_` (String) — Total plug-in time (`hh:mm:ss`)
11. `Charging_Time__hh_mm_ss_` (String) — Active energy delivery time (`hh:mm:ss`)
12. `Energy__kWh_` (String) — Energy consumed in kWh (target; 16,113 zeros)
13. `GHG_Savings__kg_` (String) — Estimated GHG reduction in kg (**target leakage risk!**)
14. `Gasoline_Savings__gallons_` (String) — Estimated gallons saved (**target leakage risk!**)
15. `Port_Type` (String) — `Level 2` only (1 unique)
16. `ObjectID` (String) — Legacy/resetting ID (`ObjectId2: 148136` has `ObjectID: '77941'` — **NOT globally unique!**)
17. `ObjectId2` (OID) — Unique ArcGIS system object ID (`1` to `148136`)

### Important Station-Naming Quality Findings
- Operator prefixes before `/` give **4 real categories**:
  - `BOULDER` (31 stations)
  - `COMM VITALITY` (10 stations)
  - `MUNICIPAL SC` (8 stations)
  - `BOULDERJUNCTION` (1 station)
- Apparent historical renames at identical addresses/names: e.g., `COMM VITALITY / 1000WALNUT1` vs `MUNICIPAL SC / 1000WALNUT1`, and `BOULDER / JUNCTION ST1` vs `BOULDERJUNCTION / JUNCTION ST1`.

---

## 4. Check Against Teacher's Mandatory Dataset Requirements

| Teacher Requirement | Status | Explanation / Gap |
| :--- | :--- | :--- |
| At least 10,000 rows | **PASS** | 148,136 verified real records (~14.8× minimum) |
| At least 3 years of dates | **PASS** | ~5.9 years (Jan 2018 – Nov 2023) |
| At least 5 distinct locations | **PASS** | 50 `Station_Name`s, 27 street addresses, 5 ZIP codes |
| Product/item type + 2 category columns | **PARTIAL GAP** | `Port_Type` has only **1 value** (`Level 2`). Real multi-value alternatives exist: `Station_Operator` (4 values from `Station_Name` prefix), `Zip_Postal_Code` (5 values), `Start_Time_Zone` (2 values), plus derived `Day_Type` / `Time_of_Day` / `Season`. Confirm with Instructor Faiza Bibi. |
| Quantity, unit price, unit cost (or approved equivalents) | **SIMULATION REQUIRED** | `Energy__kWh_` is the real quantity equivalent. `Electricity_Tariff_PKR_per_kWh` and `Operating_Cost_PKR_per_kWh` are **NOT** in the original dataset — require instructor approval to simulate. |
| Text review / comment field | **SIMULATION REQUIRED** | No customer reviews exist in Boulder Open Data — requires instructor approval to simulate (clearly labelled `Is_Comment_Simulated = True`), plus real YouTube comments in Steps 7.7–7.8. |
| Numerical prediction target | **PASS** | `Energy__kWh_` (after casting to float and removing zero/invalid outliers as documented) |
| Classification target | **DERIVED** | `Charging_Demand_Category` (`Low` / `Medium` / `High`) computed at **station-hour** level using training-set 33rd & 67th percentiles |
| Keys linking to at least 1 second table | **PASS (with care)** | `Station_Name` links cleanly to a normalized `Station_Information` table (50 unique stations). Do NOT use `ObjectID` as PK because it resets! |
| Geographic coordinates (for map chart in Step 2.9 / 7.3) | **NOT IN DATASET** | No `Latitude`/`Longitude` in raw FeatureServer. Use ZIP code / address geocoding or clearly labelled simulated coordinates if approved. |
