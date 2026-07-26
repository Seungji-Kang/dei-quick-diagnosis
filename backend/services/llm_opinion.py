from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

from config import OPENAI_API_KEY, OPENAI_MODEL, OPENAI_BASE_URL

_llm = None


def _get_llm():
    """
    LLM 클라이언트를 지연 생성합니다. API 키가 없으면 None을 반환하고,
    호출부(report_builder)가 이 경우 폴백(템플릿 문장)을 사용하도록 합니다.

    ⚠️ 나중에 Ollama/Qwen으로 교체할 때는 이 함수 안의 ChatOpenAI(...) 생성 부분만
    바꾸면 되고, generate_ai_opinion()의 프롬프트/체인 로직은 그대로 유지됩니다.
    """
    global _llm
    if _llm is not None:
        return _llm
    if not OPENAI_API_KEY:
        return None
    _llm = ChatOpenAI(
        model=OPENAI_MODEL,
        api_key=OPENAI_API_KEY,
        base_url=OPENAI_BASE_URL,  # 학교 API Gateway 등 프록시 사용 시 지정, 없으면 OpenAI 기본 엔드포인트
        # GPT-5.x 계열(추론 특화) 모델은 커스텀 temperature를 지원하지 않는 경우가 많아 기본값 사용
    )
    return _llm


_PROMPT = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            "당신은 장애인 고용 컨설팅 전문가입니다. "
            "아래 '이미 계산된 수치'는 반드시 그대로만 사용하고, 절대 새로운 숫자를 만들어내거나 "
            "주어진 값과 다른 수치를 언급하지 마세요. "
            "기업 담당자에게 전달되는 공식 컨설팅 보고서에 어울리는 정중하고 명료한 문체로, "
            "2~4문장 분량의 종합의견만 작성하세요. 다른 설명이나 서두 없이 본문만 출력하세요.",
        ),
        (
            "human",
            "기업유형: {company_type}\n"
            "상시근로자 수: {total}명\n"
            "장애인 고용인원: {disabled}명\n"
            "의무고용인원: {required}명\n"
            "부족인원: {gap}명\n"
            "예상 연간 부담금: {levy}\n"
            "조직 분위기: {atmosphere}\n"
            "애로사항: {difficulty}\n"
            "주요 문제점: {issues}\n\n"
            "위 정보를 바탕으로 종합의견을 작성해주세요.",
        ),
    ]
)


def generate_ai_opinion(answers, mandatory: dict, issues: list[str], fallback_text: str) -> str:
    """
    성공하면 LLM이 생성한 종합의견을, API 키가 없거나 호출이 실패하면 fallback_text를 반환합니다.
    """
    llm = _get_llm()
    if llm is None:
        return fallback_text

    try:
        chain = _PROMPT | llm
        result = chain.invoke(
            {
                "company_type": answers.companyType,
                "total": answers.totalEmployees,
                "disabled": answers.disabledEmployees,
                "required": mandatory["requiredCount"],
                "gap": mandatory["gap"],
                "levy": f"{mandatory['annualLevy']:,}원",
                "atmosphere": answers.atmosphere,
                "difficulty": answers.difficulty,
                "issues": ", ".join(issues) if issues else "특이사항 없음",
            }
        )
        text = (result.content or "").strip()
        return text if text else fallback_text
    except Exception as e:  # noqa: BLE001 - 데모 중단 방지가 최우선, 실패 시 폴백
        print(f"[llm_opinion] OpenAI 호출 실패, 폴백 문구 사용: {e}")
        return fallback_text
