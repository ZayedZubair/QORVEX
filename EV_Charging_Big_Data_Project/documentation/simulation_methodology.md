# Simulated Data & Transparency Methodology

> **Core Integrity Principle:** Original City of Boulder EV charging records (`data/raw/boulder_ev_charging_raw.csv`) are **never overwritten or silently altered**. Every simulated column lives in a separate file (`data/simulated/`) with explicit boolean provenance flags and is **pending instructor approval** before execution.

---

## Summary Table of Simulated Columns

| Column | Why Original Dataset Lacks It | Necessary? | Generation Method | Assumed Range | Type | Random Seed | Validation Check | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `Electricity_Tariff_PKR_per_kWh` | Public meter logs do not store selling prices in PKR | Yes (financial requirement) | Time-of-use schedule: Off-Peak (`22–06`: PKR 50), Standard (`06–17`: PKR 60), Peak (`17–22`: PKR 72) | PKR 50–72 / kWh | Deterministic business schedule | N/A (`42` used in script) | Assert min ≥ 50, max ≤ 72, no nulls | **Pending Instructor Approval** |
| `Operating_Cost_PKR_per_kWh` | Utility procurement/O&M unit costs are confidential | Yes (profit requirement) | Uniform cost strictly below tariff (`tariff − uniform(18, 26)` rounded to 2 decimals) | PKR 24–54 / kWh | Seeded random around schedule | `42` | Assert `cost > 0` and `cost < tariff` on 100% of rows | **Pending Instructor Approval** |
| `Customer_Comment` | Municipal charging logs contain no user feedback | Yes (Step 2.8 text case study) | Template sentences mapped deterministically to session attributes (energy, duration, zero-kWh) | 3 groups: positive / neutral / issue | Seeded template generation | `42` | Assert never claimed as real reviews; check length/nulls | **Pending Instructor Approval** |
| `Synthetic_Rating` | No star ratings exist in source data | Optional (Step 2.8 avg rating) | Integer 1–5 aligned with template comment group | 1–5 stars | Seeded discrete draw | `42` | Assert bounds `[1, 5]`; compare vs rule sentiment | **Pending Instructor Approval** |
| `Latitude` / `Longitude` | FeatureServer exposes street addresses & ZIP codes without point geometry | Optional (Step 2.9 / 7.3 map) | Approximate Boulder ZIP-code centroids for `80301`–`80305` (or geocode the 27 real addresses) | Boulder, CO (`40.00–40.04°N`, `-105.29 to -105.22°W`) | Geographic centroid lookup | N/A | Label clearly as `Is_Coord_Simulated = True` | **Pending Instructor Approval** |

---

## Transparency Columns Attached to Enriched Outputs
- `Is_Tariff_Simulated` (`True` / `False`)
- `Is_Operating_Cost_Simulated` (`True` / `False`)
- `Is_Comment_Simulated` (`True` / `False`)
- `Is_Coord_Simulated` (`True` / `False`)
- `Data_Source_Type` (`Original_Raw`, `Original_Cleaned`, `Original_With_Simulated_Assumptions`, or `Real_YouTube_API_Public`)

---

## Safety Guard in Code
`scripts/simulate_missing_columns.py` will **not** generate simulated CSVs unless you explicitly pass `--approve-simulation` after receiving confirmation from Instructor Faiza Bibi.
