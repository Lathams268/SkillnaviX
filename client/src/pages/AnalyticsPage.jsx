import { useCallback, useEffect, useState } from 'react';
import { Activity, ShieldCheck, AlertCircle, TrendingDown, CheckCircle2 } from 'lucide-react';
import { api } from '../api.js';

export function AnalyticsPage() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [feedbackSummary, setFeedbackSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    setError('');
    try {
      const [anRes, fbRes] = await Promise.all([
        api.get(`/analytics/overview?days=${days}`),
        api.get('/feedback/summary')
      ]);
      setData(anRes);
      setFeedbackSummary(fbRes);
    } catch (err) {
      setError(err.message || 'Unable to load anonymous usage analytics.');
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Phase 6 · Strictly Anonymous Usage Analytics</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Platform Analytics &amp; Pilot Health
          </h1>
          <p className="page-subtitle">
            Aggregate active student counts, test pass rates, chapter drop-off funnel, and anonymised pilot
            feedback — zero personal data.
          </p>
        </div>

        <select
          className="select"
          style={{ width: 'auto' }}
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
        >
          <option value={7}>Last 7 Days</option>
          <option value={30}>Last 30 Days</option>
          <option value={90}>Last 90 Days</option>
        </select>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {data?.privacyNotice && (
        <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
          <ShieldCheck size={18} />
          <span>{data.privacyNotice}</span>
        </div>
      )}

      {loading ? (
        <div className="card">Loading anonymous analytics...</div>
      ) : data ? (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
              gap: '0.9rem',
              marginBottom: '1.25rem'
            }}
          >
            <div className="card">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Active Students (7d / {days}d)</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>
                {data.activeStudents.activeLast7Days} / {data.activeStudents.activeInWindow}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {data.activeStudents.activeRatePercentage}% of {data.activeStudents.totalVerifiedStudents} students
              </div>
            </div>

            <div className="card">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Overall Test Pass Rate</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--success)' }}>
                {data.testPassRates.overallPassRatePercentage}%
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Avg Score: {data.testPassRates.averageScorePercentage}% ({data.testPassRates.totalAttempts} attempts)
              </div>
            </div>

            <div className="card">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Chapter / Aptitude Pass</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>
                {data.testPassRates.chapterPassRatePercentage}% / {data.testPassRates.aptitudePassRatePercentage}%
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Screenshot flags: {data.testPassRates.screenshotFlaggedAttempts}
              </div>
            </div>

            <div className="card">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Pilot Feedback Rating</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--warning)' }}>
                {data.pilotFeedbackOverview.averageRating || 0} / 5
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {data.pilotFeedbackOverview.totalFeedback} submissions ({data.pilotFeedbackOverview.openCount} open)
              </div>
            </div>
          </div>

          <div className="dashboard-two-col" style={{ marginBottom: '1.25rem' }}>
            {/* Drop-off Funnel */}
            <section className="card">
              <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <TrendingDown size={18} /> Chapter Drop-Off Points
              </h2>
              {data.biggestDropOff && (
                <div className="alert alert-warning" style={{ marginBottom: '0.85rem' }}>
                  <span>
                    Biggest drop-off: <strong>{data.biggestDropOff.title}</strong> (
                    {data.biggestDropOff.dropOffRatePercentage}% did not pass yet)
                  </span>
                </div>
              )}
              <div style={{ overflowX: 'auto' }}>
                <table className="tpo-table">
                  <thead>
                    <tr>
                      <th>Chapter</th>
                      <th>Unlocked</th>
                      <th>Passed</th>
                      <th>Drop-off %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.chapterDropOffs || []).map((ch) => (
                      <tr key={ch.chapterId}>
                        <td>
                          <strong>{ch.title}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{ch.levelName}</div>
                        </td>
                        <td>{ch.unlockedStudents}</td>
                        <td>{ch.passedStudents}</td>
                        <td>
                          <span className={`badge ${ch.dropOffRatePercentage >= 50 ? 'badge-danger' : 'badge-success'}`}>
                            {ch.dropOffRatePercentage}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Funnel & Anonymous Event Counts */}
            <section className="card">
              <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Activity size={18} /> Student Journey Funnel
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.25rem' }}>
                {[
                  { label: 'Verified Students', val: data.funnel.verifiedStudents },
                  { label: 'Selected Subject', val: data.funnel.selectedSubject },
                  { label: 'Passed ≥1 Chapter Test', val: data.funnel.passedAtLeastOneChapter },
                  { label: 'Passed Maths Aptitude', val: data.funnel.passedAptitude }
                ].map((step) => {
                  const pct =
                    data.funnel.verifiedStudents > 0
                      ? Math.round((step.val / data.funnel.verifiedStudents) * 100)
                      : 0;
                  return (
                    <div key={step.label}>
                      <div className="gap-row-header">
                        <strong>{step.label}</strong>
                        <span>
                          {step.val} ({pct}%)
                        </span>
                      </div>
                      <div className="gap-bar-track">
                        <div className="gap-bar-fill" style={{ width: `${pct}%`, background: '#2563eb' }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <h3 style={{ fontSize: '0.98rem', marginBottom: '0.5rem' }}>
                Recent Anonymised Pilot Feedback
              </h3>
              {!feedbackSummary?.recentAnonymised?.length ? (
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  No pilot feedback submitted yet.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {feedbackSummary.recentAnonymised.slice(0, 5).map((fb) => (
                    <div
                      key={fb.id}
                      style={{
                        padding: '0.6rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                        fontSize: '0.85rem'
                      }}
                    >
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                        <span className="badge badge-primary">{fb.category}</span>
                        <span className="badge badge-warning">★ {fb.rating}/5</span>
                        <span className="badge badge-muted">{fb.role}</span>
                      </div>
                      <div>{fb.message}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
