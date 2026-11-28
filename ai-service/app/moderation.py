"""
Lightweight text moderation used by the Node chat service (POST /moderate).
Uses TF-IDF + a small labeled seed set with a LogisticRegression classifier
as a stand-in for a full toxicity model; swap in a fine-tuned transformer
(e.g. unitary/toxic-bert) for production-grade accuracy.
"""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

_SEED_TOXIC = [
    "you are so stupid and worthless",
    "i hate you, get lost idiot",
    "shut up you moron nobody likes you",
    "you are a disgusting loser",
]
_SEED_CLEAN = [
    "could you help me understand this python concept",
    "thanks so much for the great session today",
    "can we reschedule our meeting to tomorrow",
    "great explanation, i finally understand recursion",
]

_vectorizer = TfidfVectorizer()
_X = _vectorizer.fit_transform(_SEED_TOXIC + _SEED_CLEAN)
_y = [1] * len(_SEED_TOXIC) + [0] * len(_SEED_CLEAN)
_clf = LogisticRegression().fit(_X, _y)


def moderate_text(text: str) -> dict:
    if not text or not text.strip():
        return {"flagged": False, "score": 0.0, "reason": ""}
    X = _vectorizer.transform([text])
    proba = _clf.predict_proba(X)[0][1]
    flagged = proba > 0.55
    return {
        "flagged": bool(flagged),
        "score": round(float(proba), 4),
        "reason": "toxicity_model" if flagged else "",
    }
