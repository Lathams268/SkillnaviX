import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  TrendingUp,
  Target,
  Bell,
  AlertCircle,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { api } from '../api.js';
import { ProgressGraphChart, SkillGapChart } from '../components/TrackingCharts.jsx';

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/tracking/dashboard')
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="container">
        <div className="card">Loading your Phase 2 tracking dashboard...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container">
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error || 'Dashboard unavailable.'}</span>
        </div>
      </div>
    );
  }

  const {
    selectedSubject,
    progressSummary,
    nextTopic,
    skillGap,
    progressGraph,
    recentHistory,
    unreadNotificationsCount
  } = data;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Phase 2 · Student Tracking Dashboard</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            {selectedSubject ? `${selectedSubject.name} Progress Overview` : 'Learning & Skill Dashboard'}
          </h1>
          <p className="page-subtitle">
            Track your 0–100 skill scores, role skill gaps, next unlocked topic, and test progress over time.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link to="/notifications" className="btn btn-secondary">
            <Bell size={16} />
            Alerts {unreadNotificationsCount > 0 ? `(${unreadNotificationsCount})` : ''}
          </Link>
          <Link to="/study-plan" className="btn btn-primary">
            Open Study Plan <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid-cards" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Selected Subject
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: '0.35rem' }}>
            {selectedSubject ? selectedSubject.name : 'None selected'}
          </div>
          <div style={{ marginTop: '0.75rem' }}>
            <Link to={selectedSubject ? '/roadmap' : '/subjects'}>
              {selectedSubject ? 'View Roadmap →' : 'Pick a Subject →'}
            </Link>
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Overall Roadmap Progress
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '0.3rem' }}>
            {progressSummary.completionPercentage}%
          </div>
          <div className="progress-bar-track" style={{ marginTop: '0.5rem' }}>
            <div
              className="progress-bar-fill"
              style={{ width: `${progressSummary.completionPercentage}%` }}
            />
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
            {progressSummary.passedChapters} / {progressSummary.totalChapters} chapters passed
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Target Role Readiness
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: '0.35rem' }}>
            {skillGap.averageScore}% avg / {skillGap.averageRequired}% req
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
            {skillGap.targetRole?.name || 'No target role selected'}
          </div>
          <div style={{ marginTop: '0.55rem' }}>
            <Link to="/skill-gap">Inspect Skill Gaps →</Link>
          </div>
        </div>
      </div>

      {/* Next Unlocked Topic */}
      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '250px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Compass size={19} color="#2563eb" />
              <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Next Unlocked Topic</h2>
            </div>
            {nextTopic ? (
              <>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: '0.55rem' }}>
                  {nextTopic.levelName} · Chapter {nextTopic.chapterOrder}: {nextTopic.title}
                </div>
                <p style={{ color: 'var(--text-muted)', margin: '0.3rem 0 0.65rem', fontSize: '0.9rem' }}>
                  {nextTopic.summary}
                </p>
                {nextTopic.youtubeReferences?.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {nextTopic.youtubeReferences.slice(0, 2).map((yt, idx) => (
                      <a
                        key={idx}
                        href={yt.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="badge badge-primary"
                        style={{ textDecoration: 'none' }}
                      >
                        {yt.title} <ExternalLink size={12} />
                      </a>
                    ))}
                  </div>
                )}
              </>
            ) : progressSummary.allLevelsCompleted ? (
              <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                All chapters completed! Proceed to the Engineering Maths Aptitude Test.
              </p>
            ) : (
              <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Pick a seeded subject (like Python) to unlock your next chapter.
              </p>
            )}
          </div>

          <div>
            {nextTopic ? (
              <Link to={`/learn/${nextTopic.id}`} className="btn btn-primary">
                <BookOpen size={16} /> Study &amp; Take Test
              </Link>
            ) : progressSummary.allLevelsCompleted ? (
              <Link to="/aptitude" className="btn btn-success">
                Open Maths Aptitude
              </Link>
            ) : (
              <Link to="/subjects" className="btn btn-secondary">
                Choose Subject
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Skill Gap & Progress Graph */}
      <div className="dashboard-two-col" style={{ marginBottom: '1.5rem' }}>
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Target size={18} color="#dc2626" /> Skill Gap Chart
            </h2>
            <Link to="/skill-gap" style={{ fontSize: '0.88rem' }}>Full View →</Link>
          </div>
          <SkillGapChart items={skillGap.items} />
        </section>

        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <TrendingUp size={18} color="#2563eb" /> Score % Over Time
            </h2>
            <Link to="/progress" style={{ fontSize: '0.88rem' }}>Full Graph →</Link>
          </div>
          <ProgressGraphChart points={progressGraph} />
        </section>
      </div>

      {/* Recent Test History */}
      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.12rem' }}>Recent Test History</h2>
        {recentHistory.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            No completed test attempts yet.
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
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentHistory.map((att) => (
                  <tr key={att.id}>
                    <td>{new Date(att.attemptDate).toLocaleDateString()}</td>
                    <td>
                      {att.chapterTitle || att.topic}{' '}
                      {att.isSample && <span className="badge badge-muted">Sample</span>}
                    </td>
                    <td>{att.testType === 'aptitude' ? 'Maths Aptitude' : 'Chapter Gate'}</td>
                    <td>
                      <strong>{att.scorePercentage}%</strong> ({att.correctAnswers}/{att.totalQuestions})
                    </td>
                    <td>
                      <span className={`badge ${att.passed ? 'badge-success' : 'badge-danger'}`}>
                        {att.passed ? 'Passed' : 'Retry'}
                      </span>
                    </td>
                    <td>
                      <Link to={`/result/${att.id}`}>Result</Link>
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
