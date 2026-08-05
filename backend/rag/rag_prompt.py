from typing import List, Optional
from pydantic import BaseModel, Field
from langchain_core.prompts import ChatPromptTemplate

from services.llm_opinion import _get_llm
from rag.rag_search import search_chunks


# ── 구조화 출력 스키마 ──────────────────────────────────────────────
class RecommendationOut(BaseModel):
    category: str
    items: List[str]


class ProgramOut(BaseModel):
    name: str
    description: str


class RoadmapItemOut(BaseModel):
    priority: int = Field(
        description="1~3, 3이 가장 우선순위 높음"
    )

    task: str = Field(
        description=(
            "15자 내외의 짧은 명사형. "
            "완결된 문장이 아닌 핵심 키워드만 작성. "
            "예: '적합 직무 발굴', '편의시설 개선', '채용공고 개선'"
        )
    )

    effect: str = Field(
        description=(
            "20자 내외의 간결한 기대효과. "
            "한 문장 이하로 작성. "
            "예: '채용 가능 인력 확대', '직무 적응도 향상'"
        )
    )


class GeneratedSections(BaseModel):
    issues: List[str]
    recommendations: List[RecommendationOut]
    matchedPrograms: List[ProgramOut]
    roadmap: List[RoadmapItemOut]
    aiOpinion: str


def _format_chunks(chunks: list) -> str:
    if not chunks:
        return "(관련 문서를 찾지 못했습니다)"
    lines = []
    for c in chunks:
        lines.append(f"[출처: {c['source']} p.{c['page']}]\n{c['content'].strip()}")
    return "\n\n".join(lines)


_PROMPT = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            "당신은 한국장애인고용공단 소속 장애인 고용 컨설턴트입니다. "
            "아래 '지원제도 문서 발췌'와 '컨설팅 제안서 발췌'에 실제로 나온 내용만 근거로 답변을 작성하세요. "
            "문서에 언급되지 않은 지원제도 이름이나 조건, 금액을 절대 지어내지 마세요. "
            "'이미 계산된 수치'는 그대로만 사용하고 새로운 숫자를 만들지 마세요. "
            "제공된 스키마 형식에 맞춰서만 출력하세요.",
        ),
        (
            "human",
            "[기업 정보]\n"
            "기업유형: {company_type}\n"
            "업종: {industry}\n"
            "조직 분위기: {atmosphere}\n"
            "보유 편의시설: {facilities}\n"
            "애로사항: {difficulty}\n"
            "이용해본 서비스: {used_services}\n"
            "관심 서비스: {interested_services}\n"
            "향후 채용계획: {future_plan}\n\n"
            "[이미 계산된 수치]\n"
            "부족인원: {gap}명\n"
            "예상 연간 부담금: {levy}\n\n"
            "[지원제도 문서 발췌]\n{guides_context}\n\n"
            "[컨설팅 제안서 발췌]\n{proposals_context}\n\n"
            "위 정보를 바탕으로 주요 문제점(issues, 2~4개), 맞춤형 개선방안(recommendations, 3~4개 카테고리), "
            "활용 가능한 지원제도(matchedPrograms, 문서에 실제로 나온 제도만 2~4개), "
            "4. 우선 실행 로드맵(roadmap): 3개, priority는 1~3\n"
            "5. 종합의견(aiOpinion): 3~5문장\n\n"

            "[로드맵 작성 규칙]\n"
            "- task는 15자 내외의 짧은 명사형으로 작성하세요.\n"
            "- task는 완결된 문장이 아니라 핵심 키워드만 작성하세요.\n"
        ),
    ]
)


def generate_rag_sections(answers, mandatory: dict) -> Optional[GeneratedSections]:
    """
    성공하면 GeneratedSections를, LLM이 없거나 검색/생성이 실패하면 None을 반환합니다.
    호출부(report_builder)는 None일 경우 기존 규칙 기반 더미 로직으로 폴백해야 합니다.
    """
    llm = _get_llm()
    if llm is None:
        return None

    guides_query = f"{answers.difficulty} 장애인 고용 지원제도 {' '.join(answers.interestedServices)}"
    proposals_query = (
        f"{answers.companyType} 장애인 고용 개선 방안 "
        f"편의시설:{' '.join(answers.facilities)} 조직분위기:{answers.atmosphere} 애로사항:{answers.difficulty}"
    )

    try:
        guides_chunks = search_chunks(guides_query, category="guides", k=4)
        proposals_chunks = search_chunks(
            proposals_query, category="proposals", sector=answers.companyType, k=4
        )
    except Exception as e:  # noqa: BLE001 - 검색 실패 시 폴백으로 넘어가야 함
        print(f"[rag_prompt] 벡터 검색 실패, 폴백 사용: {e}")
        return None

    try:
        structured_llm = llm.with_structured_output(GeneratedSections)
        chain = _PROMPT | structured_llm
        result = chain.invoke(
            {
                "company_type": answers.companyType,
                "industry": answers.industry,
                "atmosphere": answers.atmosphere,
                "facilities": ", ".join(answers.facilities) or "없음",
                "difficulty": answers.difficulty,
                "used_services": ", ".join(answers.usedServices) or "없음",
                "interested_services": ", ".join(answers.interestedServices) or "없음",
                "future_plan": answers.futurePlan,
                "gap": mandatory["gap"],
                "levy": f"{mandatory['annualLevy']:,}원",
                "guides_context": _format_chunks(guides_chunks),
                "proposals_context": _format_chunks(proposals_chunks),
            }
        )
        return result
    except Exception as e:  # noqa: BLE001 - LLM 실패 시 폴백으로 넘어가야 함
        print(f"[rag_prompt] LLM 생성 실패, 폴백 사용: {e}")
        return None
