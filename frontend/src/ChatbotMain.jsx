import characterImg from './assets/character.png';
import './ChatbotMain.css';

const SUGGESTED_QUESTIONS = [
  { q: '우리 회사 장애인 고용 부담금이 얼마나 나올까요?', desc: '상시근로자·현재 고용인원 기준으로 바로 계산해드려요' },
  { q: '받을 수 있는 고용장려금이 있는지 알고 싶어요', desc: '기업 조건에 맞는 지원제도를 찾아드려요' },
  { q: '의무고용률 기준이 어떻게 되나요?', desc: '민간·공공 기준을 정확히 안내해드려요' },
];

export default function ChatbotMain({ onStartDiagnosis, onSendMessage }) {
  return (
    <div className="intro-page">
      <div className="intro-deco intro-deco-a" />
      <div className="intro-deco intro-deco-b" />
      <div className="dot-pattern dot-pattern-a" />
      <div className="dot-pattern dot-pattern-b" />

      <div className="intro-shell">
        <div className="intro-left">
          <h1 className="hero-headline">
            <span className="hero-ai">AI</span> 장애인 고용
            <br />
            진단 시스템
          </h1>
          <p className="hero-subtitle">
            우리 회사의 장애인 고용 역량을 5분이면 진단해볼 수 있어요.
            의무고용 현황부터 맞춤 지원제도까지, 대화만으로 확인하세요.
          </p>
        </div>

        <div className="intro-right">
          <div className="mockup-frame">
            <div className="mockup-badge">우리 회사 딱 맞는 진단 결과</div>
            
            <div className="mockup-screen">
              <div className="mockup-sidebar">
                <div className="mockup-grade">B</div>
                <div className="mockup-company">OO주식회사</div>
                <div className="mockup-line short" />
                <div className="mockup-line" />
              </div>
              <div className="mockup-main">
                <div className="mockup-stat-row">
                  <div className="mockup-stat" />
                  <div className="mockup-stat" />
                  <div className="mockup-stat" />
                </div>
                <div className="mockup-bars">
                  <span style={{ height: '38%' }} />
                  <span style={{ height: '64%' }} />
                  <span style={{ height: '48%' }} />
                  <span style={{ height: '80%' }} />
                </div>
              </div>
            </div>
            <div className="mockup-stand" />
          </div>
          <button className="fab-cta" onClick={onStartDiagnosis}>
  <img src={characterImg} className="fab-cta-cat" alt="" />
  <span className="fab-cta-text">
    진단 바로 시작 </span>
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
</button>
        </div>
      </div>

      <div className="intro-shell suggested-shell">
        <div className="section-label">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#FF7F00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3l1.8 4.7L18 9l-4.2 1.3L12 15l-1.8-4.7L6 9l4.2-1.3z" />
          </svg>
          이런 질문도 해보세요
        </div>
        <div className="suggested-grid">
          {SUGGESTED_QUESTIONS.map(({ q, desc }) => (
            <button className="suggested-card" key={q} onClick={() => onSendMessage?.(q)}>
              <div className="suggested-q">{q}</div>
              <div className="suggested-desc">{desc}</div>
              <svg className="suggested-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
