"""Downloads the public training dataset into data/datasets/.

Davidson et al. (2017), "Automated Hate Speech Detection and the Problem of
Offensive Language": about 24.8k labelled tweets.
Source: https://github.com/t-davidson/hate-speech-and-offensive-language
Note: contains offensive language.

Run:  python download_dataset.py
"""
import csv
import io
import os
import urllib.request

URL = ("https://raw.githubusercontent.com/t-davidson/hate-speech-and-offensive-language/"
       "master/data/labeled_data.csv")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "datasets",
                   "davidson_hate_offensive.csv")


def download() -> str:
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with urllib.request.urlopen(URL, timeout=60) as response:
        raw = response.read()
    reader = csv.DictReader(io.StringIO(raw.decode("utf-8")))
    rows = list(reader)
    if not {"tweet", "class"} <= set(reader.fieldnames or []) or len(rows) < 20000:
        raise RuntimeError("Downloaded file does not look like the expected dataset")
    with open(OUT, "wb") as f:
        f.write(raw)
    print(f"Saved {len(rows)} rows to {OUT}")
    return OUT


if __name__ == "__main__":
    download()
