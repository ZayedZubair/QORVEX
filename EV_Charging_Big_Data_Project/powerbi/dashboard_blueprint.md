# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 7 CODE HERE]
# Power BI Dashboard Blueprint, Live Sheet & YouTube Sentiment Guide
**QORVEX** — *Intelligence in Every Charge.* (EV Charging Demand & Profit Prediction · Part 7: Steps 7.1–7.8 + Live Challenge 7)

> **Mandatory authenticity rule:** Place a visible **Text Box** displaying your instructor-assigned **Part 7 Code** on **every single page** of your Power BI `.pbix` report. Capture full-screen screenshots with the Windows clock/date visible.

---

## 1. Copying Files from WSL Ubuntu to Windows
Open Windows File Explorer and paste:
```
\\wsl$\Ubuntu-22.04\home\<your_username>\
```
Copy `EV_Charging_Big_Data_Project/powerbi/dashboard_data/` to a clean Windows folder (e.g., `C:\Users\<you>\Documents\ev_powerbi\dashboard_data\`).

---

## 2. Step 7.1 — Multi-Source Data Import
Load **all four** required source types into Power BI Desktop:
1. **CSV:** `ev_sessions_powerbi.csv` + `station_information.csv` (and `station_hour_demand.csv` if generated)
2. **Excel:** `ev_sessions_powerbi_sample.xlsx` (`EV_Sessions` sheet)
3. **JSON:** `station_summary.json` (Convert To Table → Expand record columns)
4. **MySQL (Windows):** Install MySQL Community Server (version assigned by instructor), run `mysql_load_powerbi.sql` in MySQL Workbench, then connect Power BI via `Get Data > Database > MySQL database` (`localhost:3306`, database `ev_charging_bda`).

**Model View Relationships:**
- `dim_station[Station_Name]` (1) → `ev_sessions_powerbi[Station_Name]` (*)
- `Dim_Date[Date]` (1) → `ev_sessions_powerbi[Start_Date]` (*)
- `youtube_videos_latest[video_id]` (1) → `youtube_comments_latest[video_id]` (*)

**Required screenshots:** Each source loaded, plus **Report**, **Data**, and **Model** views showing the **Fields** and **Visualizations** panes.

---

## 3. Step 7.3 — Practice Visuals Sandbox Page
Include a dedicated `Practice Visuals` page containing **every** required visual type:
- Card (`Total Energy (kWh)`)
- Bar chart (Sessions by `Station_Operator`)
- Line chart (Monthly `Total Energy (kWh)`)
- Scatter chart (`Total_Duration_Minutes` vs `Energy_kWh`)
- Pie chart (`Session Energy Tier` share)
- Heat map (Matrix: Rows = `Day_of_Week`, Columns = `Hour`, Values = `Total Energy (kWh)` with color scale)
- Treemap (`Station_Operator` → `Station_Name` sized by `Total Energy`)
- Waterfall (Yearly profit/energy delta)
- Funnel (Sessions → Non-zero → Medium+ → High Energy)
- Gauge (`Total Profit (PKR)` vs target you define and explain)
- Map (Filled/Bubble Map using `Zip_Postal_Code` or approved Boulder coordinates — label clearly if approximate!)

---

## 4. Step 7.5 — Six-Page Interactive Dashboard Layout
Use consistent formatting (primary `#0F4C5C`, neutral `#F8FAFC` background, Arial/Segoe UI font, 12px titles, clean borders), **page navigation buttons**, **slicers** (`Year`, `Station_Operator`, `Zip_Postal_Code`, `Demand_Category`), and a **Clear All Slicers button** on every analysis page.

| Page | Purpose | Required Visuals & Features |
|------|---------|-----------------------------|
| **1. Executive Overview** | High-level KPIs & navigation | KPI Cards (`Total Sessions`, `Distinct Stations`, `Total Energy`, `Total Revenue`, `Total Expenses`, `Total Profit`), Monthly Energy Trend, Operator Pie Chart, Navigation Buttons |
| **2. Station Demand & Heat Map** | Where & when demand peaks | Station-Hour Matrix Heat Map, Top 5 & Bottom 5 Stations (Visual-level Top N filter), Maximum highlighting via `Is Max Energy Station`, **Detail Table 1** (Station, Sessions, Energy, Avg kWh, Demand Tier) |
| **3. Revenue, Costs & Profit** | PKR financial performance | Stacked Column Chart (`Revenue` vs `Expenses` by Operator), Profit by Location (ZIP/Station Bar), **Yearly Sales/Revenue, Profit & Cost Trend with Power BI Analytics Forecast** (3–6 periods ahead), **Detail Table 2** (Year, Revenue, Expenses, Profit, Margin %) |
| **4. Geography & Trends** | Spatial & temporal breakdown | Boulder Station/ZIP Map visual, Day-of-Week vs Hour pattern, Scatter Plot, Waterfall YOY comparison |
| **5. YouTube Sentiment (7.7–7.8)** | Live public opinion analytics | Sentiment KPI Cards, Dynamic count of videos/comments, Polarity Pie Chart, Subjectivity Breakdown, Sentiment Trend Line, **Python Word Cloud visual**, Table comparing TextBlob vs 20 manual labels |
| **6. Live Google Sheet & Sandbox** | Step 7.6 live connection | Live-refreshed table from Google Sheets Web CSV (`Get Data > Web`), Practice Visuals or link to dedicated Practice tab |

**Screenshots needed:** Every dashboard page **both unfiltered and with slicers applied**.

---

## 5. Step 7.6 — Live Google Sheet Connection (`Get Data > Web`)
1. Open one of your Google Sheets from Step 1.6 Option B (500 real rows).
2. Create a **new tab** named `Public_Export` and copy **only non-personal columns** using a formula (e.g., `=ARRAYFORMULA(Sheet1!A1:G501)`). Never publish nicknames, emails, or personal identifiers.
3. Click **File → Share → Publish to web**.
4. Choose **only** the `Public_Export` tab and format **Comma-separated values (.csv)**. Copy the generated URL.
5. In Power BI Desktop: **Get Data → Web** → paste the CSV URL → Load.
6. Take a **BEFORE** screenshot of the row count in Power BI.
7. Add **one new row** to the source Google Sheet tab (confirm it flows through the formula to `Public_Export`).
8. In Power BI, click **Refresh** and capture an **AFTER** screenshot showing the new row count and refresh timestamp.
9. **After your instructor verifies Step 7.6**, go back to **File → Share → Publish to web → Stop publishing**.

---

## 6. Steps 7.7–7.8 — YouTube API + Windows Python in Power BI
1. **Generate snapshots in WSL** (API key NEVER committed to Git):
   ```bash
   export YOUTUBE_API_KEY="YOUR_PRIVATE_KEY"
   python3 scripts/youtube_data_collection.py --search-query "EV charging stations" --max-videos 20
   ```
   Take an early snapshot during Part 1 if possible, and fresh dated snapshots before each review.
2. **Label 20 comments manually:** Open `data/output/youtube_snapshots/manual_labels_20_comments.csv`, fill `manual_label_FILL_ME` with `Positive`, `Neutral`, or `Negative`, then run:
   ```bash
   python3 scripts/youtube_data_collection.py --compare-manual data/output/youtube_snapshots/manual_labels_20_comments.csv
   ```
   Record the exact agreement percentage and confusion matrix in your report.
3. **Power BI Windows Python setup (Page 14 common error fix):**
   Install packages inside **Windows Python** (not only WSL):
   ```powershell
   pip install pandas requests textblob matplotlib wordcloud
   ```
   Then set the Windows Python path in Power BI Desktop: **File → Options and settings → Options → Python scripting**.
4. Use `powerbi/powerbi_python_visuals.py` to load the latest CSV snapshot via `Get Data > Python script` and render the Word Cloud visual.

---

## 7. Live Challenge 7 — End-to-End Change Trace
Be prepared to trace **one new record** live in front of your instructor:
1. **Google Sheets:** Append 1 clearly marked test charging row (e.g., `ObjectId2 = 999999`, `Energy_kWh = 12.50`, `Station_Name = BOULDER / JUNCTION ST1`) in the Step 1.6 Sheet. Capture Sheet **Version History**.
2. **BigQuery (Part 3 notebook):** Re-run the idempotent reload cell (`write_disposition="WRITE_TRUNCATE"` / `if_exists="replace"`) in `notebooks/11_BigQuery_ETL.ipynb`. Confirm row count increments by `+1` and capture the **BigQuery Job ID**.
3. **Power BI:** Click **Refresh** on the live `Get Data > Web` table (or BigQuery connector). Confirm the exact new row appears with matching `Energy_kWh = 12.50`.
4. **Explain each hop:** Schema validation, timestamp preservation, idempotency (no duplicates on rerun), and cache refresh behavior.
