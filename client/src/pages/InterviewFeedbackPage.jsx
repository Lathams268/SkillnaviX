import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Award, AlertTriangle, AlertCircle, ArrowLeft } from 'lucide-react';
import { api } from '../api.js';

export function InterviewFeedbackPage() {
  const { interviewId } = useParams();
  const location = useLocation();
  const [interview, setInterview] = useState(location.state || null);
  const [loading, setLoading] = useState(!location.state);
  const [error, setError] = useState('');

  useEffect(() => {
    if (interview) return;
    let active = true;
    api
      .get(`/interviews/${interviewId}`)
      .then((res) => {
        if (active) setInterview(res.interview);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load interview feedback.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [interviewId, interview]);

  if (loading) {
    return (
      <div className="container">
        <div className="card">Loading interview feedback...</div>
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="container">
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error || 'Feedback unavailable.'}</span>
        </div>
        <Link to="/interviews" className="btn btn-primary">Back to Interviews</Link>
      </div>
    );
  }

  const answerMap = new Map((interview.answers || []).map((a) => [a.questionId, a.answerText]));

  return (
    <div className="container">
      <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
        <Link to="/interviews" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to AI Interviews
        </Link>
        <Link to="/study-plan" className="btn btn-primary">
          Open Study Plan
        </Link>
      </div>

      {interview.isDemoMode && (
        <div className="alert alert-warning">
          <AlertTriangle size={18} />
          <div>
            <strong>{interview.modeLabel}</strong> — This saved session used demo mode sample scoring, not a live LLM API key.
          </div>
        </div>
      )}

      <section className="card card-elevated" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className={`badge ${interview.isDemoMode ? 'badge-warning' : 'badge-success'}`}>
              {interview.modeLabel}
            </span>
            <h1 className="page-title" style={{ marginTop: '0.5rem' }}>
              {interview.companyName} — {interview.roleTitle}
            </h1>
            <p className="page-subtitle">
              Completed: {new Date(interview.submittedAt || interview.createdAt).toLocaleString()} · Text-only session (no audio stored)
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Rubric Score</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#2563eb', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Award size={28} /> {interview.totalScore} / {interview.maxScore}
            </div>
          </div>
        </div>
      </section>

      {(interview.evaluations || []).map((ev, idx) => (
        <section key={ev.questionId} className="card" style={{ marginBottom: '1.15rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
            <span className="badge badge-primary">Q{idx + 1} · {ev.skillName}</span>
            <span className={`badge ${ev.score >= 7 ? 'badge-success' : ev.score >= 5 ? 'badge-warning' : 'badge-danger'}`}>
              Score: {ev.score} / 10
            </span>
          </div>

          <h2 style={{ fontSize: '1.06rem', marginTop: 0 }}>{ev.prompt}</h2>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
            <span className="badge badge-muted">Correctness: {ev.correctness}/4</span>
            <span className="badge badge-muted">Clarity: {ev.clarity}/3</span>
            <span className="badge badge-muted">Confidence: {ev.confidence}/3</span>
            <span className="badge badge-muted">Clear English: {ev.clearEnglishScore}/10</span>
          </div>

          <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '8px', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
            <strong>Your Encrypted Answer:</strong>
            <div style={{ marginTop: '0.25rem', whiteSpace: 'pre-wrap' }}>
              {answerMap.get(ev.questionId) || '(empty)'}
            </div>
          </div>

          <div style={{ fontSize: '0.92rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <div>
              <strong>Filler Words:</strong>{' '}
              {ev.fillerWords?.length > 0 ? ev.fillerWords.join(', ') : 'None detected'}
            </div>
            <div>
              <strong>Grammar &amp; English:</strong> {ev.grammarFeedback}
            </div>
            <div>
              <strong>What Was Missing:</strong> {ev.whatWasMissing}
            </div>
            <div style={{ background: '#f0fdf4', padding: '0.75rem', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
              <strong>Model Answer:</strong>
              <div style={{ marginTop: '0.25rem' }}>{ev.modelAnswer}</div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
