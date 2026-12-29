# Data Dictionary & Entity-Relationship Diagram

**Project:** Smart EV Charging Demand & Profit Prediction System  
**Primary Source:** City of Boulder Open Data (CC0 Public Domain)  

---

## Entity-Relationship Diagram (ASCII Reference)

```text
+-------------------------------+          +----------------------------------+
|     Station_Information       |          |   Charging_Tariff_Information    |
+-------------------------------+          +----------------------------------+
| PK Station_Name               |          | PK Tariff_Period_Code            |
|    Station_Operator           |          |    Period_Description            |
|    Address                    |          |    Start_Hour_Inclusive          |
|    City / State_Province      |          |    End_Hour_Exclusive            |
|    Zip_Postal_Code            |          |    Electricity_Tariff_PKR_per_kWh|
|    Port_Type                  |          |    Operating_Cost_PKR_per_kWh    |
|    Latitude / Longitude       |          |    Is_Tariff_Simulated           |
|    Is_Coord_Simulated         |          |    Is_Operating_Cost_Simulated   |
+---------------+---------------+          +----------------+-----------------+
                | 1                                         | 1
                |                                           |
                | *                                         | *
+---------------+-------------------------------------------+-----------------+
|                            EV_Charging_Sessions                             |
+-----------------------------------------------------------------------------+
| PK ObjectId2                                                                |
| FK Station_Name  ---> Station_Information(Station_Name)                     |
| FK Tariff_Period_Code ---> Charging_Tariff_Information(Tariff_Period_Code)  |
|    Start_Timestamp / End_Timestamp / Duration_Hours_Calc                    |
|    Energy_Consumed_kWh  (Numerical Prediction Target)                       |
|    GHG_Savings_kg / Gasoline_Savings_gal  (LEAKAGE RISK: exclude from ML)   |
|    Revenue_PKR / Electricity_Cost_PKR / Profit_PKR  (Calculated)            |
|    Customer_Comment / Synthetic_Rating  (Simulated if approved)             |
|    Is_*_Simulated / Data_Source_Type                                        |
+-----------------------------------------------------------------------------+
                | (aggregated by Station_Name, Demand_Date, Demand_Hour)
                ▼
+-----------------------------------------------------------------------------+
|                           Station_Hour_Demand                               |
+-----------------------------------------------------------------------------+
| PK (Station_Name, Demand_Date, Demand_Hour)                                 |
| FK Station_Name ---> Station_Information(Station_Name)                      |
|    Total_Sessions / Total_Energy_kWh / Avg_Energy_per_Session               |
|    Max_Energy_kWh / Active_Sessions                                         |
|    P33_Threshold_Train_kWh / P67_Threshold_Train_kWh                        |
|    Charging_Demand_Category  ('Low Demand'|'Medium Demand'|'High Demand')   |
+-----------------------------------------------------------------------------+
```

---

## Complete Column Dictionary

| Column Name | Data Type | Description | Unit | Allowed Values | Source | Simulation / Calculation Method |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ObjectId2` | Integer | ArcGIS unique sequential row identifier | ID | 1 to 148,136 | Original | Verified PK (legacy `ObjectID` resets!) |
| `ObjectID` | String | Legacy station export row counter | ID | Non-unique | Original | Kept for audit only; NOT used as PK |
| `Station_Name` | String | Official Boulder EV station name | Text | 50 unique stations | Original | Verified join key to `Station_Information` |
| `Station_Operator` | String | Operator prefix before `/` | Text | `BOULDER`, `COMM VITALITY`, `MUNICIPAL SC`, `BOULDERJUNCTION` | Calculated | `SPLIT(Station_Name, '/')[0]` |
| `Address` | String | Street address of station | Text | 27 unique addresses | Original | Whitespace trimmed |
| `City` | String | City name | Text | `Boulder` | Original | Unmodified |
| `State_Province` | String | State name | Text | `Colorado` | Original | Unmodified |
| `Zip_Postal_Code` | String | Postal code | Text | `80301`–`80305` | Original | Unmodified |
| `Start_Date___Time` | String | Raw session start timestamp | Text | Mixed US & ISO | Original | Preserved raw for auditing |
| `Start_Timestamp` | Timestamp | Parsed session start timestamp | DateTime | 2018-01-01 to 2023-11-30 | Calculated | Dual-format `coalesce(to_timestamp(...))` |
| `End_Date___Time` | String | Raw session end timestamp | Text | Mixed US & ISO (4 empty) | Original | Preserved raw for auditing |
| `End_Timestamp` | Timestamp | Parsed session end timestamp | DateTime | ≥ `Start_Timestamp` | Calculated | Dual-format `coalesce(to_timestamp(...))` |
| `Start_Time_Zone` / `End_Time_Zone` | String | Local Boulder timezone | Code | `MDT`, `MST` | Original | Used for UTC conversion check |
| `Total_Duration__hh_mm_ss_` | String | Total plug-in duration | hh:mm:ss | ≥ `0:00:00` | Original | Unmodified |
| `Charging_Time__hh_mm_ss_` | String | Active charging time | hh:mm:ss | ≥ `0:00:00` | Original | **Leakage risk — exclude from Energy ML** |
| `Duration_Hours_Calc` | Double | Total elapsed session hours | Hours | ≥ 0 | Calculated | `(unix_end − unix_start) / 3600` |
| `Energy_Consumed_kWh` (`Energy__kWh_`) | Double | Total electrical energy delivered | kWh | ≥ 0 (16,113 zeros) | Original | Cast string to float; ML regression target |
| `GHG_Savings__kg_` | Double | Estimated CO₂ reduction | kg | ≥ 0 | Original | **Leakage risk — exclude from Energy ML** |
| `Gasoline_Savings__gallons_` | Double | Estimated gasoline saved | Gallons | ≥ 0 | Original | **Leakage risk — exclude from Energy ML** |
| `Port_Type` | String | Charging connector level | Text | `Level 2` only (1 unique) | Original | Documented single-value gap |
| `Total_Energy_kWh` (station-hour) | Double | Sum of kWh at station in hour | kWh | ≥ 0 | Calculated | Primary demand metric |
| `Charging_Demand_Category` | String | Hourly demand class | Class | `Low Demand`, `Medium Demand`, `High Demand` | Calculated | Train-set P33 / P67 percentiles only |
| `Electricity_Tariff_PKR_per_kWh` | Double | Assumed selling tariff | PKR/kWh | Positive PKR (proposed 45–75) | Simulated | Seed 42; pending instructor approval |
| `Operating_Cost_PKR_per_kWh` | Double | Assumed unit electricity cost | PKR/kWh | `< Tariff` (proposed 28–45) | Simulated | Seed 42; pending instructor approval |
| `Revenue_PKR` | Double | Estimated session revenue | PKR | ≥ 0 | Calculated | `Energy_Consumed_kWh × Tariff` |
| `Electricity_Cost_PKR` | Double | Estimated electricity expense | PKR | ≥ 0 | Calculated | `Energy_Consumed_kWh × Operating_Cost` |
| `Profit_PKR` | Double | Estimated contribution profit | PKR | Real number | Calculated | `Revenue_PKR − Electricity_Cost_PKR` |
| `Customer_Comment` | String | Synthetic EV driver comment | Text | Template sentences | Simulated | Seed 42; pending instructor approval |
| `Synthetic_Rating` | Integer | Synthetic star rating | Stars | 1–5 | Simulated | Seed 42; pending instructor approval |
| `Is_Tariff_Simulated` | Boolean | Flag for simulated tariff | 0/1 | `True` / `False` | Calculated | Transparency flag |
| `Is_Operating_Cost_Simulated` | Boolean | Flag for simulated cost | 0/1 | `True` / `False` | Calculated | Transparency flag |
| `Is_Comment_Simulated` | Boolean | Flag for synthetic comment | 0/1 | `True` / `False` | Calculated | Transparency flag |
| `Data_Source_Type` | String | Origin classification | Text | `Original_Cleaned`, `Original_With_Simulated_Assumptions` | Calculated | Explicit provenance tracking |
| `Latitude` / `Longitude` | Double | Station coordinates (optional map) | Degrees | Boulder CO (~40.0°N, -105.3°W) | Simulated / Geocoded | Not in raw FeatureServer; labelled separately |
