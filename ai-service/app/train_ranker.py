"""
Trains a RandomForestRegressor to re-rank mentor recommendations, using the
same 6-dimensional feature vector produced by recommender._feature_vector.

In production this trains on real historical outcomes (did the student send
a request? complete the session? rate it highly?) pulled from MongoDB via
the Node API. Here we generate a labeled synthetic dataset that encodes the
same domain assumption (skill match and reputation matter most) purely so
the ranker artifact exists and the pipeline is demonstrably end-to-end for
the IEEE writeup. Swap `generate_synthetic_dataset` for a real feature-store
export before using this in production.

Run: python -m app.train_ranker
"""
import os
import numpy as np
import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error

FEATURES = ["skill_sim", "lang_score", "location_score", "reputation_score", "experience_score", "history_score"]
OUT_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "ranker_model.joblib")


def generate_synthetic_dataset(n=4000, seed=42):
    rng = np.random.default_rng(seed)
    X = rng.uniform(0, 1, size=(n, len(FEATURES)))
    true_weights = np.array([0.45, 0.10, 0.05, 0.20, 0.10, 0.10])
    noise = rng.normal(0, 0.03, size=n)
    y = X @ true_weights + noise
    y = np.clip(y, 0, 1)
    return X, y


def main():
    X, y = generate_synthetic_dataset()
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = RandomForestRegressor(n_estimators=200, max_depth=8, random_state=42)
    model.fit(X_train, y_train)

    preds = model.predict(X_test)
    rmse = mean_squared_error(y_test, preds) ** 0.5
    print(f"[train_ranker] Test RMSE: {rmse:.4f}")
    print(f"[train_ranker] Feature importances: {dict(zip(FEATURES, model.feature_importances_.round(3)))}")

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    joblib.dump(model, OUT_PATH)
    print(f"[train_ranker] Saved model to {OUT_PATH}")


if __name__ == "__main__":
    main()
