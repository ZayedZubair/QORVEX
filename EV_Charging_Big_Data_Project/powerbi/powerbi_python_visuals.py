# PART_CODE: [INSERT YOUR INSTRUCTOR-ASSIGNED PART 7 CODE HERE]
"""
powerbi_python_visuals.py
Helper snippets to copy-paste inside Power BI Desktop (Windows Python).

Prerequisite (Instructor PDF Page 14 fix):
  Install these in WINDOWS Python (Command Prompt / PowerShell), NOT only WSL:
    pip install pandas requests textblob matplotlib wordcloud
  Then select that Python executable in:
    Power BI Desktop -> File -> Options -> Python scripting
"""

# ---------------------------------------------------------------------------
# SNIPPET 1: Power BI "Get Data -> Other -> Python script"
# Replace <WINDOWS_PATH> with the copied folder path on Windows.
# ---------------------------------------------------------------------------
r"""
import pandas as pd
from pathlib import Path

data_dir = Path(r"C:\Users\<you>\Documents\ev_powerbi\dashboard_data")
youtube_videos = pd.read_csv(data_dir / "youtube_videos_latest.csv")
youtube_comments = pd.read_csv(data_dir / "youtube_comments_latest.csv")
youtube_channel = pd.read_csv(data_dir / "youtube_channel_latest.csv")
"""

# ---------------------------------------------------------------------------
# SNIPPET 2: Power BI "Python visual" — YouTube Comment Word Cloud (Step 7.8)
# Drag column `comment_text` from `youtube_comments_latest` into Values first.
# ---------------------------------------------------------------------------
"""
import matplotlib.pyplot as plt
from wordcloud import WordCloud, STOPWORDS

custom_stops = set(STOPWORDS).union({
    "ev", "car", "cars", "charging", "charger", "charge",
    "video", "https", "http", "www", "com", "just", "like", "one", "get", "will"
})

text_blob = " ".join(
    dataset["comment_text"].dropna().astype(str).tolist()
).strip()

if not text_blob:
    fig, ax = plt.subplots(figsize=(8, 4))
    ax.text(0.5, 0.5, "No comments available for current filter", ha="center", va="center")
    ax.axis("off")
    plt.show()
else:
    wc = WordCloud(
        width=1000,
        height=500,
        background_color="white",
        colormap="GnBu",
        stopwords=custom_stops,
        max_words=100,
        random_state=42,
    ).generate(text_blob)

    fig, ax = plt.subplots(figsize=(10, 5))
    ax.imshow(wc, interpolation="bilinear")
    ax.axis("off")
    plt.tight_layout(pad=0)
    plt.show()
"""

if __name__ == "__main__":
    print(
        "Copy Snippet 1 into Power BI 'Get Data -> Python script' "
        "and Snippet 2 into a Power BI 'Python visual' for Step 7.8."
    )
