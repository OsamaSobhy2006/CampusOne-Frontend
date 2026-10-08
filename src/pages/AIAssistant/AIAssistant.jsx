import { useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Send,
  Sparkles,
} from 'lucide-react';
import './AIAssistant.css';

const suggestedQuestions = [
  'When is the registration period?',
  'How can I join a student club?',
  'Where is the library located?',
  'What are the campus services?',
  'How can I contact the security team?',
];

const dummyReplies = [
  'The registration period usually opens before the beginning of the academic semester. You can check the university announcements for the exact dates.',
  'You can join a student club by visiting the Clubs section and choosing the club you are interested in. You can then submit a join request.',
  'The university library is located in the Main Building. You can find its exact location through the Campus Map.',
  'CampusOne provides several services including the library, student clubs, study groups, lost and found, marketplace, emergency services, and university support.',
  'You can contact the security team through the Emergency / SOS section or use the emergency contacts available there.',
];

const initialMessages = [
  {
    id: 1,
    sender: 'ai',
    text: (
      <>
        <strong>
          Hello Eman!
        </strong>
        <br />
        I'm CampusOne AI, your university assistant.
        <br />
        How can I help you today?
      </>
    ),
  },
  {
    id: 2,
    sender: 'user',
    text: 'Can you tell me the exam room for Database?',
  },
  {
    id: 3,
    sender: 'ai',
    type: 'exam',
    text: (
      <>
        Sure! Here's the information about the Database exam:
      </>
    ),
    exam: {
      date: 'Sunday, Sep 28, 2025',
      time: '10:00 AM – 12:00 PM',
      room: 'Computer Lab 3 (Main Building)',
    },
  },
];

function AIAssistant() {
  const [messages, setMessages] =
    useState(initialMessages);

  const [message, setMessage] =
    useState('');

  const [isTyping, setIsTyping] =
    useState(false);

  const sendMessage = (text = message) => {
    const trimmedMessage =
      text.trim();

    if (!trimmedMessage || isTyping) {
      return;
    }

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: trimmedMessage,
    };

    setMessages((current) => [
      ...current,
      userMessage,
    ]);

    setMessage('');
    setIsTyping(true);

    setTimeout(() => {
      const replyIndex =
        Math.floor(
          Math.random() *
            dummyReplies.length
        );

      const aiMessage = {
        id: Date.now() + 1,
        sender: 'ai',
        text: dummyReplies[replyIndex],
      };

      setMessages((current) => [
        ...current,
        aiMessage,
      ]);

      setIsTyping(false);
    }, 1000);
  };

  const handleKeyDown = (event) => {
    if (
      event.key === 'Enter' &&
      !event.shiftKey
    ) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="ai-assistant-page">
      <div className="ai-assistant-header">
        <div className="ai-assistant-icon">
          <Sparkles
            size={32}
            strokeWidth={2}
          />
          <Sparkles
            className="ai-small-sparkle"
            size={13}
            strokeWidth={2}
          />
        </div>

        <div className="ai-assistant-header-text">
          <h1>
            CampusOne AI Assistant
          </h1>

          <h2>
            Your smart assistant, always here to help!
          </h2>

          <p>
            I can answer your questions, help with
            university services, explain academic
            information, and more.
          </p>
        </div>
      </div>

      <div className="ai-assistant-content">
        <div className="ai-chat-card">
          <div className="ai-messages">
            {messages.map((item) => (
              <div
                key={item.id}
                className={`ai-message-row ${
                  item.sender === 'user'
                    ? 'user-message'
                    : 'ai-message'
                }`}
              >
                {item.sender === 'ai' && (
                  <div className="ai-message-avatar">
                    <Sparkles
                      size={17}
                      strokeWidth={2}
                    />
                  </div>
                )}

                <div className="ai-message-content">
                  <div className="ai-message-bubble">
                    {item.text}

                    {item.type ===
                      'exam' &&
                      item.exam && (
                        <div className="exam-info-card">
                          <div className="exam-info-row">
                            <CalendarDays
                              size={18}
                              strokeWidth={1.8}
                            />

                            <strong>
                              Date
                            </strong>

                            <span>
                              {item.exam.date}
                            </span>
                          </div>

                          <div className="exam-info-row">
                            <Clock3
                              size={18}
                              strokeWidth={1.8}
                            />

                            <strong>
                              Time
                            </strong>

                            <span>
                              {item.exam.time}
                            </span>
                          </div>

                          <div className="exam-info-row">
                            <MapPin
                              size={18}
                              strokeWidth={1.8}
                            />

                            <strong>
                              Room
                            </strong>

                            <span>
                              {item.exam.room}
                            </span>
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="ai-message-row ai-message">
                <div className="ai-message-avatar">
                  <Sparkles
                    size={17}
                    strokeWidth={2}
                  />
                </div>

                <div className="ai-message-bubble typing-bubble">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
          </div>

          <div className="ai-input-area">
            <input
              type="text"
              value={message}
              placeholder="Type your message..."
              onChange={(event) =>
                setMessage(
                  event.target.value
                )
              }
              onKeyDown={handleKeyDown}
              disabled={isTyping}
            />

            <button
              type="button"
              className="ai-send-button"
              onClick={() =>
                sendMessage()
              }
              disabled={
                !message.trim() ||
                isTyping
              }
              aria-label="Send message"
            >
              <Send
                size={20}
                strokeWidth={1.8}
              />
            </button>
          </div>
        </div>

        <aside className="suggested-questions">
          <div className="suggested-header">
            <h2>
              Suggested Questions
            </h2>

          </div>

          <div className="suggested-list">
            {suggestedQuestions.map(
              (question) => (
                <button
                  type="button"
                  key={question}
                  className="suggested-question"
                  onClick={() =>
                    sendMessage(
                      question
                    )
                  }
                >
                  <span>
                    {question}
                  </span>

                  <ArrowRight
                    size={14}
                    strokeWidth={1.8}
                  />
                </button>
              )
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default AIAssistant;