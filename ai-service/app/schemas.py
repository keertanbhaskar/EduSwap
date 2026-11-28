from pydantic import BaseModel, Field
from typing import List, Optional


class UserProfile(BaseModel):
    """Minimal profile shape the recommender needs. The Node backend sends this
    for the requesting user plus the candidate pool on every /recommend call."""
    id: str
    name: str
    skills_offered: List[str] = Field(default_factory=list)
    skills_wanted: List[str] = Field(default_factory=list)
    languages: List[str] = Field(default_factory=list)
    location: Optional[str] = ""
    experience_years: float = 0
    reputation_score: float = 0
    past_sessions: int = 0


class RecommendRequest(BaseModel):
    requester: UserProfile
    candidates: List[UserProfile]
    top_k: int = 10


class RecommendationItem(BaseModel):
    mentor_id: str
    mentor_name: str
    score: float
    matched_skills: List[str]
    reasons: List[str]


class RecommendResponse(BaseModel):
    recommendations: List[RecommendationItem]
