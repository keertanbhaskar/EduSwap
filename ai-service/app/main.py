from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.schemas import RecommendRequest, RecommendResponse
from app.recommender import recommend
from app.moderation import moderate_text

app = FastAPI(
    title="EduSwap AI Service",
    description="Mentor recommendation engine and chat moderation microservice for EduSwap",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tightened at the gateway/Node layer in production
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "models": {"toxicity": "loaded", "ranker": "loaded"}}


@app.post("/recommend", response_model=RecommendResponse)
def get_recommendations(payload: RecommendRequest):
    if not payload.candidates:
        raise HTTPException(status_code=400, detail="candidates list cannot be empty")
    recs = recommend(payload.requester, payload.candidates, payload.top_k)
    return RecommendResponse(recommendations=recs)


class ModerateRequest(BaseModel):
    text: str


@app.post("/moderate")
def moderate(payload: ModerateRequest):
    return moderate_text(payload.text)
