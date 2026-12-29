# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 7 CODE HERE BEFORE RUNNING]
"""
youtube_data_collection.py
Part 7 (Steps 7.7 & 7.8): Live public YouTube Data API v3 collector and
TextBlob sentiment analyzer for QORVEX — Intelligence in Every Charge.

Key compliance rules (IMSciences BDA Brief, Pages 12 & 14):
- Reads YOUTUBE_API_KEY from environment variable ONLY (NEVER hardcoded or committed).
- Fetches channel details, 20 videos (links + stats), and video comments.
- Checks HTTP status codes and cleanly skips videos with comments disabled.
- Computes TextBlob polarity (-1 to +1), subjectivity (0 to 1), and labels.
- Saves dated CSV snapshots under data/output/youtube_snapshots/<YYYY-MM-DD>/.
- Exports a 20-comment template for MANUAL labelling by the student (never
  invents manual labels), and provides --compare-manual to calculate agreement.

Usage (WSL Ubuntu 22.04, ~/bda venv):
  export YOUTUBE_API_KEY="YOUR_PRIVATE_KEY"
  python3 scripts/youtube_data_collection.py --channel-id UCxxxxxxxxxxxxxxxxxxxxxx
  # Or discover a channel by topic search:
  python3 scripts/youtube_data_collection.py --search-query "EV charging stations"
  # After manually filling data/output/youtube_snapshots/manual_labels_20_comments.csv:
  python3 scripts/youtube_data_collection.py --compare-manual data/output/youtube_snapshots/manual_labels_20_comments.csv
"""

from __future__ import annotations

import argparse
import csv
import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import requests

API_BASE = "https://www.googleapis.com/youtube/v3"
PROJECT_ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT_ROOT = PROJECT_ROOT / "data" / "output" / "youtube_snapshots"
POWERBI_DATA_DIR = PROJECT_ROOT / "powerbi" / "dashboard_data"


def get_api_key() -> str:
    api_key = os.environ.get("YOUTUBE_API_KEY", "").strip()
    if not api_key:
        raise EnvironmentError(
            "YOUTUBE_API_KEY environment variable is not set.\n"
            "Set it locally (do NOT commit keys to Git):\n"
            '  export YOUTUBE_API_KEY="your-youtube-data-api-v3-key"'
        )
    return api_key


def api_get(endpoint: str, params: Dict[str, Any], timeout: int = 30) -> Tuple[int, Dict[str, Any]]:
    url = f"{API_BASE}/{endpoint}"
    response = requests.get(url, params=params, timeout=timeout)
    try:
        payload = response.json()
    except ValueError:
        payload = {"raw_text": response.text[:500]}
    return response.status_code, payload


def clean_comment_text(text: str) -> str:
    text = text or ""
    text = re.sub(r"http\S+|www\.\S+", " ", text)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def analyze_sentiment(text: str) -> Dict[str, Any]:
    try:
        from textblob import TextBlob
    except ImportError as exc:
        raise ImportError(
            "textblob is required. Install it inside ~/bda (and Windows Python for Power BI): "
            "pip install textblob"
        ) from exc

    cleaned = clean_comment_text(text)
    blob = TextBlob(cleaned)
    polarity = round(float(blob.sentiment.polarity), 4)
    subjectivity = round(float(blob.sentiment.subjectivity), 4)

    if polarity > 0.05:
        sentiment_label = "Positive"
    elif polarity < -0.05:
        sentiment_label = "Negative"
    else:
        sentiment_label = "Neutral"

    if subjectivity >= 0.5:
        subjectivity_label = "Subjective"
    else:
        subjectivity_label = "Objective"

    return {
        "cleaned_text": cleaned,
        "polarity": polarity,
        "subjectivity": subjectivity,
        "sentiment_label": sentiment_label,
        "subjectivity_label": subjectivity_label,
    }


def resolve_channel_id(
    api_key: str,
    channel_id: Optional[str],
    channel_handle: Optional[str],
    search_query: Optional[str],
) -> str:
    if channel_id:
        return channel_id.strip()

    if channel_handle:
        handle = channel_handle.strip().lstrip("@")
        status, data = api_get(
            "channels",
            {"part": "id,snippet", "forHandle": handle, "key": api_key},
        )
        if status == 200 and data.get("items"):
            return data["items"][0]["id"]
        print(f"[WARN] Could not resolve handle @{handle} (HTTP {status}). Falling back to search.")

    query = search_query or "EV charging stations"
    status, data = api_get(
        "search",
        {
            "part": "snippet",
            "q": query,
            "type": "channel",
            "maxResults": 1,
            "key": api_key,
        },
    )
    if status != 200 or not data.get("items"):
        raise RuntimeError(f"Channel search failed (HTTP {status}): {data}")
    return data["items"][0]["snippet"]["channelId"]


def fetch_channel_details(api_key: str, channel_id: str, snapshot_date: str) -> Dict[str, Any]:
    status, data = api_get(
        "channels",
        {"part": "snippet,statistics,contentDetails", "id": channel_id, "key": api_key},
    )
    if status != 200 or not data.get("items"):
        raise RuntimeError(f"Failed to fetch channel {channel_id} (HTTP {status}): {data}")

    item = data["items"][0]
    snippet = item.get("snippet", {})
    stats = item.get("statistics", {})
    uploads_playlist = (
        item.get("contentDetails", {})
        .get("relatedPlaylists", {})
        .get("uploads", "")
    )
    return {
        "snapshot_date": snapshot_date,
        "channel_id": channel_id,
        "channel_title": snippet.get("title", ""),
        "channel_description": clean_comment_text(snippet.get("description", ""))[:500],
        "published_at": snippet.get("publishedAt", ""),
        "country": snippet.get("country", ""),
        "subscriber_count": int(stats.get("subscriberCount", 0) or 0),
        "view_count": int(stats.get("viewCount", 0) or 0),
        "video_count": int(stats.get("videoCount", 0) or 0),
        "uploads_playlist_id": uploads_playlist,
    }


def fetch_latest_video_ids(api_key: str, uploads_playlist_id: str, max_videos: int = 20) -> List[str]:
    video_ids: List[str] = []
    page_token: Optional[str] = None

    while len(video_ids) < max_videos:
        params: Dict[str, Any] = {
            "part": "contentDetails",
            "playlistId": uploads_playlist_id,
            "maxResults": min(50, max_videos - len(video_ids)),
            "key": api_key,
        }
        if page_token:
            params["pageToken"] = page_token

        status, data = api_get("playlistItems", params)
        if status != 200:
            raise RuntimeError(f"Failed to read uploads playlist (HTTP {status}): {data}")

        for item in data.get("items", []):
            vid = item.get("contentDetails", {}).get("videoId")
            if vid:
                video_ids.append(vid)
                if len(video_ids) >= max_videos:
                    break

        page_token = data.get("nextPageToken")
        if not page_token:
            break

    return video_ids


def fetch_video_stats(
    api_key: str,
    video_ids: List[str],
    channel_id: str,
    snapshot_date: str,
) -> List[Dict[str, Any]]:
    if not video_ids:
        return []

    rows: List[Dict[str, Any]] = []
    for i in range(0, len(video_ids), 50):
        batch = video_ids[i : i + 50]
        status, data = api_get(
            "videos",
            {"part": "snippet,statistics", "id": ",".join(batch), "key": api_key},
        )
        if status != 200:
            raise RuntimeError(f"Failed to fetch video stats (HTTP {status}): {data}")

        for item in data.get("items", []):
            snippet = item.get("snippet", {})
            stats = item.get("statistics", {})
            vid = item.get("id", "")
            rows.append(
                {
                    "snapshot_date": snapshot_date,
                    "channel_id": channel_id,
                    "video_id": vid,
                    "video_url": f"https://www.youtube.com/watch?v={vid}",
                    "title": snippet.get("title", ""),
                    "published_at": snippet.get("publishedAt", ""),
                    "view_count": int(stats.get("viewCount", 0) or 0),
                    "like_count": int(stats.get("likeCount", 0) or 0),
                    "comment_count": int(stats.get("commentCount", 0) or 0),
                }
            )
    return rows


def fetch_video_comments(
    api_key: str,
    video_id: str,
    video_title: str,
    snapshot_date: str,
    max_comments: int = 25,
) -> Tuple[List[Dict[str, Any]], bool]:
    """Returns (rows, skipped_disabled)."""
    params = {
        "part": "snippet",
        "videoId": video_id,
        "maxResults": min(100, max_comments),
        "order": "relevance",
        "textFormat": "plainText",
        "key": api_key,
    }
    status, data = api_get("commentThreads", params)

    # Page 14 fix: handle disabled comments gracefully without crashing the pipeline
    if status == 403:
        errors = data.get("error", {}).get("errors", [])
        reasons = [e.get("reason", "") for e in errors]
        if "commentsDisabled" in reasons:
            print(f"  [SKIP] Comments disabled for video {video_id} ({video_title[:45]}).")
            return [], True
        raise RuntimeError(f"HTTP 403 fetching comments for {video_id}: {reasons or data}")
    if status != 200:
        print(f"  [SKIP] HTTP {status} for video {video_id}; skipping comments.")
        return [], True

    rows: List[Dict[str, Any]] = []
    for item in data.get("items", []):
        top = item.get("snippet", {}).get("topLevelComment", {})
        c_snippet = top.get("snippet", {})
        raw_text = c_snippet.get("textDisplay", "")
        scores = analyze_sentiment(raw_text)
        # Privacy note: omit real commenter display names / channel IDs from exported CSVs
        rows.append(
            {
                "snapshot_date": snapshot_date,
                "comment_id": top.get("id", ""),
                "video_id": video_id,
                "video_title": video_title,
                "published_at": c_snippet.get("publishedAt", ""),
                "like_count": int(c_snippet.get("likeCount", 0) or 0),
                "comment_text": scores["cleaned_text"],
                "polarity": scores["polarity"],
                "subjectivity": scores["subjectivity"],
                "sentiment_label": scores["sentiment_label"],
                "subjectivity_label": scores["subjectivity_label"],
            }
        )
    return rows, False


def write_csv(path: Path, rows: List[Dict[str, Any]], fieldnames: List[str]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for row in rows:
            writer.writerow({k: row.get(k, "") for k in fieldnames})


def export_manual_label_template(comments: List[Dict[str, Any]], out_path: Path) -> None:
    if out_path.exists():
        print(f"[INFO] Manual label template already exists at {out_path} (preserving your edits).")
        return
    sample = comments[:20]
    if not sample:
        return
    fieldnames = [
        "comment_id",
        "video_id",
        "comment_text",
        "textblob_polarity",
        "textblob_label",
        "manual_label_FILL_ME",
    ]
    rows = [
        {
            "comment_id": c["comment_id"],
            "video_id": c["video_id"],
            "comment_text": c["comment_text"],
            "textblob_polarity": c["polarity"],
            "textblob_label": c["sentiment_label"],
            "manual_label_FILL_ME": "",
        }
        for c in sample
    ]
    write_csv(out_path, rows, fieldnames)
    print(f"[OK] Saved 20-comment template for MANUAL labelling: {out_path}")


def compare_manual_labels(csv_path: Path) -> None:
    if not csv_path.exists():
        raise FileNotFoundError(f"Manual labels file not found: {csv_path}")

    with csv_path.open("r", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    valid_labels = {"positive", "neutral", "negative"}
    scored: List[Tuple[str, str]] = []
    for row in rows:
        tb = (row.get("textblob_label") or "").strip().lower()
        man = (row.get("manual_label_FILL_ME") or "").strip().lower()
        if tb in valid_labels and man in valid_labels:
            scored.append((tb, man))

    if not scored:
        print(
            "No completed manual labels found yet. Fill the 'manual_label_FILL_ME' column "
            "with Positive, Neutral, or Negative for all 20 comments, then re-run --compare-manual."
        )
        return

    matches = sum(1 for tb, man in scored if tb == man)
    total = len(scored)
    accuracy = (matches / total) * 100.0
    print(f"\n=== TextBlob vs Manual Label Comparison ({total} labelled comments) ===")
    print(f"Exact agreement: {matches} / {total} ({accuracy:.1f}%)")

    matrix: Dict[str, Dict[str, int]] = {
        m: {t: 0 for t in ("positive", "neutral", "negative")}
        for m in ("positive", "neutral", "negative")
    }
    for tb, man in scored:
        matrix[man][tb] += 1

    print("\nRows = Manual Label | Columns = TextBlob Prediction")
    print(f"{'':10s} {'positive':>10s} {'neutral':>10s} {'negative':>10s}")
    for m in ("positive", "neutral", "negative"):
        print(
            f"{m:10s} {matrix[m]['positive']:10d} {matrix[m]['neutral']:10d} {matrix[m]['negative']:10d}"
        )


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="YouTube Data API v3 EV charging snapshot collector")
    parser.add_argument("--channel-id", type=str, default=None, help="Exact YouTube channel ID (UC...)")
    parser.add_argument("--channel-handle", type=str, default=None, help="YouTube handle (e.g., @FullyChargedShow)")
    parser.add_argument("--search-query", type=str, default="EV charging stations", help="Fallback search query")
    parser.add_argument("--max-videos", type=int, default=20, help="Number of videos to collect (required: 20)")
    parser.add_argument("--max-comments-per-video", type=int, default=25, help="Max top-level comments per video")
    parser.add_argument("--compare-manual", type=str, default=None, help="Path to filled 20-comment CSV for scoring")
    return parser.parse_args()


def main() -> None:
    args = parse_args()

    if args.compare_manual:
        compare_manual_labels(Path(args.compare_manual))
        return

    api_key = get_api_key()
    snapshot_date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    run_dir = SNAPSHOT_ROOT / snapshot_date
    run_dir.mkdir(parents=True, exist_ok=True)
    POWERBI_DATA_DIR.mkdir(parents=True, exist_ok=True)

    channel_id = resolve_channel_id(api_key, args.channel_id, args.channel_handle, args.search_query)
    print(f"Snapshot date (UTC): {snapshot_date}")
    print(f"Resolved channel ID: {channel_id}")

    channel_row = fetch_channel_details(api_key, channel_id, snapshot_date)
    print(f"Channel: {channel_row['channel_title']} ({channel_row['video_count']} videos)")

    video_ids = fetch_latest_video_ids(api_key, channel_row["uploads_playlist_id"], max_videos=args.max_videos)
    video_rows = fetch_video_stats(api_key, video_ids, channel_id, snapshot_date)
    print(f"Fetched metadata & stats for {len(video_rows)} videos.")

    all_comments: List[Dict[str, Any]] = []
    skipped_videos = 0
    for vr in video_rows:
        c_rows, skipped = fetch_video_comments(
            api_key,
            vr["video_id"],
            vr["title"],
            snapshot_date,
            max_comments=args.max_comments_per_video,
        )
        if skipped:
            skipped_videos += 1
        all_comments.extend(c_rows)

    channel_fields = [
        "snapshot_date", "channel_id", "channel_title", "channel_description",
        "published_at", "country", "subscriber_count", "view_count", "video_count",
        "uploads_playlist_id",
    ]
    video_fields = [
        "snapshot_date", "channel_id", "video_id", "video_url", "title",
        "published_at", "view_count", "like_count", "comment_count",
    ]
    comment_fields = [
        "snapshot_date", "comment_id", "video_id", "video_title", "published_at",
        "like_count", "comment_text", "polarity", "subjectivity",
        "sentiment_label", "subjectivity_label",
    ]

    write_csv(run_dir / f"youtube_channel_{snapshot_date}.csv", [channel_row], channel_fields)
    write_csv(run_dir / f"youtube_videos_{snapshot_date}.csv", video_rows, video_fields)
    write_csv(run_dir / f"youtube_comments_{snapshot_date}.csv", all_comments, comment_fields)

    # Latest convenience copies for Power BI import (keep dated snapshots untouched!)
    write_csv(POWERBI_DATA_DIR / "youtube_channel_latest.csv", [channel_row], channel_fields)
    write_csv(POWERBI_DATA_DIR / "youtube_videos_latest.csv", video_rows, video_fields)
    write_csv(POWERBI_DATA_DIR / "youtube_comments_latest.csv", all_comments, comment_fields)

    export_manual_label_template(all_comments, SNAPSHOT_ROOT / "manual_labels_20_comments.csv")

    print("\n=== Snapshot Saved Successfully ===")
    print(f"Folder:           {run_dir}")
    print(f"Videos fetched:   {len(video_rows)}")
    print(f"Videos skipped:   {skipped_videos} (comments disabled / unavailable)")
    print(f"Comments scored:  {len(all_comments)}")
    print("Note: Take at least one screenshot showing dated snapshot files & properties.")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
