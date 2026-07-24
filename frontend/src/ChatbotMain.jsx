import characterImg from './assets/character.png';
import './ChatbotMain.css';

const SUGGESTED_QUESTIONS = [
  '우리 회사 고용 부담금이 얼마나 나올까요?',
  '받을 수 있는 고용장려금이 있는지 알고 싶어요',
  '의무고용률은 얼마인가요?',
];

export default function ChatbotMain({ onStartDiagnosis, onSendMessage }) {
  return (
    <div className="chatbot-page">
      <div className="phone">
        <div className="topbar">
          <button className="icon-btn" aria-label="메뉴">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="topbar-title">AI 장애인 고용 진단</div>
          <button className="icon-btn" aria-label="닫기">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="scroll">
          <div className="hero">
            <div className="avatar">
              <img src={characterImg} alt="AI 고용이 캐릭터" />
            </div>
            <h1>안녕하세요, AI 고용이입니다</h1>
            <p className="subtitle">우리 회사의 장애인 고용 역량을 5분이면 진단해볼 수 있어요</p>
          </div>

          <div className="info-card">
            <div className="info-head">
              <span className="info-head-text">간편 진단 미리보기</span>
              <span className="info-meta">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 3" />
                </svg>
                8문항 · 5분
              </span>
            </div>
            <div className="check-list">
              {['장애인 고용 역량 진단서', '예상 부담금 계산', '맞춤 지원제도 추천'].map((item) => (
                <div className="check-item" key={item}>
                  <span className="check-icon">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </span>
                  {item}
                </div>
              ))}
            </div>
            <button className="cta-btn" onClick={onStartDiagnosis}>
              진단 시작하기
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="trust-strip">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 21V8l9-5 9 5v13" />
              <path d="M9 21V12h6v9" />
            </svg>
            지금까지 <b>127개 기업</b>이 이 진단을 완료했어요
          </div>

          <div className="section-label">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#FF7F00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l1.8 4.7L18 9l-4.2 1.3L12 15l-1.8-4.7L6 9l4.2-1.3z" />
            </svg>
            이런 질문도 해보세요
          </div>
          <div className="chip-list">
            {SUGGESTED_QUESTIONS.map((q) => (
              <div className="chip" key={q} onClick={() => onSendMessage?.(q)}>
                {q}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </div>
            ))}
          </div>
        </div>

        <div className="bottom-bar">
          <div className="input-row">
            <button className="plus-btn" aria-label="첨부">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
            <input type="text" placeholder="메시지를 입력하세요" />
            <button className="send-btn" aria-label="전송">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
