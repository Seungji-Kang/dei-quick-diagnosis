import { useState } from "react";
import questions from "./data/questions";

export default function Conversation() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "안녕하세요. AI 고용이입니다 😊",
    },
    {
      sender: "ai",
      text: "간편진단을 시작하겠습니다.",
    },
    {
      sender: "ai",
      text: questions[0].text,
    },
  ]);

  const [answers, setAnswers] = useState({});
  const [input, setInput] = useState("");
  const [selectedOptions, setSelectedOptions] = useState([]);

  const currentQuestion = questions[currentIndex];

  const nextQuestion = (answer) => {
    const newAnswers = {
      ...answers,
      [currentQuestion.id]: answer,
    };

    setAnswers(newAnswers);

    let newMessages = [
      ...messages,
      {
        sender: "user",
        text: Array.isArray(answer) ? answer.join(", ") : answer,
      },
    ];

    // 기업현황 종료 후 중간 분석
    if (currentQuestion.id === 4) {
      newMessages.push({
        sender: "ai",
        text:
          "입력 내용을 분석했습니다.\n예상 의무고용인원과 부족인원을 계산하고 있습니다...",
      });
    }

    if (currentIndex + 1 < questions.length) {
      newMessages.push({
        sender: "ai",
        text: questions[currentIndex + 1].text,
      });

      setMessages(newMessages);
      setAnswers(newAnswers);
      setCurrentIndex(currentIndex + 1);
      setInput("");
      setSelectedOptions([]);
    } else {
      newMessages.push({
        sender: "ai",
        text:
          "모든 질문이 완료되었습니다.\nAI가 간편진단서를 생성하고 있습니다...",
      });

      setMessages(newMessages);

      console.log(newAnswers);

      // TODO
      // fetch("/diagnosis")
    }
  };

  return (
    <div className="conversation">

      <div className="message-area">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`message ${msg.sender}`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {/* 객관식 */}

      {currentQuestion.type === "select" && (
        <div className="option-area">
          {currentQuestion.options.map((option) => (
            <button
              key={option}
              onClick={() => nextQuestion(option)}
            >
              {option}
            </button>
          ))}
        </div>
      )}

      {/* 다중선택 */}

      {currentQuestion.type === "multi-select" && (
        <>
          <div className="option-area">
            {currentQuestion.options.map((option) => (
              <button
                key={option}
                className={
                  selectedOptions.includes(option)
                    ? "selected"
                    : ""
                }
                onClick={() => {
                  if (selectedOptions.includes(option)) {
                    setSelectedOptions(
                      selectedOptions.filter((v) => v !== option)
                    );
                  } else {
                    setSelectedOptions([
                      ...selectedOptions,
                      option,
                    ]);
                  }
                }}
              >
                {option}
              </button>
            ))}
          </div>

          <button
            onClick={() => nextQuestion(selectedOptions)}
          >
            선택 완료
          </button>
        </>
      )}

      {/* 숫자 */}

      {currentQuestion.type === "number" && (
        <div className="input-area">
          <input
            type="number"
            value={input}
            placeholder={currentQuestion.placeholder}
            onChange={(e) => setInput(e.target.value)}
          />

          <button
            onClick={() => {
              if (input.trim() !== "") {
                nextQuestion(input);
              }
            }}
          >
            전송
          </button>
        </div>
      )}

      {/* 텍스트 */}

      {currentQuestion.type === "text" && (
        <div className="input-area">
          <input
            value={input}
            placeholder={currentQuestion.placeholder}
            onChange={(e) => setInput(e.target.value)}
          />

          <button
            onClick={() => {
              if (input.trim() !== "") {
                nextQuestion(input);
              }
            }}
          >
            전송
          </button>
        </div>
      )}

      {/* 긴 글 */}

      {currentQuestion.type === "textarea" && (
        <div className="input-area">
          <textarea
            rows={4}
            value={input}
            placeholder={currentQuestion.placeholder}
            onChange={(e) => setInput(e.target.value)}
          />

          <button
            onClick={() => {
              if (input.trim() !== "") {
                nextQuestion(input);
              }
            }}
          >
            전송
          </button>
        </div>
      )}
    </div>
  );
}