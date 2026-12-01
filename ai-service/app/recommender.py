"""
Hybrid mentor-recommendation engine.

Pipeline:
1. Semantic skill matching - SBERT embeddings + cosine similarity between the
   requester's `skills_wanted` and each candidate's `skills_offered`. Falls
   back to TF-IDF cosine similarity if sentence-transformers isn't installed
   (keeps the service runnable in constrained/offline environments).
2. Structured feature scoring - language overlap, location match, reputation,
   experience, and past-session history.
3. A trained RandomForestRegressor re-ranks the shortlist using the combined
   feature vector (see train_ranker.py). If no trained model is present yet,
   a deterministic weighted-sum fallback is used so the endpoint always works.
"""
import os
import numpy as np
from typing import List
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.schemas import UserProfile, RecommendationItem

MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "data")
RANKER_PATH = os.path.join(MODEL_DIR, "ranker_model.joblib")

_sbert_model = None


def _get_sbert():
    """Lazily loads the SBERT model so the module import stays fast and the
    service still boots even if the model download fails (e.g. no internet)."""
    global _sbert_model
    if _sbert_model is None:
        try:
            from sentence_transformers import SentenceTransformer
            _sbert_model = SentenceTransformer("all-MiniLM-L6-v2")
        except Exception as e:
            print(f"[recommender] SBERT unavailable ({e}); using TF-IDF fallback")
            _sbert_model = False
    return _sbert_model


def _semantic_similarity(query_terms: List[str], candidate_terms: List[str]) -> float:
    if not query_terms or not candidate_terms:
        return 0.0
    query_text = " ".join(query_terms)
    cand_text = " ".join(candidate_terms)

    model = _get_sbert()
    if model:
        embeddings = model.encode([query_text, cand_text])
        sim = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0]
        return float(sim)

    # TF-IDF fallback
    try:
        vec = TfidfVectorizer().fit([query_text, cand_text])
        tfidf = vec.transform([query_text, cand_text])
        sim = cosine_similarity(tfidf[0], tfidf[1])[0][0]
        return float(sim)
    except ValueError:
        # vocabulary too small / disjoint
        overlap = len(set(query_terms) & set(candidate_terms))
        return overlap / max(len(set(query_terms) | set(candidate_terms)), 1)


def _feature_vector(requester: UserProfile, candidate: UserProfile, skill_sim: float) -> dict:
    lang_overlap = len(set(requester.languages) & set(candidate.languages))
    lang_score = lang_overlap / max(len(requester.languages), 1) if requester.languages else 0.0
    location_score = 1.0 if requester.location and requester.location == candidate.location else 0.0
    reputation_score = candidate.reputation_score / 5.0
    experience_score = min(candidate.experience_years / 10.0, 1.0)
    history_score = min(candidate.past_sessions / 20.0, 1.0)

    return {
        "skill_sim": skill_sim,
        "lang_score": lang_score,
        "location_score": location_score,
        "reputation_score": reputation_score,
        "experience_score": experience_score,
        "history_score": history_score,
    }


# Weighted-sum fallback used when no trained ranker model exists yet.
_WEIGHTS = {
    "skill_sim": 0.45,
    "lang_score": 0.10,
    "location_score": 0.05,
    "reputation_score": 0.20,
    "experience_score": 0.10,
    "history_score": 0.10,
}


def _load_ranker():
    if os.path.exists(RANKER_PATH):
        try:
            import joblib
            model = joblib.load(RANKER_PATH)
            print("[recommender] ✅ Loaded trained ranker model")
            return model
        except Exception as e:
            print(f"[recommender] Could not load trained ranker ({e}); using fallback weights")
    return None


_ranker = None


def score_candidate(requester: UserProfile, candidate: UserProfile) -> tuple[float, List[str], List[str]]:
    matched_skills = [
        s for s in candidate.skills_offered
        if any(s.lower() in w.lower() or w.lower() in s.lower() for w in requester.skills_wanted)
    ]
    skill_sim = _semantic_similarity(requester.skills_wanted, candidate.skills_offered)
    features = _feature_vector(requester, candidate, skill_sim)

    global _ranker
    if _ranker is None:
        _ranker = _load_ranker() or False

    if _ranker:
        X = np.array([[features[k] for k in _WEIGHTS.keys()]])
        score = float(_ranker.predict(X)[0])
    else:
        score = sum(features[k] * w for k, w in _WEIGHTS.items())

    reasons = []
    if matched_skills:
        reasons.append(f"Teaches {', '.join(matched_skills)}, which you want to learn")
    if features["reputation_score"] > 0.8:
        reasons.append("Highly rated by past students")
    if features["lang_score"] > 0:
        reasons.append("Shares a common language with you")
    if features["location_score"] > 0:
        reasons.append("Located near you")
    if features["history_score"] > 0.3:
        reasons.append("Experienced mentor with many completed sessions")

    return score, matched_skills, reasons


def recommend(requester: UserProfile, candidates: List[UserProfile], top_k: int = 10) -> List[RecommendationItem]:
    results = []
    for candidate in candidates:
        if candidate.id == requester.id:
            continue
        score, matched_skills, reasons = score_candidate(requester, candidate)
        results.append(
            RecommendationItem(
                mentor_id=candidate.id,
                mentor_name=candidate.name,
                score=round(float(score), 4),
                matched_skills=matched_skills,
                reasons=reasons or ["General profile match"],
            )
        )
    results.sort(key=lambda r: r.score, reverse=True)
    return results[:top_k]
