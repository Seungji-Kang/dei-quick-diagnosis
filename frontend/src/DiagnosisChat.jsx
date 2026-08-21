import { useEffect, useMemo, useRef, useState } from 'react';
import { QUESTIONS, SECTIONS, TOTAL_QUESTION_COUNT } from './data/questions';
import { calculateMandatoryEmployment, formatKRW } from './utils/calculateEmployment';
import './DiagnosisChat.css';

// 각 스텝(질문)에 "몇 번째 문항인지" 미리 계산해서 붙여둠
// summary 스텝은 문항 번호가 없고, 직전까지 완료된 문항 수를 displayNumber로 가짐
function buildStepMeta() {
  let counter = 0;
  return QUESTIONS.map((q) => {
    if (q.type !== 'summary') {
      counter += 1;
      return { ...q, qNumber: counter, displayNumber: counter };
    }
    return { ...q, qNumber: null, displayNumber: counter };
  });
}

const STEPS = buildStepMeta();

function formatAnswer(step, value) {
  if (Array.isArray(value)) return value.join(', ');
  if (step.type === 'number') return `${value}${step.unit || ''}`;
  return value;
}

export default function DiagnosisChat({ onComplete, onExit }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [multiSelected, setMultiSelected] = useState([]);
  const [textValue, setTextValue] = useState('');
  const [selectedSingle, setSelectedSingle] = useState(null);
  const [finished, setFinished] = useState(false);
  const scrollRef = useRef(null);

  const currentStep = STEPS[stepIndex];

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [stepIndex, finished]);

  useEffect(() => {
    if (finished) onComplete?.(answers);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const summaryResult = useMemo(() => {
    const total = Number(answers.totalEmployees);
    const disabled = Number(answers.disabledEmployees);
    if (!answers.companyType || Number.isNaN(total) || Number.isNaN(disabled)) return null;
    return calculateMandatoryEmployment(answers.companyType, total, disabled);
  }, [answers.companyType, answers.totalEmployees, answers.disabledEmployees]);

  function goBack() {
  if (stepIndex === 0) {
    onExit?.(); // App.jsx에서 view를 'intro'로 바꾸는 콜백
    return;
  }
  
  setTextValue('');
  setMultiSelected([]);
  setSelectedSingle(null);
  setStepIndex((i) => i - 1);
  }

  function advance() {
    setTextValue('');
    setMultiSelected([]);
    setSelectedSingle(null);
    setStepIndex((i) => {
      const next = i + 1;
      if (next >= STEPS.length) setFinished(true);
      return next;
    });
  }

  function commitAnswer(value) {
    setAnswers((prev) => ({ ...prev, [currentStep.id]: value }));
    advance();
  }

  function toggleMulti(option) {
    setMultiSelected((prev) =>
      prev.includes(option) ? prev.filter((o) => o !== option) : [...prev, option]
    );
  }

  function submitText() {
    const val = currentStep.type === 'number' ? Number(textValue) : textValue.trim();
    if (currentStep.type === 'number' && (textValue === '' || Number.isNaN(val))) return;
    if (currentStep.type === 'text' && val === '') return;
    commitAnswer(val);
  }

  const sectionLabel = (sectionId) => SECTIONS.find((s) => s.id === sectionId)?.label ?? '';

  return (
    <div className="diag-page">
      <div className="diag-phone">
        <div className="progress-area">  
          <button className="back-btn" onClick={goBack} aria-label="이전으로">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <div className="progress-top">
            <span className="progress-section-label">{sectionLabel(currentStep?.section)}</span>
            <span className="progress-count">
              {Math.min(currentStep?.displayNumber ?? TOTAL_QUESTION_COUNT, TOTAL_QUESTION_COUNT)}/{TOTAL_QUESTION_COUNT}
            </span>
          </div>
          <div className="progress-track">
            {Array.from({ length: TOTAL_QUESTION_COUNT }).map((_, i) => (
              <div
                key={i}
                className={`progress-seg ${i < (currentStep?.displayNumber ?? TOTAL_QUESTION_COUNT) ? 'filled' : ''}`}
              />
            ))}
          </div>
        </div>

        <div className="wizard-body" ref={scrollRef}>

          {!finished && currentStep?.type !== 'summary' && currentStep && (
            <h2 className="wizard-question">
              {currentStep.question}
            </h2>
            {currentStep.id === 'disabledEmployees' && (
              <p className="wizard-hint">(중증장애인 2배수)</p>
            )}
            </>
          )}
  
          {!finished && currentStep?.type === 'summary' && (
            <SummaryBubble result={summaryResult} companyType={answers.companyType} />
          )}

          {finished && (
            <div className="done-message">
                모든 질문에 답변해주셨어요! 🎉{'\n'}잠시 후 AI가 진단 결과를 정리해드릴게요.
            </div>
          )}
        </div>

        <div className="input-area">
          {finished && <div className="done-box">답변이 모두 저장되었어요</div>}

          {!finished && currentStep?.type === 'single' && (
            <>
              <div className="option-list">
                {currentStep.options.map((opt) => (
                  <button
                    key={opt}
                    className={`option-btn ${selectedSingle === opt ? 'selected' : ''}`}
                    onClick={() => setSelectedSingle(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              <div className="confirm-row">
                <button
                  className="primary-btn"
                  disabled={!selectedSingle}
                  onClick={() => commitAnswer(selectedSingle)}
               >
                  확인
                </button>
              </div>
            </>
          )}

          {!finished && currentStep?.type === 'multi' && (
            <div>
              <div className="option-list">
                {currentStep.options.map((opt) => {
                  const selected = multiSelected.includes(opt);
                  return (
                    <button
                      key={opt}
                      className={`option-btn chip ${selected ? 'selected' : ''}`}
                      onClick={() => toggleMulti(opt)}
                    >
                      <span className="chip-checkbox">{selected ? '✓' : ''}</span>
                      {opt}
                    </button>
                  );
                })}
              </div>
              <div className="confirm-row">
                <button
                  className="primary-btn"
                  disabled={multiSelected.length === 0}
                  onClick={() => commitAnswer(multiSelected)}
                >
                  선택 완료 ({multiSelected.length})
                </button>
              </div>
            </div>
          )}

          {!finished && (currentStep?.type === 'number' || currentStep?.type === 'text') && (
            <div className="text-input-row">
              <input
                type={currentStep.type === 'number' ? 'number' : 'text'}
                value={textValue}
                placeholder={currentStep.type === 'number' ? '숫자를 입력하세요' : currentStep.placeholder}
                onChange={(e) => setTextValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submitText()}
              />
              <button className="send-btn" onClick={submitText} aria-label="전송">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" />
                </svg>
              </button>
            </div>
          )}

          {!finished && currentStep?.type === 'summary' && (
            <button className="primary-btn" onClick={advance}>
              다음 질문으로
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function SummaryBubble({ result, companyType }) {
  if (!result) return <div className="bubble bot">계산 중이에요...</div>;
  return (
    <div className="bubble summary">
      <div className="summary-title">의무고용 현황 요약</div>
      <div className="summary-row">
        <span>기업 유형</span>
        <b>{companyType}</b>
      </div>
      <div className="summary-row">
        <span>의무고용률</span>
        <b>{(result.rate * 100).toFixed(1)}%</b>
      </div>
      <div className="summary-row">
        <span>의무고용인원</span>
        <b>{result.requiredCount}명</b>
      </div>
      <div className="summary-row">
        <span>부족인원</span>
        <b className="summary-gap">{result.gap}명</b>
      </div>
      <div className="summary-row">
        <span>예상 연간 부담금</span>
        <b className="summary-gap">{formatKRW(result.annualLevy)}</b>
      </div>
    </div>
  );
}
