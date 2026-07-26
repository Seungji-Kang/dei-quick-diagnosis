from fastapi import APIRouter

from schemas.diagnosis import DiagnosisAnswers, DiagnosisReport
from services.report_builder import build_dummy_report

router = APIRouter(prefix="/api/diagnosis", tags=["diagnosis"])


@router.post("", response_model=DiagnosisReport)
def create_diagnosis(answers: DiagnosisAnswers) -> DiagnosisReport:
    """
    프론트(DiagnosisChat)에서 수집한 10문항 답변을 받아 진단 리포트를 생성합니다.

    ⚠️ 지금은 build_dummy_report()가 규칙엔진(의무고용 계산)만 실제로 수행하고,
    문제점/개선방안/지원제도/종합의견은 더미 데이터입니다.
    다음 단계에서 이 함수 내부를 LangChain + FAISS + OpenAI 호출로 교체할 예정입니다.
    """
    return build_dummy_report(answers)
