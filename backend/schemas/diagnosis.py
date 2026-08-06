from typing import List, Literal, Optional
from pydantic import BaseModel


# ── 요청: 프론트 DiagnosisChat이 수집한 답변 ────────────────────────────
class DiagnosisAnswers(BaseModel):
    companyType: Literal["민간기업", "공공기관"]
    industry: str
    totalEmployees: int
    disabledEmployees: int
    facilities: List[str]
    atmosphere: Literal["적극적", "검토 중", "소극적", "잘 모르겠다"]
    difficulty: str
    usedServices: List[str]
    interestedServices: List[str]
    futurePlan: Literal["적극 채용 예정", "검토 중", "계획 없음", "잘 모르겠다"]
    companyName: Optional[str] = "귀사"


# ── 응답: 리포트 1~7번 섹션과 1:1 대응 ──────────────────────────────────
class Overview(BaseModel):
    companyName: str
    diagnosisDate: str
    grade: Literal["A", "B", "C", "D"]
    summary: str
    totalScore: int

class DimensionScore(BaseModel):
    name: str
    score: int


class MandatoryEmployment(BaseModel):
    totalEmployees: int
    disabledEmployees: int
    rate: float
    actualRate: float
    requiredCount: int
    gap: int
    annualLevy: int


class Recommendation(BaseModel):
    category: str
    items: List[str]


class Program(BaseModel):
    name: str
    description: str


class RoadmapItem(BaseModel):
    priority: int
    task: str
    effect: str


class DiagnosisReport(BaseModel):
    overview: Overview
    mandatoryEmployment: MandatoryEmployment
    dimensions: List[DimensionScore]
    issues: List[str]
    recommendations: List[Recommendation]
    matchedPrograms: List[Program]
    roadmap: List[RoadmapItem]
    aiOpinion: str
