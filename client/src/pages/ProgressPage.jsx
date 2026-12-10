import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, AlertCircle } from 'lucide-react';
import { api } from '../api.js';
import { ProgressGraphChart } from '../components/TrackingCharts.jsx';

export function ProgressPage() {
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
        if (active) setError(err.message || 'Unable to load progress graph.');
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
        <div className="card">Loading score history graph...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container">
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error || 'Progress data unavailable.'}</span>
        </div>
      </div>
    );
  }

  const points = data.progressGraph || [];
  const passedCount = points.filter((p) => p.passed).length;
  const bestScore = points.length ? Math.max(...points.map((p) => p.scorePercentage)) : 0;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Score % Over Time</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Assessment Progress Graph
          </h1>
          <p className="page-subtitle">
            Chronological score % trend across chapter tests and Maths Aptitude attempts (70% pass benchmark shown).
          </p>
        </div>
        <Link to="/dashboard" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      </div>

      <div className="grid-cards" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Completed Attempts</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.25rem' }}>{points.length}</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Passed (70%+)</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.25rem', color: '#059669' }}>
            {passedCount}
          </div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Highest Score</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.25rem' }}>{bestScore}%</div>
        </div>
      </div>

      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <TrendingUp size={19} color="#2563eb" /> Score Percentage Over Time
        </h2>
        <ProgressGraphChart points={points} />
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Chronological Attempts</h2>
        {points.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>No completed test attempts yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Topic</th>
                  <th>Type</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {points.map((pt, idx) => (
                  <tr key={pt.attemptId}>
                    <td>{idx + 1}</td>
                    <td>{new Date(pt.date).toLocaleString()}</td>
                    <td>{pt.topic}</td>
                    <td>{pt.testType === 'aptitude' ? 'Maths Aptitude' : 'Chapter Gate'}</td>
                    <td>
                      <strong>{pt.scorePercentage}%</strong>
                    </td>
                    <td>
                      <span className={`badge ${pt.passed ? 'badge-success' : 'badge-danger'}`}>
                        {pt.passed ? 'Passed' : 'Failed'}
                      </span>
                    </td>
                    <td>
                      <Link to={`/result/${pt.attemptId}`}>View Result</Link>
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
