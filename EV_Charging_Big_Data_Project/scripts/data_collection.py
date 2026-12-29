# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 1 CODE HERE BEFORE RUNNING]
"""
data_collection.py
Stage 1: Download and verify the real City of Boulder Electric Vehicle Charging
Station dataset directly from the official ArcGIS FeatureServer API.

Source Portal:  https://open-data.bouldercolorado.gov/
Data Dict CSV:  https://webappsprod.bouldercolorado.gov/opendata/ev_datadictionary.csv
ArcGIS Layer:   Electric_Vehicle_Charging_Station_Data (FeatureServer/0)
License:        CC0 (Creative Commons Zero / Public Domain)
Research Ref:   Scientific Reports (2026), DOI: 10.1038/s41598-026-79166-x

Important Rules:
- Downloads ONLY real public records (never generates or fabricates rows).
- Preserves raw string values so cleaning steps in Part 1 are fully auditable.
- Produces a JSON inspection summary in data/output/raw_dataset_audit.json.
"""

from __future__ import annotations

import csv
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Tuple

# Official City of Boulder ArcGIS FeatureServer endpoint
FEATURE_SERVER_URL = (
    "https://services.arcgis.com/ePKBjXrBZ2vEEgWd/arcgis/rest/services/"
    "Electric_Vehicle_Charging_Station_Data/FeatureServer/0"
)
QUERY_URL = f"{FEATURE_SERVER_URL}/query"

# Output paths relative to project root (EV_Charging_Big_Data_Project/)
PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = PROJECT_ROOT / "data" / "raw"
OUTPUT_DIR = PROJECT_ROOT / "data" / "output"
RAW_CSV_PATH = RAW_DIR / "boulder_ev_charging_raw.csv"
AUDIT_JSON_PATH = OUTPUT_DIR / "raw_dataset_audit.json"

# ArcGIS maxRecordCount for this layer is 1000 rows per request
BATCH_SIZE = 1000
MAX_WORKERS = 6
MAX_RETRIES = 5
USER_AGENT = "QORVEX-EV-Analytics-DataCollector/1.0"

US_TS_RE = re.compile(r"^(\d{1,2})/(\d{1,2})/(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?")
ISO_TS_RE = re.compile(r"^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})")


def fetch_json(url: str, params: Dict[str, Any], timeout: int = 45) -> Dict[str, Any]:
    """Fetch JSON from ArcGIS endpoint using stdlib urllib with exponential backoff retries."""
    full_url = f"{url}?{urllib.parse.urlencode(params)}"
    last_error: Exception | None = None
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            req = urllib.request.Request(full_url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=timeout) as response:
                raw_bytes = response.read()
            payload = json.loads(raw_bytes.decode("utf-8"))
            if "error" in payload:
                raise RuntimeError(f"ArcGIS API error: {payload['error']}")
            return payload
        except Exception as exc:
            last_error = exc
            wait_seconds = min(2 ** attempt, 16)
            print(f"  [Retry {attempt}/{MAX_RETRIES}] Error: {exc}. Waiting {wait_seconds}s...", flush=True)
            time.sleep(wait_seconds)
    raise RuntimeError(f"Failed after {MAX_RETRIES} retries for {url}: {last_error}")


def get_remote_record_count() -> int:
    """Ask the official FeatureServer for the exact total row count."""
    data = fetch_json(
        QUERY_URL,
        params={
            "where": "1=1",
            "returnCountOnly": "true",
            "f": "json",
        },
    )
    return int(data["count"])


def get_remote_object_ids() -> List[int]:
    """Retrieve the complete sorted list of ObjectId2 values from the FeatureServer."""
    data = fetch_json(
        QUERY_URL,
        params={
            "where": "1=1",
            "returnIdsOnly": "true",
            "f": "json",
        },
        timeout=60,
    )
    ids = sorted(int(oid) for oid in data.get("objectIds", []))
    return ids


def get_remote_schema() -> Tuple[str, List[Dict[str, str]]]:
    """Read official OID field name, field names, and ArcGIS types from layer metadata."""
    data = fetch_json(FEATURE_SERVER_URL, params={"f": "json"})
    oid_field = data.get("objectIdField", "ObjectId2")
    fields = [
        {"name": field["name"], "type": field["type"]}
        for field in data.get("fields", [])
    ]
    return oid_field, fields


def fetch_id_range_batch(
    oid_field: str,
    lo_oid: int,
    hi_oid: int,
    batch_idx: int,
    total_batches: int,
) -> Tuple[int, List[Dict[str, Any]]]:
    """Fetch a single ordered batch of up to BATCH_SIZE records by ObjectId2 range."""
    data = fetch_json(
        QUERY_URL,
        params={
            "where": f"{oid_field} >= {lo_oid} AND {oid_field} <= {hi_oid}",
            "outFields": "*",
            "orderByFields": f"{oid_field} ASC",
            "returnGeometry": "false",
            "f": "json",
        },
        timeout=60,
    )
    features = data.get("features", [])
    if data.get("exceededTransferLimit"):
        raise RuntimeError(
            f"Batch {batch_idx}/{total_batches} ({lo_oid}..{hi_oid}) exceeded ArcGIS transfer limit."
        )
    return batch_idx, [f.get("attributes", {}) for f in features]


def download_all_records(
    oid_field: str,
    object_ids: List[int],
    fieldnames: List[str],
) -> int:
    """Download every record using exact ObjectId2 batches and write in sorted OID order."""
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    temp_path = RAW_CSV_PATH.with_suffix(".csv.tmp")

    ranges: List[Tuple[int, int]] = []
    for start in range(0, len(object_ids), BATCH_SIZE):
        chunk = object_ids[start : start + BATCH_SIZE]
        ranges.append((chunk[0], chunk[-1]))

    total_expected = len(object_ids)
    total_batches = len(ranges)
    print(
        f"Downloading {total_expected:,} real records across {total_batches} batches "
        f"({MAX_WORKERS} concurrent workers) to {RAW_CSV_PATH} ...",
        flush=True,
    )

    results: Dict[int, List[Dict[str, Any]]] = {}
    fetched_rows = 0
    started = time.time()

    with ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        futures = {
            executor.submit(fetch_id_range_batch, oid_field, lo, hi, idx, total_batches): (idx, lo, hi)
            for idx, (lo, hi) in enumerate(ranges)
        }
        completed = 0
        for future in as_completed(futures):
            idx, rows = future.result()
            results[idx] = rows
            fetched_rows += len(rows)
            completed += 1
            if completed % 15 == 0 or completed == total_batches:
                elapsed = time.time() - started
                pct = (fetched_rows / total_expected) * 100 if total_expected else 100.0
                print(
                    f"  Progress: batch {completed}/{total_batches} | "
                    f"{fetched_rows:,} / {total_expected:,} rows ({pct:.1f}%) | {elapsed:.1f}s",
                    flush=True,
                )

    written = 0
    with temp_path.open("w", newline="", encoding="utf-8") as csv_file:
        writer = csv.DictWriter(csv_file, fieldnames=fieldnames)
        writer.writeheader()
        for idx in range(total_batches):
            for attrs in results[idx]:
                row = {
                    col: ("" if attrs.get(col) is None else str(attrs.get(col)))
                    for col in fieldnames
                }
                writer.writerow(row)
                written += 1

    temp_path.replace(RAW_CSV_PATH)
    return written


def _parse_mixed_timestamp(raw_value: str) -> datetime | None:
    s = raw_value.strip()
    if not s:
        return None
    m = US_TS_RE.match(s)
    if m:
        mo, dy, yr, hr, mi, sec = m.groups()
        try:
            return datetime(int(yr), int(mo), int(dy), int(hr), int(mi), int(sec or 0))
        except ValueError:
            return None
    m = ISO_TS_RE.match(s)
    if m:
        yr, mo, dy, hr, mi, sec = m.groups()
        try:
            return datetime(int(yr), int(mo), int(dy), int(hr), int(mi), int(sec))
        except ValueError:
            return None
    return None


def inspect_csv(csv_path: Path) -> Dict[str, Any]:
    """Perform a complete Stage 1 audit without modifying the raw CSV."""
    verification_engine = "stdlib csv (pandas not installed in current Python environment)"
    try:
        import pandas as pd  # type: ignore
        verification_engine = f"pandas {pd.__version__}"
    except ImportError:
        pd = None

    print(f"\nInspecting downloaded CSV via {verification_engine}: {csv_path}", flush=True)

    with csv_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        fieldnames = list(reader.fieldnames or [])
        missing_counts = {col: 0 for col in fieldnames}
        content_cols = [c for c in fieldnames if c != "ObjectId2"]
        session_key_cols = [
            c for c in ["Station_Name", "Start_Date___Time", "End_Date___Time", "Energy__kWh_"]
            if c in fieldnames
        ]

        seen_content = set()
        seen_session = set()
        exact_duplicates_excl_oid2 = 0
        session_duplicates = 0

        us_slash_count = 0
        iso_dash_count = 0
        other_date_count = 0
        min_start: datetime | None = None
        max_start: datetime | None = None

        zero_energy_rows = 0
        negative_energy_rows = 0
        invalid_energy_rows = 0
        energy_min: float | None = None
        energy_max: float | None = None
        energy_sum = 0.0
        energy_valid_count = 0

        uniques: Dict[str, set[str]] = {
            c: set()
            for c in ["Station_Name", "Address", "City", "State_Province", "Zip_Postal_Code", "Port_Type"]
            if c in fieldnames
        }
        operators: Counter[str] = Counter()
        row_count = 0

        for row in reader:
            row_count += 1
            stripped = {col: (row.get(col) or "").strip() for col in fieldnames}
            for col, val in stripped.items():
                if val == "":
                    missing_counts[col] += 1

            c_key = tuple(row.get(col) or "" for col in content_cols)
            if c_key in seen_content:
                exact_duplicates_excl_oid2 += 1
            else:
                seen_content.add(c_key)

            if session_key_cols:
                s_key = tuple(stripped[col] for col in session_key_cols)
                if s_key in seen_session:
                    session_duplicates += 1
                else:
                    seen_session.add(s_key)

            start_val = stripped.get("Start_Date___Time", "")
            if US_TS_RE.match(start_val):
                us_slash_count += 1
            elif ISO_TS_RE.match(start_val):
                iso_dash_count += 1
            else:
                other_date_count += 1

            dt = _parse_mixed_timestamp(start_val)
            if dt is not None:
                if min_start is None or dt < min_start:
                    min_start = dt
                if max_start is None or dt > max_start:
                    max_start = dt

            if "Energy__kWh_" in stripped:
                raw_e = stripped["Energy__kWh_"]
                try:
                    e_val = float(raw_e)
                    energy_valid_count += 1
                    energy_sum += e_val
                    if e_val == 0:
                        zero_energy_rows += 1
                    elif e_val < 0:
                        negative_energy_rows += 1
                    if energy_min is None or e_val < energy_min:
                        energy_min = e_val
                    if energy_max is None or e_val > energy_max:
                        energy_max = e_val
                except ValueError:
                    invalid_energy_rows += 1

            for col in uniques:
                uniques[col].add(stripped[col])
            if "Station_Name" in stripped and stripped["Station_Name"]:
                operators[stripped["Station_Name"].split("/")[0].strip()] += 1

    # Also cross-check Pandas read-back when available
    pandas_rows: int | None = None
    pandas_cols: int | None = None
    if pd is not None:
        df_check = pd.read_csv(csv_path, dtype=str, keep_default_na=False)
        pandas_rows, pandas_cols = int(df_check.shape[0]), int(df_check.shape[1])

    min_start_str = min_start.strftime("%Y-%m-%d %H:%M:%S") if min_start else "N/A"
    max_start_str = max_start.strftime("%Y-%m-%d %H:%M:%S") if max_start else "N/A"

    audit = {
        "audit_timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "verification_engine": verification_engine,
        "pandas_verified_shape": [pandas_rows, pandas_cols] if pandas_rows is not None else None,
        "source_endpoint": FEATURE_SERVER_URL,
        "license": "CC0 (Creative Commons Zero / Public Domain)",
        "research_reference": "https://www.nature.com/articles/s41598-026-79166-x",
        "rows": row_count,
        "columns": len(fieldnames),
        "column_names": fieldnames,
        "raw_dtypes_note": "All FeatureServer attributes are served as strings except ObjectId2 (OID).",
        "date_range_start": {"min": min_start_str, "max": max_start_str},
        "timestamp_formats": {
            "us_slash_M_D_YYYY_H_MM": us_slash_count,
            "iso_YYYY_MM_DD_HH_MM_SS": iso_dash_count,
            "other_or_unmatched": other_date_count,
        },
        "unique_counts": {k: len(v) for k, v in uniques.items()},
        "distinct_port_types": sorted(uniques.get("Port_Type", set())),
        "distinct_zip_codes": sorted(uniques.get("Zip_Postal_Code", set())),
        "station_operator_prefixes": dict(operators.most_common()),
        "missing_values_per_column": missing_counts,
        "duplicates": {
            "exact_rows_excluding_ObjectId2": exact_duplicates_excl_oid2,
            "matching_station_start_end_energy": session_duplicates,
        },
        "energy_kwh_audit": {
            "zero_energy_sessions": zero_energy_rows,
            "negative_energy_sessions": negative_energy_rows,
            "non_numeric_or_missing": invalid_energy_rows,
            "total_kwh": round(energy_sum, 4) if energy_valid_count else None,
            "min_kwh": energy_min,
            "max_kwh": energy_max,
            "mean_kwh": round(energy_sum / energy_valid_count, 4) if energy_valid_count else None,
        },
    }

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    with AUDIT_JSON_PATH.open("w", encoding="utf-8") as f:
        json.dump(audit, f, indent=2)

    print("\n================ STAGE 1 DATASET AUDIT SUMMARY ================")
    print(f"Verification Engine:     {verification_engine}")
    print(f"Rows:                    {audit['rows']:,}")
    print(f"Columns:                 {audit['columns']}")
    print(f"Column Names:            {fieldnames}")
    print(f"Start Date Range:        {min_start_str}  ->  {max_start_str}")
    print(f"Unique Stations:         {audit['unique_counts'].get('Station_Name', 0)}")
    print(f"Unique Addresses:        {audit['unique_counts'].get('Address', 0)}")
    print(f"Unique Port Types:       {audit['unique_counts'].get('Port_Type', 0)} {audit['distinct_port_types']}")
    print(f"US-format timestamps:    {us_slash_count:,}")
    print(f"ISO-format timestamps:   {iso_dash_count:,}")
    print(f"Zero-energy sessions:    {zero_energy_rows:,}")
    print(f"Negative-energy rows:    {negative_energy_rows:,}")
    print(f"Total Energy (kWh):      {audit['energy_kwh_audit']['total_kwh']:,}")
    print(f"Mean Energy (kWh):       {audit['energy_kwh_audit']['mean_kwh']}")
    print(f"Null End_Date___Time:    {missing_counts.get('End_Date___Time', 0):,}")
    print(f"Missing Values (all):    { {k: v for k, v in missing_counts.items() if v > 0} }")
    print(f"Exact dupes (excl OID2): {exact_duplicates_excl_oid2:,}")
    print(f"Session-key duplicates:  {session_duplicates:,}")
    print(f"Audit JSON saved to:     {AUDIT_JSON_PATH}")
    print("===============================================================\n")
    return audit


def main() -> None:
    try:
        if RAW_CSV_PATH.exists() and RAW_CSV_PATH.stat().st_size > 0:
            print(f"Found existing raw dataset: {RAW_CSV_PATH}")
            print("Skipping download to preserve raw data. Delete the file if you want a fresh download.")
        else:
            oid_field, schema = get_remote_schema()
            fieldnames = [f["name"] for f in schema]
            expected_count = get_remote_record_count()
            object_ids = get_remote_object_ids()
            print(f"Official FeatureServer reported count: {expected_count:,} rows ({len(object_ids):,} IDs)")
            print(f"ObjectID field: {oid_field} | min={object_ids[0]}, max={object_ids[-1]}")
            print(f"Official FeatureServer fields ({len(fieldnames)}): {fieldnames}")
            downloaded = download_all_records(oid_field, object_ids, fieldnames)
            print(f"Download complete: {downloaded:,} rows saved ({RAW_CSV_PATH.stat().st_size:,} bytes).")
            if downloaded != expected_count:
                print(
                    f"WARNING: Downloaded count ({downloaded:,}) differs from reported count ({expected_count:,})!"
                )

        inspect_csv(RAW_CSV_PATH)
    except KeyboardInterrupt:
        print("\nInterrupted by user. Any partial .tmp file was not promoted to the raw CSV.")
        sys.exit(130)
    except Exception as exc:
        print(f"\nERROR: {exc}")
        sys.exit(1)


if __name__ == "__main__":
    main()
