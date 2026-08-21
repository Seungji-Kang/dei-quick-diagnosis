// 진단 질문 스키마
// type: 'single' | 'multi' | 'number' | 'text' | 'summary'
// - single : 버튼 클릭 즉시 답변 전송, 다음 질문으로 자동 이동
// - multi  : 다중 선택, "선택 완료" 버튼을 눌러야 전송됨 (클릭 즉시 전송 X)
// - number : 숫자 입력 + 전송 버튼
// - text   : 자유 입력 + 전송 버튼
// - summary: 사용자 입력을 받지 않는 시스템 메시지 (계산 결과 요약). 진행률(N/10)에는 포함하지 않음.

export const SECTIONS = [
  { id: 'company', label: '기업 현황' },
  { id: 'environment', label: '고용 환경' },
  { id: 'usage', label: '활용 현황' },
];

export const QUESTIONS = [
  {
    id: 'companyType',
    section: 'company',
    type: 'single',
    question: '귀사는 어떤 유형의 기업인가요?',
    options: ['민간기업', '공공기관'],
  },
  {
    id: 'industry',
    section: 'company',
    type: 'text',
    question: '귀사의 업종을 알려주세요.',
    placeholder: '예: 제조업, IT서비스업, 도소매업 등',
  },
  {
    id: 'totalEmployees',
    section: 'company',
    type: 'number',
    question: '현재 상시근로자 수는 몇 명인가요?',
    unit: '명',
  },
  {
    id: 'disabledEmployees',
    section: 'company',
    type: 'number',
    question: '현재 장애인 근로자 수는 몇 명인가요?',
    unit: '명',
  },
  {
    // 4번 질문(장애인 근로자 수) 직후, 계산 결과를 보여주는 요약 스텝
    id: 'mandatorySummary',
    section: 'company',
    type: 'summary',
  },
  {
    id: 'facilities',
    section: 'environment',
    type: 'multi',
    question: '현재 갖추고 있는 장애인 편의시설을 모두 선택해주세요.',
    options: ['엘리베이터', '자동문', '장애인 화장실', '휠체어 경사로', '장애인 주차구역', '해당 없음'],
  },
  {
    id: 'atmosphere',
    section: 'environment',
    type: 'single',
    question: '장애인 채용에 대한 조직 분위기는 어떤가요?',
    options: ['적극적', '검토 중', '소극적', '잘 모르겠다'],
  },
  {
    id: 'difficulty',
    section: 'environment',
    type: 'text',
    question: '장애인 고용 시 가장 큰 어려움은 무엇인가요?',
    placeholder: '자유롭게 입력해주세요',
  },
  {
    id: 'usedServices',
    section: 'usage',
    type: 'multi',
    question: '지금까지 이용해 보신 공단 서비스를 선택해주세요.',
    options: ['고용장려금', '장애인표준사업장지원', '장애인고용시설자금융자', '시설장비무상지원', '컨설팅 연계', '장애인인식개선교육 지원', 'BF 인증', '이용한 적 없음'],
  },
  {
    id: 'interestedServices',
    section: 'usage',
    type: 'multi',
    question: '앞으로 관심 있는 공단 서비스를 선택해주세요.',
    options: ['고용장려금', '장애인표준사업장지원', '장애인고용시설자금융자', '시설장비무상지원', '컨설팅 연계', '장애인인식개선교육 지원', 'BF 인증', '아직 잘 모르겠다'],
  },
  {
    id: 'futurePlan',
    section: 'usage',
    type: 'single',
    question: '향후 장애인 채용 계획이 있으신가요?',
    options: ['적극 채용 예정', '검토 중', '계획 없음', '잘 모르겠다'],
  },
];

// 진행률 표시용 - summary는 실제 '문항'이 아니므로 카운트에서 제외
export const TOTAL_QUESTION_COUNT = QUESTIONS.filter((q) => q.type !== 'summary').length;
