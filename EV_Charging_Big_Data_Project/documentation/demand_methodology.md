# Charging Demand Measurement & Classification Methodology

**Primary Unit of Analysis:** `station-hour` (`Station_Name × Demand_Date × Demand_Hour`)

---

## 1. Mathematical Definitions

For every unique `(Station_Name, Demand_Date, Demand_Hour)`:

1. **Total Charging Sessions:**  
   $$\text{Total\_Sessions} = \text{COUNT}(\text{ObjectId2})$$
2. **Primary Hourly Charging Demand:**  
   $$\text{Hourly\_Charging\_Demand (kWh)} = \sum_{i} \text{Energy\_Consumed\_kWh}_i$$
3. **Average Energy per Session:**  
   $$\text{Avg\_Energy\_per\_Session} = \frac{\text{Total\_Energy\_kWh}}{\text{Total\_Sessions}}$$
4. **Maximum Energy Consumed:**  
   $$\text{Max\_Energy\_kWh} = \max_{i} (\text{Energy\_Consumed\_kWh}_i)$$
5. **Active Charging Sessions (from overlapping timestamps):**  
   Number of sessions whose interval `[Start_Timestamp, End_Timestamp]` overlaps `[hour_start, hour_end)`.
6. **Daily Charging Demand:**  
   $$\text{Daily\_Charging\_Demand (kWh)} = \sum_{h=0}^{23} \text{Hourly\_Charging\_Demand}_{s, d, h}$$

---

## 2. Classification Thresholds (Data-Driven, Zero Leakage)

Rather than choosing arbitrary kWh cut-offs, we split the `Station_Hour_Demand` table into **training (`80%`)** and **testing (`20%`)** sets **first** (with reproducible `seed = 7`, and also noting an optional chronological split check).

Using **training rows only**, compute:
- $P_{33}$ = 33rd percentile of `Total_Energy_kWh` (training set)
- $P_{67}$ = 67th percentile of `Total_Energy_kWh` (training set)

Assign `Charging_Demand_Category` to both train and test rows using those frozen training thresholds:
- **Low Demand:** `Total_Energy_kWh <= P33`
- **Medium Demand:** `P33 < Total_Energy_kWh <= P67`
- **High Demand:** `Total_Energy_kWh > P67`

The actual numerical values of $P_{33}$ and $P_{67}$ are saved to `data/output/demand_thresholds.json` when you execute `notebooks/05_Demand_Classification.ipynb`. **No threshold values are fabricated beforehand.**

---

## 3. Leakage Prevention & Join-Back Disclosure

- Classification is performed **at the station-hour level** (`Station_Hour_Demand`), NOT by guessing individual session thresholds.
- If `Charging_Demand_Category` is joined back to individual session records for Power BI slicing, remember that **multiple sessions starting in the same station-hour share the exact same hourly demand category**.
- When training a classifier to predict `Charging_Demand_Category`, **exclude `Total_Energy_kWh`, `Avg_Energy_per_Session`, `Max_Energy_kWh`, `GHG_Savings__kg_`, and `Gasoline_Savings__gallons_`** from features — otherwise the model trivially reconstructs the target!
