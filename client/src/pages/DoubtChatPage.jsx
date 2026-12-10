import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Send,
  Trash2,
  AlertCircle,
  Sparkles,
  BookOpen
} from 'lucide-react';
import { api } from '../api.js';

const STARTER_PROMPTS = [
  'Explain Python lists vs tuples with a short example',
  'How do Python decorators and generators work?',
  'What is the difference between threading and asyncio in Python?',
  'How should I prepare for my next roadmap chapter test?'
];

export function DoubtChatPage() {
  const [messages, setMessages] = useState([]);
  const [scope, setScope] = useState(null);
  const [runtime, setRuntime] = useState(null);
  const [chapterId, setChapterId] = useState('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const bottomRef = useRef(null);

  const loadHistory = useCallback(async () => {
    try {
      const data = await api.get('/chat/messages');
      setMessages(data.messages || []);
      setScope(data.scope || null);
      setRuntime(data.runtime || null);
    } catch (err) {
      setError(err.message || 'Could not load doubt chat history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendQuestion(questionText) {
    const trimmed = String(questionText || '').trim();
    if (!trimmed || sending) return;
    setError('');
    setSending(true);
    try {
      const res = await api.post('/chat/ask', {
        message: trimmed,
        chapterId: chapterId ? Number(chapterId) : null
      });
      setMessages((prev) => [...prev, res.userMessage, res.assistantMessage]);
      setInput('');
    } catch (err) {
      if (err.data?.userMessage && err.data?.assistantMessage) {
        setMessages((prev) => [...prev, err.data.userMessage, err.data.assistantMessage]);
        setInput('');
      }
      setError(err.data?.fallbackMessage || err.message || 'Doubt chat request failed.');
    } finally {
      setSending(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await sendQuestion(input);
  }

  async function handleClear() {
    setError('');
    try {
      await api.delete('/chat/messages');
      setMessages([]);
    } catch (err) {
      setError(err.message || 'Could not clear history.');
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">
            <Sparkles size={13} style={{ marginRight: '0.25rem' }} />
            24/7 AI Doubt Chat · Subject &amp; Roadmap Scoped
          </span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Doubt Chat
          </h1>
          <p className="page-subtitle">
            Ask doubts anytime about{' '}
            <strong>{scope?.subject?.name || 'your enrolled subject'}</strong> and your roadmap chapters.
            Chat history is saved automatically and rate-limited for reliability.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {runtime && (
            <span className={`badge ${runtime.isDemoMode ? 'badge-warning' : 'badge-success'}`}>
              {runtime.modeLabel}
            </span>
          )}
          <Link to="/roadmap" className="btn btn-secondary">
            <BookOpen size={15} /> Open Roadmap
          </Link>
          {messages.length > 0 && (
            <button type="button" className="btn btn-secondary" onClick={handleClear}>
              <Trash2 size={15} /> Clear History
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="alert alert-warning" style={{ marginBottom: '1rem' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="card">
        {/* Optional chapter scope selector */}
        <div
          className="phase4-filter-bar"
          style={{ justifyContent: 'space-between', marginBottom: '1rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <MessageSquare size={18} color="#2563eb" />
            <strong>Scope:</strong>
            <span className="badge badge-primary">{scope?.subject?.name || 'Python'}</span>
            {scope?.nextUnlockedChapter && (
              <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Next chapter: <strong>{scope.nextUnlockedChapter.title}</strong>
              </span>
            )}
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: '230px' }}
            value={chapterId}
            onChange={(e) => setChapterId(e.target.value)}
            aria-label="Focus roadmap chapter"
          >
            <option value="">All chapters in roadmap</option>
            {(scope?.chapters || []).map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.levelName}: {ch.title}
              </option>
            ))}
          </select>
        </div>

        {/* Message thread */}
        <div className="chat-window">
          {loading ? (
            <div style={{ color: 'var(--text-muted)' }}>Loading your saved chat history...</div>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
              <p style={{ marginTop: 0, fontWeight: 600, color: 'var(--text)' }}>
                Ask any doubt about your subjects, roadmap chapters, or study plan.
              </p>
              <div className="phase4-chip-list" style={{ justifyContent: 'center', marginTop: '0.75rem' }}>
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="tab-btn"
                    onClick={() => sendQuestion(prompt)}
                    disabled={sending}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-bubble ${
                  msg.role === 'user'
                    ? 'chat-bubble-user'
                    : msg.isFallback
                      ? 'chat-bubble-assistant chat-bubble-fallback'
                      : 'chat-bubble-assistant'
                }`}
              >
                <div>{msg.content}</div>
                <div className="chat-meta">
                  <span>{msg.role === 'user' ? 'You' : 'SkillnaviX Tutor'}</span>
                  {msg.chapterTitle && <span>· {msg.chapterTitle}</span>}
                  {msg.isFallback && <span>· Safe Fallback</span>}
                  {!msg.inScope && msg.role === 'assistant' && <span>· Out of Scope Guard</span>}
                  <span>· {new Date(msg.createdAt).toLocaleTimeString()}</span>
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.6rem', marginTop: '1rem' }}>
          <input
            className="input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a doubt about your roadmap topic (e.g. How do Python decorators work?)..."
            disabled={sending}
          />
          <button type="submit" className="btn btn-primary" disabled={sending || !input.trim()}>
            <Send size={16} />
            {sending ? 'Thinking...' : 'Ask'}
          </button>
        </form>
      </div>
    </div>
  );
}
