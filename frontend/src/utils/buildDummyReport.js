// ⚠️ 임시(더미) 리포트 빌더입니다.
// 실제로는 백엔드가 answers를 받아서 계산엔진 + RAG + LLM으로 이 구조를 만들어 반환해야 합니다.
// 지금은 화면(UI) 먼저 검증하기 위해, 프론트에서 answers를 가지고 그럴듯한 더미 리포트를 조립합니다.

import { calculateMandatoryEmployment, formatKRW } from './calculateEmployment';

// TODO: 실제 등급 산정 기준은 별도 논의 필요 (부족인원 비율, 편의시설 수, 조직 분위기 등을 종합해야 함)
// 지금은 부족인원만 보고 단순하게 나누는 자리표시(placeholder) 로직입니다.
function calculateGrade(gap) {
  if (gap <= 0) return 'A';
  if (gap <= 2) return 'B';
  if (gap <= 5) return 'C';
  return 'D';
}

export function buildDummyReport(answers, companyName = '귀사') {
  const total = Number(answers.totalEmployees) || 0;
  const disabled = Number(answers.disabledEmployees) || 0;
  const mandatory = calculateMandatoryEmployment(answers.companyType, total, disabled);
  const grade = calculateGrade(mandatory.gap);

  const facilities = answers.facilities || [];
  const missingFacilityIssue = facilities.includes('해당 없음') || facilities.length === 0;

  // TODO: 실제로는 답변(편의시설, 조직분위기, 애로사항 등)을 기반으로 백엔드가 자동 생성해야 함
  const issues = [
    mandatory.gap > 0 && `의무고용인원 대비 ${mandatory.gap}명이 부족해요`,
    missingFacilityIssue && '장애인 편의시설이 충분히 갖춰져 있지 않아요',
    answers.atmosphere === '소극적' && '장애인 채용에 대한 조직 내 공감대 형성이 필요해요',
    answers.difficulty && `애로사항으로 "${answers.difficulty}"를 말씀해주셨어요`,
  ].filter(Boolean);

  const recommendations = [
    {
      category: '채용 프로세스 개선',
      items: ['제한경쟁채용 도입 검토', '장애인 특별채용 절차 마련'],
    },
    {
      category: '적합 직무 발굴',
      items: ['사무보조/행정지원 직무 재설계', 'IT·재택근무 직무 검토'],
    },
    {
      category: '근무환경 개선',
      items: missingFacilityIssue
        ? ['편의시설(휠체어 경사로, 장애인화장실 등) 우선 확충', '보조공학기기 지원 신청 검토']
        : ['현재 편의시설 유지·보완', '보조공학기기 추가 지원 검토'],
    },
    {
      category: '조직문화 개선',
      items: ['전 직원 대상 장애인 인식개선 교육', '관리자 대상 별도 교육 진행'],
    },
  ];

  // TODO: 실제로는 FAISS 유사도 검색으로 답변(특히 애로사항)과 관련도 높은 제도를 가져와야 함
  const matchedPrograms = [
    { name: '장애인 고용장려금', description: '의무고용률을 초과해 고용한 사업주에게 지급되는 장려금이에요' },
    { name: '보조공학기기 지원', description: '장애인 근로자의 직무 수행을 돕는 기기 구입·대여 비용을 지원해요' },
    { name: '근로지원인 지원', description: '중증장애인의 업무 수행을 보조하는 근로지원인 배치를 지원해요' },
  ];

  const roadmap = [
    { priority: 3, task: '채용공고 개선 및 특별채용 검토', effect: '적합 지원자 증가' },
    { priority: 2, task: '사무보조/IT 직무 재설계', effect: '적합 인재 확보 용이' },
    { priority: 1, task: '전사 인식개선 교육 실시', effect: '조직문화 개선' },
  ];

  // TODO: 실제로는 LangChain + OpenAI가 계산 결과를 근거로 생성해야 함
  const aiOpinion = `귀사는 현재 의무고용 인원이 ${mandatory.gap}명 부족하며, 현 수준이 유지될 경우 연간 약 ${formatKRW(
    mandatory.annualLevy
  )}의 부담금이 발생할 것으로 예상됩니다. 우선 제한경쟁채용 확대와 적합 직무 발굴을 추진하는 것이 효과적이며, 공단의 고용장려금과 보조공학기기 지원사업을 함께 활용하는 것을 권장합니다.`;

  return {
    overview: {
      companyName,
      diagnosisDate: new Date().toISOString().slice(0, 10),
      grade,
      summary: `의무고용 ${mandatory.gap > 0 ? `${mandatory.gap}명 부족` : '기준 충족'} · 예상 부담금 ${formatKRW(
        mandatory.annualLevy
      )}`,
    },
    mandatoryEmployment: {
      totalEmployees: total,
      disabledEmployees: disabled,
      rate: mandatory.rate,
      actualRate: mandatory.actualRate,
      requiredCount: mandatory.requiredCount,
      gap: mandatory.gap,
      annualLevy: mandatory.annualLevy,
    },
    issues,
    recommendations,
    matchedPrograms,
    roadmap,
    aiOpinion,
  };
}
