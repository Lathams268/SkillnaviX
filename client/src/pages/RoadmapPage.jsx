import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Lock,
  Unlock,
  CheckCircle2,
  BookOpen,
  Calculator,
  AlertCircle,
  History
} from 'lucide-react';
import { api } from '../api.js';

export function RoadmapPage() {
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/roadmap'), api.get('/tests/history')])
      .then(([rmData, histData]) => {
        if (!active) return;
        setRoadmap(rmData.roadmap);
        setHistory(histData.attempts || []);
      })
      .catch((err) => {
        if (!active) return;
        if (err.code === 'NO_SUBJECT_SELECTED') {
          navigate('/subjects', { replace: true });
          return;
        }
        setError(err.message || 'Unable to load roadmap.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  if (loading) {
    return (
      <div className="container">
        <div className="card">Loading your roadmap...</div>
      </div>
    );
  }

  if (error || !roadmap) {
    return (
      <div className="container">
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error || 'Roadmap unavailable.'}</span>
        </div>
        <Link to="/subjects" className="btn btn-primary">
          Choose a Subject
        </Link>
      </div>
    );
  }

  const { subject, progressSummary, aptitudeGate, levels } = roadmap;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">
            {subject.category === 'domain' ? 'Domain Track' : 'Core Subject'}
          </span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            {subject.name} Learning Roadmap
          </h1>
          <p className="page-subtitle">{subject.description}</p>
        </div>
        <Link to="/subjects" className="btn btn-secondary">
          Switch Subject
        </Link>
      </div>

      {/* Overall progress card */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <strong>
            Track Progress: {progressSummary.passedChapters} / {progressSummary.totalChapters} Chapters Passed
          </strong>
          <span className="badge badge-primary">{progressSummary.completionPercentage}% Complete</span>
        </div>
        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{ width: `${progressSummary.completionPercentage}%` }}
          />
        </div>
        {progressSummary.totalChapters === 0 && (
          <p style={{ marginTop: '0.75rem', marginBottom: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Sample Phase 1 chapters and question banks are seeded for <strong>Python</strong>. Switch to Python to experience the full Basic → Intermediate → Advanced → Maths Aptitude flow.
          </p>
        )}
      </div>

      {/* Levels & Chapters */}
      {levels.map((lvl) => (
        <section key={lvl.id} className="card level-section">
          <div className="level-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
                  Level {lvl.levelOrder}: {lvl.name}
                </h2>
                {lvl.isCompleted ? (
                  <span className="badge badge-success">
                    <CheckCircle2 size={13} /> Completed
                  </span>
                ) : lvl.isUnlocked ? (
                  <span className="badge badge-primary">
                    <Unlock size={13} /> Open
                  </span>
                ) : (
                  <span className="badge badge-muted">
                    <Lock size={13} /> Locked
                  </span>
                )}
              </div>
              <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {lvl.description}
              </p>
            </div>
          </div>

          {lvl.chapters.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No chapters seeded yet for this level in Phase 1.
            </div>
          ) : (
            <div className="chapter-list">
              {lvl.chapters.map((ch) => (
                <div key={ch.id} className={`chapter-row ${!ch.isUnlocked ? 'locked' : ''}`}>
                  <div style={{ flex: 1, minWidth: '240px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong>
                        Chapter {ch.chapterOrder}: {ch.title}
                      </strong>
                      {ch.isPassed ? (
                        <span className="badge badge-success">Passed · Best {ch.bestScore}%</span>
                      ) : ch.isUnlocked ? (
                        <span className="badge badge-warning">Pass Gate: {ch.passPercentage}%</span>
                      ) : (
                        <span className="badge badge-muted">
                          <Lock size={12} /> Locked
                        </span>
                      )}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '0.25rem' }}>
                      {ch.summary}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.35rem' }}>
                      {ch.questionCount} random questions · {Math.round(ch.timeLimitSeconds / 60)} min timer · Attempts: {ch.attemptsUsed}/{ch.maxAttempts}
                    </div>
                  </div>

                  <div>
                    {ch.isUnlocked ? (
                      <Link to={`/learn/${ch.id}`} className="btn btn-primary">
                        <BookOpen size={16} />
                        {ch.isPassed ? 'Review & Retake' : 'Study & Take Test'}
                      </Link>
                    ) : (
                      <button type="button" className="btn btn-secondary" disabled>
                        <Lock size={15} /> Pass Previous Chapter
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ))}

      {/* Maths Aptitude Final Gate */}
      <section className="card" style={{ marginBottom: '1.5rem', borderColor: aptitudeGate.isUnlocked ? '#86efac' : undefined }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calculator size={20} color={aptitudeGate.isUnlocked ? '#059669' : '#64748b'} />
              <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Final Gate: Engineering Maths Aptitude Test</h2>
              {aptitudeGate.isUnlocked ? (
                <span className="badge badge-success">Unlocked</span>
              ) : (
                <span className="badge badge-muted">
                  <Lock size={12} /> Locked
                </span>
              )}
            </div>
            <p style={{ margin: '0.35rem 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Unlocked after passing all chapters in Basic, Intermediate, and Advanced. Timed random questions from the Maths Aptitude bank.
            </p>
            {aptitudeGate.attemptsCount > 0 && (
              <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem', fontWeight: 600 }}>
                Attempts: {aptitudeGate.attemptsCount} · Best Score: {aptitudeGate.bestScore}%
              </p>
            )}
          </div>
          <Link to="/aptitude" className={`btn ${aptitudeGate.isUnlocked ? 'btn-success' : 'btn-secondary'}`}>
            {aptitudeGate.isUnlocked ? 'Open Maths Aptitude Test' : 'View Lock Requirements'}
          </Link>
        </div>
      </section>

      {/* Saved Attempt History */}
      <section className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.9rem' }}>
          <History size={18} />
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Saved Test Attempts</h2>
        </div>

        {history.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            No test attempts recorded yet. Start Chapter 1 above to take your first chapter gate test.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Topic</th>
                  <th>Type</th>
                  <th>Score</th>
                  <th>Outcome</th>
                  <th>Focus Alerts</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map((att) => (
                  <tr key={att.id}>
                    <td>{new Date(att.attemptDate).toLocaleString()}</td>
                    <td>{att.topic}</td>
                    <td>{att.testType === 'aptitude' ? 'Maths Aptitude' : 'Chapter Gate'}</td>
                    <td>
                      <strong>{att.scorePercentage}%</strong> ({att.correctAnswers}/{att.totalQuestions})
                    </td>
                    <td>
                      {att.status === 'in_progress' ? (
                        <span className="badge badge-warning">In Progress</span>
                      ) : att.passed ? (
                        <span className="badge badge-success">Passed</span>
                      ) : (
                        <span className="badge badge-danger">Failed</span>
                      )}
                    </td>
                    <td>{att.tabSwitchCount}</td>
                    <td>
                      {att.status === 'in_progress' ? (
                        <Link to={`/test/${att.id}`}>Resume</Link>
                      ) : (
                        <Link to={`/result/${att.id}`}>View Result</Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
