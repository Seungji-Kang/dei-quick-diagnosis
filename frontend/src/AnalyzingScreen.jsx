import { useEffect, useState } from 'react';
import './AnalyzingScreen.css';

const STEPS = [
  '기업 현황 분석 완료',
  '장애인 의무고용 현황 계산 완료',
  '지원사업 매칭 중...',
  'AI 간편진단서 작성 중...',
];

const STEP_INTERVAL_MS = 750;
const MIN_TOTAL_MS = 3000;

export default function AnalyzingScreen({ onDone }) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();

    const revealTimer = setInterval(() => {
      setVisibleCount((c) => {
        if (c >= STEPS.length) {
          clearInterval(revealTimer);
          return c;
        }
        return c + 1;
      });
    }, STEP_INTERVAL_MS);

    return () => clearInterval(revealTimer);
  }, []);

  useEffect(() => {
    if (visibleCount < STEPS.length) return;
    const elapsed = Date.now();
    // 연출이 실제 작업(추후 API 호출)보다 너무 빨리 끝나 보이지 않도록 최소 노출 시간 보장
    const remaining = Math.max(0, MIN_TOTAL_MS - STEPS.length * STEP_INTERVAL_MS);
    const timer = setTimeout(() => {
      onDone?.();
    }, remaining + 300);
    return () => clearTimeout(timer);
  }, [visibleCount, onDone]);

  return (
    <div className="analyzing-page">
      <div className="analyzing-phone">
        <div className="analyzing-body">
          <div className="analyzing-emoji">🤖</div>
          <div className="analyzing-title">답변을 분석하고 있습니다...</div>
          <div className="analyzing-list">
            {STEPS.map((label, i) => (
              <div key={label} className={`analyzing-item ${i < visibleCount ? 'visible' : ''}`}>
                <span className="analyzing-check">✓</span>
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
