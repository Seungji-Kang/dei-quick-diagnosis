import { MANDATORY_RATE, MONTHLY_LEVY_PER_PERSON } from '../constants/employmentConstants';

/**
 * 의무고용 현황을 계산합니다.
 * ⚠️ 임시(프론트 단) 계산입니다. 실제 서비스에서는 백엔드 계산엔진에서
 * 다시 한 번 검증 계산해서, 프론트 값과 서버 값이 항상 일치하도록 해야 합니다.
 *
 * @param {'민간기업'|'공공기관'} companyType
 * @param {number} totalEmployees 상시근로자 수
 * @param {number} disabledEmployees 현재 장애인 근로자 수
 */
export function calculateMandatoryEmployment(companyType, totalEmployees, disabledEmployees) {
  const rate = MANDATORY_RATE[companyType] ?? MANDATORY_RATE['민간기업'];
  const requiredCount = Math.floor(totalEmployees * rate);
  const gap = Math.max(0, requiredCount - disabledEmployees);
  const monthlyLevy = gap * MONTHLY_LEVY_PER_PERSON;
  const annualLevy = monthlyLevy * 12;
  const actualRate = totalEmployees > 0 ? disabledEmployees / totalEmployees : 0;

  return {
    rate,
    actualRate,
    requiredCount,
    gap,
    monthlyLevy,
    annualLevy,
  };
}

export function formatKRW(amount) {
  return `${amount.toLocaleString('ko-KR')}원`;
}
