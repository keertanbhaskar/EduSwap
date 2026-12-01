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
import random
import numpy as np

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
os.makedirs(DATA_DIR, exist_ok=True)


# ─────────────────────────────────────────────
# 1. TOXICITY CLASSIFIER
# ─────────────────────────────────────────────

def train_toxicity_model():
    print("\n── Training Toxicity Classifier ──")

    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    from sklearn.pipeline import Pipeline
    from sklearn.model_selection import cross_val_score
    import joblib

    csv_path = os.path.join(DATA_DIR, "toxicity_train.csv")
    if not os.path.exists(csv_path):
        print("  ✗ toxicity_train.csv not found — skipping")
        return

    texts, labels = [], []
    with open(csv_path, encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            text = row.get("text", "").strip()
            label = int(row.get("label", 0))
            if text:
                texts.append(text)
                labels.append(label)

    print(f"  Loaded {len(texts)} samples  "
          f"({labels.count(1)} toxic / {labels.count(0)} clean)")

    pipeline = Pipeline([
        ("tfidf", TfidfVectorizer(
            ngram_range=(1, 2),
            max_features=10000,
            sublinear_tf=True,
            strip_accents="unicode",
            analyzer="word",
        )),
        ("clf", LogisticRegression(
            C=1.0,
            max_iter=1000,
            class_weight="balanced",
            solver="lbfgs",
        )),
    ])

    # 5-fold cross-validation
    scores = cross_val_score(pipeline, texts, labels, cv=5, scoring="f1")
    print(f"  CV F1: {scores.mean():.3f} ± {scores.std():.3f}")

    # Train on full dataset
    pipeline.fit(texts, labels)

    out = os.path.join(DATA_DIR, "toxicity_model.joblib")
    joblib.dump(pipeline, out)
    print(f"  ✓ Saved → {out}")

    # Quick sanity check
    test_cases = [
        ("you are so stupid and worthless", 1),
        ("thanks for the great session today", 0),
        ("kill yourself you idiot", 1),
        ("can we reschedule our meeting", 0),
        ("i hate you get out of here", 1),
        ("i really enjoyed learning from you", 0),
    ]
    correct = 0
    for text, expected in test_cases:
        pred = pipeline.predict([text])[0]
        ok = "✓" if pred == expected else "✗"
        print(f"  {ok}  [{pred}] {text[:55]}")
        if pred == expected:
            correct += 1
    print(f"  Sanity: {correct}/{len(test_cases)} correct")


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
