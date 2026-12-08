import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Compass, Calculator } from 'lucide-react';
import { api } from '../api.js';

export function ResultPage() {
  const { attemptId } = useParams();
  const location = useLocation();
  const [data, setData] = useState(location.state || null);
  const [loading, setLoading] = useState(!location.state);
  const [error, setError] = useState('');

  useEffect(() => {
    if (data) return;
    let active = true;
    api
      .get(`/tests/${attemptId}/result`)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load test result.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attemptId, data]);

  if (loading) {
    return (
      <div className="container">
        <div className="card">Loading result...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container">
        <div className="alert alert-error">{error || 'Result not found.'}</div>
        <Link to="/roadmap" className="btn btn-primary">
          Back to Roadmap
        </Link>
      </div>
    );
  }

  const { attempt, breakdown = [], nextUnlockedChapter, aptitudeUnlocked } = data;
  const isChapterTest = attempt.testType === 'chapter';

  return (
    <div className="container">
      <div className="card card-elevated" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className={`badge ${attempt.passed ? 'badge-success' : 'badge-danger'}`}>
              {attempt.passed ? 'PASSED' : 'NOT PASSED'} · Pass Mark {attempt.passMark}%
            </span>
            <h1 className="page-title" style={{ marginTop: '0.5rem' }}>
              {attempt.topic} — Score: {attempt.scorePercentage}%
            </h1>
            <p className="page-subtitle">
              Correct Answers: {attempt.correctAnswers} / {attempt.totalQuestions} · Date:{' '}
              {new Date(attempt.submittedAt || attempt.attemptDate).toLocaleString()} · Tab/Blur Alerts:{' '}
              {attempt.tabSwitchCount}
            </p>
          </div>

          <div style={{ fontSize: '2.2rem' }}>
            {attempt.passed ? (
              <CheckCircle2 size={54} color="#059669" />
            ) : (
              <XCircle size={54} color="#dc2626" />
            )}
          </div>
        </div>

        {isChapterTest && !attempt.passed && (
          <div className="alert alert-warning" style={{ marginTop: '1rem', marginBottom: 0 }}>
            <span>
              You scored below {attempt.passMark}%. The next step remains locked—revise the chapter notes and YouTube references, then retry.
            </span>
          </div>
        )}

        {isChapterTest && attempt.passed && nextUnlockedChapter && (
          <div className="alert alert-success" style={{ marginTop: '1rem', marginBottom: 0 }}>
            <span>
              Next step unlocked: <strong>{nextUnlockedChapter.levelName} — {nextUnlockedChapter.title}</strong>!
            </span>
          </div>
        )}

        {aptitudeUnlocked && (
          <div className="alert alert-success" style={{ marginTop: '1rem', marginBottom: 0 }}>
            <span>
              All levels completed! The <strong>Engineering Maths Aptitude Test</strong> is now unlocked.
            </span>
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.25rem' }}>
          <Link to="/roadmap" className="btn btn-secondary">
            <Compass size={16} /> Back to Roadmap
          </Link>

          {isChapterTest && !attempt.passed && attempt.chapterId && (
            <Link to={`/learn/${attempt.chapterId}`} className="btn btn-primary">
              <RotateCcw size={16} /> Revise Notes & Retry
            </Link>
          )}

          {nextUnlockedChapter && (
            <Link to={`/learn/${nextUnlockedChapter.id}`} className="btn btn-primary">
              Continue to {nextUnlockedChapter.title} <ArrowRight size={16} />
            </Link>
          )}

          {(aptitudeUnlocked || attempt.testType === 'aptitude') && (
            <Link to="/aptitude" className="btn btn-success">
              <Calculator size={16} /> Go to Maths Aptitude
            </Link>
          )}
        </div>
      </div>

      {/* Question Breakdown */}
      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Answer Review</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {breakdown.map((q, idx) => (
            <div
              key={q.id}
              style={{
                border: '1px solid var(--border)',
                borderRadius: '10px',
                padding: '1rem',
                background: q.isCorrect ? '#f0fdf4' : '#fef2f2'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                <strong>
                  Q{idx + 1}. {q.prompt}
                </strong>
                <span className={`badge ${q.isCorrect ? 'badge-success' : 'badge-danger'}`}>
                  {q.isCorrect ? 'Correct' : 'Incorrect'}
                </span>
              </div>
              <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
                <div>
                  Your answer:{' '}
                  <strong>
                    {q.selectedIndex !== null ? q.options[q.selectedIndex] : 'No answer selected'}
                  </strong>
                </div>
                {!q.isCorrect && (
                  <div>
                    Correct answer: <strong>{q.options[q.correctIndex]}</strong>
                  </div>
                )}
                {q.explanation && (
                  <div style={{ color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                    {q.explanation}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
