# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 7 CODE HERE]
# Power BI DAX Measures, Calculated Columns & Power Query Steps
**QORVEX** — *Intelligence in Every Charge.* (EV Charging Demand & Profit Prediction · Steps 7.2 & 7.4)

> **Important formula rule (Step 7.4):** `Total Profit` MUST be defined as the **Revenue measure minus the Expenses measure**, never by summing a raw column alone. Verify at least one measure value by hand in your logbook.

---

## 1. Power Query Transformations (Step 7.2 Checklist)
Inside Power Query Editor (`Transform Data`), document and screenshot **Applied Steps** for each required item:
1. **Column Quality, Distribution & Profile:** Enable under `View` tab (check % valid/error/empty).
2. **Change Data Types:**
   - `Energy_kWh` → Decimal Number
   - `Start_Timestamp` / `End_Timestamp` → Date/Time
   - `Revenue_PKR`, `Electricity_Cost_PKR`, `Profit_PKR` → Fixed Decimal Number (or Decimal)
   - `Zip_Postal_Code` → Text (keeps leading zeros intact)
3. **Math Transformation:** Add `Energy_Wh = Energy_kWh * 1000` (Standard → Multiply) or round `Energy_kWh` to 2 decimals.
4. **Replace Values:** Normalize whitespace or standardize casing in `Address` / `Station_Name`.
5. **Split Column:** Split `Station_Name` by delimiter `/` into `Station_Operator_PQ` and `Station_Short_Code`.
6. **Conditional Column:** Add `Session_Size_Band`:
   - If `Energy_kWh = 0` → `Zero-Energy`
   - Else if `Energy_kWh <= 5` → `Short Charge`
   - Else if `Energy_kWh <= 15` → `Medium Charge`
   - Else → `Long Charge`
7. **Index Column:** Add `Row_Index` starting from `1` for audit traceability.

---

## 2. Core DAX Measures (Step 7.4)
Create a dedicated `_Measures` table (via `Enter Data`) and add every measure below. Replace table name `'ev_sessions_powerbi'` if yours differs.

```dax
// --- Counts & Volume ---
Total Sessions =
COUNTROWS ( 'ev_sessions_powerbi' )

Distinct Stations =
DISTINCTCOUNT ( 'ev_sessions_powerbi'[Station_Name] )

Distinct Operators =
DISTINCTCOUNT ( 'dim_station'[Station_Operator] )

Distinct Zip Codes =
DISTINCTCOUNT ( 'ev_sessions_powerbi'[Zip_Postal_Code] )

Zero Energy Sessions =
CALCULATE (
    COUNTROWS ( 'ev_sessions_powerbi' ),
    'ev_sessions_powerbi'[Energy_kWh] = 0
)

// --- Energy (Units) ---
Total Energy (kWh) =
SUM ( 'ev_sessions_powerbi'[Energy_kWh] )

Average Energy per Session (kWh) =
AVERAGE ( 'ev_sessions_powerbi'[Energy_kWh] )

Max Session Energy (kWh) =
MAX ( 'ev_sessions_powerbi'[Energy_kWh] )

// --- Financials (PKR — only after approved simulation columns exist) ---
Total Sales (kWh) =
[Total Energy (kWh)]

Total Revenue (PKR) =
SUM ( 'ev_sessions_powerbi'[Revenue_PKR] )

Total Expenses (PKR) =
SUM ( 'ev_sessions_powerbi'[Electricity_Cost_PKR] )

// REQUIRED BY STEP 7.4: Revenue measure minus Expenses measure
Total Profit (PKR) =
[Total Revenue (PKR)] - [Total Expenses (PKR)]

Profit Margin (%) =
DIVIDE ( [Total Profit (PKR)], [Total Revenue (PKR)], 0 )

Revenue per Station (PKR) =
DIVIDE ( [Total Revenue (PKR)], [Distinct Stations], 0 )

Profit per kWh (PKR) =
DIVIDE ( [Total Profit (PKR)], [Total Energy (kWh)], 0 )
```

### Highlighting Maximum Value (Step 7.5 conditional formatting)
```dax
Is Max Energy Station =
VAR CurrentVal = [Total Energy (kWh)]
VAR MaxVal =
    MAXX (
        ALLSELECTED ( 'dim_station'[Station_Name] ),
        [Total Energy (kWh)]
    )
RETURN
    IF ( CurrentVal = MaxVal && NOT ISBLANK ( CurrentVal ), 1, 0 )
```
Use `Is Max Energy Station` in conditional formatting (`Field value` / `Rules`: `= 1` → highlight teal `#0F4C5C`).

---

## 3. Required Calculated Column (Step 7.2)
Add inside `'ev_sessions_powerbi'` (Data view → `New Column`):
```dax
Session Energy Tier =
SWITCH (
    TRUE (),
    'ev_sessions_powerbi'[Energy_kWh] = 0, "Zero",
    'ev_sessions_powerbi'[Energy_kWh] <= 5, "Low (<=5 kWh)",
    'ev_sessions_powerbi'[Energy_kWh] <= 15, "Medium (5-15 kWh)",
    "High (>15 kWh)"
)
```

---

## 4. Required Calculated Date Table (Step 7.2)
Create via Modeling → `New Table`:
```dax
Dim_Date =
ADDCOLUMNS (
    CALENDAR ( DATE ( 2018, 1, 1 ), DATE ( 2023, 12, 31 ) ),
    "Year", YEAR ( [Date] ),
    "Month Number", MONTH ( [Date] ),
    "Month Name", FORMAT ( [Date], "MMM" ),
    "Year-Month", FORMAT ( [Date], "YYYY-MM" ),
    "Quarter", "Q" & QUARTER ( [Date] ),
    "Day Type", IF ( WEEKDAY ( [Date], 2 ) >= 6, "Weekend", "Weekday" )
)
```
Connect `Dim_Date[Date]` (1) → `'ev_sessions_powerbi'[Start_Date]` (*) in **Model View**.

---

## 5. YouTube Sentiment Measures (Step 7.8)
Add inside `'youtube_comments_latest'`:
```dax
Total Videos =
DISTINCTCOUNT ( 'youtube_videos_latest'[video_id] )

Total Comments Analyzed =
COUNTROWS ( 'youtube_comments_latest' )

Positive Comments =
CALCULATE (
    COUNTROWS ( 'youtube_comments_latest' ),
    'youtube_comments_latest'[sentiment_label] = "Positive"
)

Negative Comments =
CALCULATE (
    COUNTROWS ( 'youtube_comments_latest' ),
    'youtube_comments_latest'[sentiment_label] = "Negative"
)

Neutral Comments =
CALCULATE (
    COUNTROWS ( 'youtube_comments_latest' ),
    'youtube_comments_latest'[sentiment_label] = "Neutral"
)

Average Polarity =
AVERAGE ( 'youtube_comments_latest'[polarity] )

Average Subjectivity =
AVERAGE ( 'youtube_comments_latest'[subjectivity] )

Positive Share (%) =
DIVIDE ( [Positive Comments], [Total Comments Analyzed], 0 )
```

---

## 6. Hand-Calculation Check (Required Proof for Step 7.4)
Pick **one station and date** (or one small filtered slice), record the real numbers from both Power BI and Excel/SQL in your handwritten logbook, and verify:
- `Total Profit (PKR) == Total Revenue (PKR) - Total Expenses (PKR)`
- `Average Energy per Session == Total Energy (kWh) / Total Sessions`
- Capture a full-screen screenshot showing the card/table value alongside your dated logbook math.
