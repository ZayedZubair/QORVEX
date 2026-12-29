# Revenue, Electricity Expense & Profit Methodology (PKR)

**Currency:** Pakistani Rupee (`PKR`) throughout all calculations and Power BI dashboards.  
**Profit Type:** **Estimated Contribution Profit** (does **not** include rent, salaries, taxes, depreciation, or other fixed expenses because no verified fixed-cost figures exist in the Boulder dataset).

---

## 1. Exact Formulas

$$\text{Revenue\_PKR} = \text{Energy\_Consumed\_kWh} \times \text{Electricity\_Tariff\_PKR\_per\_kWh}$$

$$\text{Electricity\_Cost\_PKR} = \text{Energy\_Consumed\_kWh} \times \text{Operating\_Cost\_PKR\_per\_kWh}$$

$$\text{Profit\_PKR} = \text{Revenue\_PKR} - \text{Electricity\_Cost\_PKR}$$

---

## 2. Manual Worked Validation Example

Given:
- `Energy_Consumed_kWh` = `40` kWh
- `Electricity_Tariff_PKR_per_kWh` = `PKR 60` per kWh *(hypothetical baseline assumption)*
- `Operating_Cost_PKR_per_kWh` = `PKR 35` per kWh *(hypothetical baseline assumption)*

Calculations:
- **Revenue** = `40 × 60` = **`PKR 2,400.00`**
- **Electricity Expense** = `40 × 35` = **`PKR 1,400.00`**
- **Estimated Contribution Profit** = `2,400 − 1,400` = **`PKR 1,000.00`**

This exact calculation is automatically asserted inside `scripts/calculate_financial_metrics.py` and `notebooks/06_Revenue_Profit_Analysis.ipynb`.

---

## 3. Hypothetical Assumption Disclaimer

Because the City of Boulder Open Data dataset measures electrical energy delivered (kWh) without financial billing records, **tariff and operating-cost assumptions in PKR are hypothetical simulated values** and must be approved by Instructor Faiza Bibi before being reported as project financials. Every record carries `Is_Tariff_Simulated` and `Is_Operating_Cost_Simulated` flags.
