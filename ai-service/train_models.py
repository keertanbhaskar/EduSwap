"""
EduSwap ML Model Trainer
Trains both models:
  1. Toxicity classifier  → data/toxicity_model.joblib
  2. Mentor ranker        → data/ranker_model.joblib

Run:  python train_models.py
"""

import os
import csv
import json
import re
import numpy as np

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
os.makedirs(DATA_DIR, exist_ok=True)
DATASET_PATH = os.path.join(DATA_DIR, "datasets", "davidson_hate_offensive.csv")


# ─────────────────────────────────────────────
# 1. TOXICITY CLASSIFIER
# ─────────────────────────────────────────────

def _read_seed():
    path = os.path.join(DATA_DIR, "toxicity_train.csv")
    with open(path, encoding="utf-8") as f:
        rows = [(r["text"].strip(), int(r["label"])) for r in csv.DictReader(f)]
    return [r for r in rows if r[0]]


def _read_public():
    """Davidson et al. classes: 0 hate, 1 offensive, 2 neither -> 1 toxic, 0 clean."""
    if not os.path.exists(DATASET_PATH):
        from download_dataset import download
        download()  # raises if offline, so we never silently train on the tiny seed file
    with open(DATASET_PATH, encoding="utf-8") as f:
        rows = []
        for r in csv.DictReader(f):
            # drop retweet markers, user handles and links, which the model should not learn
            text = re.sub(r"\bRT\b|@\w+|https?://\S+|&#?\w+;", " ", r["tweet"]).strip()
            if text:
                rows.append((text, 0 if r["class"] == "2" else 1))
    return rows


def train_toxicity_model():
    print("\n── Training Toxicity Classifier ──")

    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    from sklearn.pipeline import Pipeline
    from sklearn.model_selection import train_test_split
    from sklearn.metrics import classification_report
    import joblib

    public, seed = _read_public(), _read_seed()
    texts, labels = zip(*public)
    print(f"  Public dataset: {len(texts)} rows ({sum(labels)} toxic / {len(labels) - sum(labels)} clean)")

    # Hold out 20% of the public data; the seed rows are used for training only
    x_train, x_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.2, random_state=42, stratify=labels
    )
    x_train = list(x_train) + [t for t, _ in seed]
    y_train = list(y_train) + [y for _, y in seed]

    pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=30000, min_df=2,
                                  sublinear_tf=True, strip_accents="unicode")),
        ("clf", LogisticRegression(max_iter=1000, class_weight="balanced")),
    ])
    pipeline.fit(x_train, y_train)

    predicted = (pipeline.predict_proba(list(x_test))[:, 1] > 0.55).astype(int)  # serving threshold
    print(classification_report(y_test, predicted, target_names=["clean", "toxic"], digits=3))
    with open(os.path.join(DATA_DIR, "toxicity_metrics.json"), "w") as f:
        json.dump(classification_report(y_test, predicted, target_names=["clean", "toxic"],
                                        output_dict=True), f, indent=2)

    out = os.path.join(DATA_DIR, "toxicity_model.joblib")
    joblib.dump(pipeline, out)
    print(f"  ✓ Saved → {out}")


# ─────────────────────────────────────────────
# 2. MENTOR RANKER
# ─────────────────────────────────────────────

def generate_ranker_dataset(n: int = 8000, seed: int = 42) -> tuple:
    """
    Generates a realistic synthetic dataset for mentor-student matching.
    Feature vector: [skill_sim, lang_score, location_score,
                     reputation_score, experience_score, history_score]
    Label: probability that the student sends a request / completes a session.
    """
    rng = np.random.default_rng(seed)

    # Raw features
    skill_sim       = rng.beta(2, 2, n)          # 0–1, centered around 0.5
    lang_score      = rng.choice([0.0, 0.5, 1.0], n, p=[0.3, 0.3, 0.4])
    location_score  = rng.choice([0.0, 1.0], n, p=[0.6, 0.4])
    reputation_raw  = rng.beta(5, 2, n)           # skewed high (mentors rated well)
    experience_raw  = rng.beta(2, 5, n)           # skewed low (many newcomers)
    history_raw     = rng.beta(2, 5, n)

    X = np.column_stack([
        skill_sim,
        lang_score,
        location_score,
        reputation_raw,
        experience_raw,
        history_raw,
    ])

    # True weights (domain knowledge)
    w = np.array([0.40, 0.10, 0.08, 0.22, 0.10, 0.10])

    # Non-linear interaction: skill_sim × reputation matters most
    interaction = skill_sim * reputation_raw * 0.15

    # Label = weighted score + interaction + noise, clipped to [0, 1]
    noise = rng.normal(0, 0.04, n)
    y = np.clip(X @ w + interaction + noise, 0.0, 1.0)

    return X, y


def train_ranker_model():
    print("\n── Training Mentor Ranker ──")

    from sklearn.ensemble import GradientBoostingRegressor
    from sklearn.model_selection import train_test_split
    from sklearn.metrics import mean_squared_error
    import joblib

    X, y = generate_ranker_dataset(n=8000)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = GradientBoostingRegressor(
        n_estimators=300,
        max_depth=4,
        learning_rate=0.05,
        subsample=0.8,
        min_samples_leaf=10,
        random_state=42,
    )
    model.fit(X_train, y_train)

    preds = model.predict(X_test)
    rmse = mean_squared_error(y_test, preds) ** 0.5
    print(f"  Test RMSE: {rmse:.4f}")

    features = ["skill_sim", "lang_score", "location_score",
                "reputation_score", "experience_score", "history_score"]
    importances = dict(zip(features, model.feature_importances_.round(3)))
    print(f"  Feature importances: {importances}")

    out = os.path.join(DATA_DIR, "ranker_model.joblib")
    joblib.dump(model, out)
    print(f"  ✓ Saved → {out}")

    # Sanity check
    cases = [
        ([0.95, 1.0, 1.0, 0.95, 0.80, 0.80], "perfect match"),
        ([0.10, 0.0, 0.0, 0.20, 0.05, 0.02], "poor match"),
        ([0.70, 0.5, 0.0, 0.75, 0.50, 0.40], "good match"),
    ]
    for feat, desc in cases:
        score = model.predict([feat])[0]
        print(f"  {desc:20s} → score {score:.3f}")


# ─────────────────────────────────────────────
# Entry point
# ─────────────────────────────────────────────

if __name__ == "__main__":
    train_toxicity_model()
    train_ranker_model()
    print("\n✅ All models trained successfully!\n")
