"""
Text moderation — loads the trained TF-IDF + LogisticRegression pipeline
from data/toxicity_model.joblib.  Falls back to a small seed model when
the joblib file is absent (e.g. fresh clone before training).
"""

import os
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

_MODEL_PATH = os.path.join(
    os.path.dirname(__file__), "..", "data", "toxicity_model.joblib"
)

_pipeline = None


def _get_pipeline():
    global _pipeline
    if _pipeline is not None:
        return _pipeline

    if os.path.exists(_MODEL_PATH):
        try:
            _pipeline = joblib.load(_MODEL_PATH)
            print("[moderation] ✅ Loaded trained toxicity model")
            return _pipeline
        except Exception as e:
            print(f"[moderation] ⚠️  Could not load model ({e}), using fallback")

    # ── Fallback: tiny seed model ────────────────────────────────────────────
    _SEED_TOXIC = [
        "you are so stupid and worthless",
        "i hate you get out of here",
        "shut up you moron nobody likes you",
        "you are a disgusting loser",
        "kill yourself you idiot",
        "you are trash and nobody wants you",
        "go to hell you piece of garbage",
    ]
    _SEED_CLEAN = [
        "could you help me understand this python concept",
        "thanks so much for the great session today",
        "can we reschedule our meeting to tomorrow",
        "great explanation i finally understand recursion",
        "i really appreciate your help",
        "looking forward to our next session",
        "your teaching style is very clear",
    ]
    vec = TfidfVectorizer()
    X = vec.fit_transform(_SEED_TOXIC + _SEED_CLEAN)
    y = [1] * len(_SEED_TOXIC) + [0] * len(_SEED_CLEAN)
    clf = LogisticRegression(max_iter=200).fit(X, y)

    # Wrap as a minimal pipeline-like object
    class _SimplePipeline:
        def predict_proba(self, texts):
            return clf.predict_proba(vec.transform(texts))

    _pipeline = _SimplePipeline()
    print("[moderation] ⚠️  Using fallback seed model (run train_models.py for better accuracy)")
    return _pipeline


def moderate_text(text: str) -> dict:
    if not text or not text.strip():
        return {"flagged": False, "score": 0.0, "reason": ""}

    pipeline = _get_pipeline()
    proba = pipeline.predict_proba([text])[0][1]
    flagged = proba > 0.55

    return {
        "flagged": bool(flagged),
        "score": round(float(proba), 4),
        "reason": "toxicity_model" if flagged else "",
    }
