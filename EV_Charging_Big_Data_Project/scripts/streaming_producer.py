# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 5 CODE HERE BEFORE RUNNING]
"""
scripts/streaming_producer.py
Step 5.1: Sort the REAL Boulder EV dataset by charging start date, split it into
at least 20 chronological CSV batch files (default: 24), and copy them ONE AT A
TIME into an HDFS landing folder for Spark Structured Streaming.

NO KAFKA IS USED (per instructor PDF: CSV-based streaming in HDFS only).

Usage examples:
  1. Prepare 24 local sorted CSV batch files:
       python3 scripts/streaming_producer.py --prepare --batches 24
  2. Stream batches one by one into HDFS (every 5 seconds):
       python3 scripts/streaming_producer.py --send --delay 5
  3. Send just the next single batch (ideal for live instructor demo!):
       python3 scripts/streaming_producer.py --send-one batch_021.csv
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_CSV = PROJECT_ROOT / "data" / "raw" / "boulder_ev_charging_raw.csv"
BATCH_DIR = PROJECT_ROOT / "data" / "streaming"

LINUX_USER = os.environ.get("USER", "yourname")
HDFS_STREAM_DIR = f"/user/{LINUX_USER}/ev_project/streaming_input"

STREAM_COLS = [
    "ObjectId2",
    "Station_Name",
    "Station_Operator",
    "Zip_Postal_Code",
    "Start_Time_Zone",
    "Start_Timestamp_UTC",
    "Duration_Hours_Calc",
    "Energy_kWh",
    "Port_Type",
]


def prepare_batches(num_batches: int, max_rows: int) -> None:
    if num_batches < 20:
        raise ValueError("Instructor requirement: split into AT LEAST 20 CSV files.")
    if not RAW_CSV.exists():
        print(f"ERROR: Raw CSV not found at {RAW_CSV}. Run data_collection.py first.")
        sys.exit(1)

    print(f"Reading raw CSV from {RAW_CSV} ...")
    df = pd.read_csv(RAW_CSV, dtype=str, keep_default_na=False)
    for c in df.columns:
        df[c] = df[c].str.strip()

    # Handle mixed US slash + ISO 2023 timestamps cleanly
    df["Start_dt"] = pd.to_datetime(df["Start_Date___Time"], format="mixed", errors="coerce")
    df["End_dt"] = pd.to_datetime(df["End_Date___Time"], format="mixed", errors="coerce")
    df["Energy_kWh"] = pd.to_numeric(df["Energy__kWh_"], errors="coerce")
    df["Duration_Hours_Calc"] = (df["End_dt"] - df["Start_dt"]).dt.total_seconds() / 3600.0
    df["Station_Operator"] = df["Station_Name"].str.split("/").str[0].str.strip()
    df["Start_Timestamp_UTC"] = df["Start_dt"].dt.strftime("%Y-%m-%d %H:%M:%S")

    # Filter valid rows and sort strictly by charging start timestamp (chronological event time)
    clean = df[
        df["Start_dt"].notna()
        & df["End_dt"].notna()
        & (df["Energy_kWh"] >= 0)
        & (df["Duration_Hours_Calc"] > 0)
        & (df["Duration_Hours_Calc"] <= 48)
    ].sort_values("Start_dt").reset_index(drop=True)

    if max_rows > 0:
        clean = clean.head(max_rows)
        print(f"Using first {len(clean):,} chronologically sorted rows (demo cap).")

    BATCH_DIR.mkdir(parents=True, exist_ok=True)
    for old in BATCH_DIR.glob("batch_*.csv"):
        old.unlink()

    chunks = np.array_split(clean[STREAM_COLS], num_batches)
    for idx, chunk in enumerate(chunks, 1):
        out_file = BATCH_DIR / f"batch_{idx:03d}.csv"
        chunk.to_csv(out_file, index=False, encoding="utf-8")

    print(f"Created {num_batches} sorted CSV batch files in {BATCH_DIR}")
    print(f"First batch: {BATCH_DIR / 'batch_001.csv'} ({len(chunks[0])} rows)")
    print(f"Last batch:  {BATCH_DIR / f'batch_{num_batches:03d}.csv'} ({len(chunks[-1])} rows)")


def ensure_hdfs_dir() -> None:
    subprocess.run(["hdfs", "dfs", "-mkdir", "-p", HDFS_STREAM_DIR], check=True)


def push_file_to_hdfs(local_file: Path) -> None:
    dest = f"{HDFS_STREAM_DIR}/{local_file.name}"
    print(f"Uploading {local_file.name} -> hdfs://localhost:9000{dest}")
    subprocess.run(["hdfs", "dfs", "-put", "-f", str(local_file), dest], check=True)


def send_batches(delay_seconds: float, single_file: str | None) -> None:
    ensure_hdfs_dir()
    if single_file:
        target = BATCH_DIR / single_file
        if not target.exists():
            print(f"ERROR: Batch file not found: {target}")
            sys.exit(1)
        push_file_to_hdfs(target)
        return

    files = sorted(BATCH_DIR.glob("batch_*.csv"))
    if not files:
        print(f"ERROR: No batch CSV files found in {BATCH_DIR}. Run --prepare first.")
        sys.exit(1)

    print(f"Sending {len(files)} CSV batches to {HDFS_STREAM_DIR} (delay={delay_seconds}s)...")
    for idx, fpath in enumerate(files, 1):
        push_file_to_hdfs(fpath)
        if idx < len(files) and delay_seconds > 0:
            time.sleep(delay_seconds)
    print("Finished sending all CSV batches to HDFS.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Prepare and send chronological CSV batches to HDFS.")
    parser.add_argument("--prepare", action="store_true", help="Create sorted CSV batch files locally.")
    parser.add_argument("--batches", type=int, default=24, help="Number of CSV batches (>=20).")
    parser.add_argument("--max-rows", type=int, default=24000, help="Row cap for fast local streaming (0 = all rows).")
    parser.add_argument("--send", action="store_true", help="Copy all prepared batches into HDFS one by one.")
    parser.add_argument("--send-one", type=str, default=None, help="Copy one named batch file into HDFS.")
    parser.add_argument("--delay", type=float, default=5.0, help="Seconds between batch copies.")
    args = parser.parse_args()

    if not (args.prepare or args.send or args.send_one):
        parser.print_help()
        sys.exit(0)

    if args.prepare:
        prepare_batches(args.batches, args.max_rows)
    if args.send or args.send_one:
        send_batches(args.delay, args.send_one)


if __name__ == "__main__":
    main()
