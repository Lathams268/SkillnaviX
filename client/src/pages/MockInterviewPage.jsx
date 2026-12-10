import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Send, AlertTriangle, AlertCircle, MessageSquare } from 'lucide-react';
import { api } from '../api.js';

export function MockInterviewPage() {
  const { interviewId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(location.state || null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(!location.state);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (interview) {
      const initial = {};
      (interview.questions || []).forEach((q) => {
        initial[q.id] = '';
      });
      setAnswers((prev) => (Object.keys(prev).length ? prev : initial));
      return;
    }

    let active = true;
    api
      .get(`/interviews/${interviewId}`)
      .then((res) => {
        if (!active) return;
        const loaded = res.interview;
        if (loaded.status === 'submitted') {
          navigate(`/interviews/${interviewId}/feedback`, { replace: true, state: loaded });
          return;
        }
        setInterview(loaded);
        const map = {};
        (loaded.questions || []).forEach((q) => {
          const prevAns = (loaded.answers || []).find((a) => a.questionId === q.id);
          map[q.id] = prevAns?.answerText || '';
        });
        setAnswers(map);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load interview session.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [interviewId, interview, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = (interview.questions || []).map((q) => ({
        questionId: q.id,
        answerText: answers[q.id] || ''
      }));
      const res = await api.post(`/interviews/${interviewId}/submit`, {
        consentGiven: true,
        answers: payload
      });
      navigate(`/interviews/${interviewId}/feedback`, { replace: true, state: res.interview });
    } catch (err) {
      setError(err.message || 'Could not evaluate answers right now. Your text is preserved—please retry.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <div className="card">Loading AI mock interview...</div>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="container">
        <div className="alert alert-error">{error || 'Interview not found.'}</div>
        <Link to="/interviews" className="btn btn-primary">Back to Interviews</Link>
      </div>
    );
  }

  const companyName = interview.company?.name || interview.companyName;
  const roleTitle = interview.role?.title || interview.roleTitle;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">
            AI Practice Questions — Not Real Company Questions · Text Only (No Audio)
          </span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            {companyName} — {roleTitle}
          </h1>
          <p className="page-subtitle">
            Answer all 5 questions in clear English with concrete examples. Scored out of 10 each (correctness, clarity, confidence) plus grammar &amp; filler-word checks.
          </p>
        </div>
        <Link to="/interviews" className="btn btn-secondary">
          Back to Setup
        </Link>
      </div>

      {interview.isDemoMode && (
        <div className="alert alert-warning">
          <AlertTriangle size={18} />
          <strong>{interview.modeLabel}</strong> — Scores and feedback will be generated using offline demo mode.
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {(interview.questions || []).map((q, idx) => (
          <section key={q.id} className="card" style={{ marginBottom: '1.15rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
              <span className="badge badge-primary">Question {idx + 1} of {interview.questions.length}</span>
              <span className="badge badge-muted">{q.skillName}</span>
            </div>

            <h2 style={{ fontSize: '1.08rem', marginTop: 0, marginBottom: '0.4rem' }}>{q.prompt}</h2>
            {q.focusHint && (
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                Tip: {q.focusHint}
              </div>
            )}

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor={`ans-${q.id}`}>
                <MessageSquare size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
                Your Text Answer (encrypted at rest)
              </label>
              <textarea
                id={`ans-${q.id}`}
                className="input"
                rows={4}
                required
                value={answers[q.id] || ''}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder="Type your answer clearly, including how it works and one concrete example..."
              />
            </div>
          </section>
        ))}

        <button type="submit" className="btn btn-success" style={{ padding: '0.85rem 1.5rem' }} disabled={submitting}>
          <Send size={16} />
          {submitting ? 'Evaluating Answers...' : 'Submit Interview for AI Scoring & Feedback'}
        </button>
      </form>
    </div>
  );
}
