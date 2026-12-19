import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Send, Sparkles } from 'lucide-react';
import { Badge } from '../components/Badge';
import { useApp } from '../context/AppContext';

const SUGGESTED_QUESTIONS = [
  'What are the most requested features?',
  'What problems are customers reporting?',
  'Suggest product improvements',
  'Summarize roadmap and analytics',
];

export const AiAssistantPage: React.FC = () => {
  const {
    chatMessages,
    sendAssistantQuestion,
    resetAssistantChat,
    backendStatus,
  } = useApp();

  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, thinking]);

  const handleSend = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;
    setInput('');
    setThinking(true);
    await sendAssistantQuestion(trimmed);
    setThinking(false);
  };

  const handleReset = async () => {
    if (!window.confirm('Clear conversation history and reset assistant?')) return;
    await resetAssistantChat();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Conversational Product Intelligence Assistant</h2>
          <p className="page-subtitle">
            Ask questions across your customer feedback, feature requests, analytics, and roadmap.
          </p>
        </div>

        <Badge variant={backendStatus.llmMode === 'live' ? 'green' : 'blue'}>
          {backendStatus.llmMode === 'live'
            ? `Live AI (${backendStatus.llmModel})`
            : 'Demo Mode (No API Key)'}
        </Badge>
      </div>

      <div className="chat-layout">
        <div className="chat-header-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} color="#2563eb" />
            <strong>Product Copilot Assistant</strong>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => void handleReset()}
          >
            <RotateCcw size={13} />
            <span>Reset Chat</span>
          </button>
        </div>

        <div className="chat-messages">
          {chatMessages.map((msg) => (
            <div key={msg.id} className={`chat-bubble-row ${msg.sender}`}>
              <div className="chat-bubble">{msg.text}</div>
              <div className="chat-meta">
                {msg.timestamp}
                {msg.isDemo ? ' • Demo Mode' : ''}
              </div>
            </div>
          ))}

          {thinking && (
            <div className="chat-bubble-row assistant">
              <div className="chat-bubble">Analyzing workspace records...</div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="chat-composer">
          <div className="prompt-chips">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                className="pill-btn"
                onClick={() => void handleSend(q)}
              >
                {q}
              </button>
            ))}
          </div>

          <form
            className="chat-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend(input);
            }}
          >
            <input
              type="text"
              className="form-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about customer feedback, requested features, or improvements..."
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!input.trim() || thinking}
            >
              <Send size={14} />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
