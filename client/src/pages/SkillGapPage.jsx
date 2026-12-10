import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Target, ArrowRight, AlertCircle } from 'lucide-react';
import { api } from '../api.js';
import { SkillGapChart } from '../components/TrackingCharts.jsx';

export function SkillGapPage() {
  const [roles, setRoles] = useState([]);
  const [report, setReport] = useState(null);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/roles'), api.get('/tracking/skill-gaps')])
      .then(([rolesData, gapData]) => {
        if (!active) return;
        setRoles(rolesData.roles || []);
        setReport(gapData);
        if (gapData.targetRole?.id) {
          setSelectedRoleId(String(gapData.targetRole.id));
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load skill gaps.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleRoleChange(e) {
    const roleId = Number(e.target.value);
    setSelectedRoleId(String(roleId));
    setSaving(true);
    setError('');
    try {
      const data = await api.post('/roles/select', { targetRoleId: roleId });
      setReport(data.skillGap);
    } catch (err) {
      setError(err.message || 'Could not update target role.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Skill Gap Analysis · Sample Role Benchmarks</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Skill Scores vs Target Role Requirements
          </h1>
          <p className="page-subtitle">
            Gap = required score minus student score, sorted lowest scores first. Biggest gaps are highlighted in red.
          </p>
        </div>
        <Link to="/study-plan" className="btn btn-primary">
          Go to Study Plan <ArrowRight size={16} />
        </Link>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="card">Loading skill gap analysis...</div>
      ) : (
        <>
          <section className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ minWidth: '240px', flex: 1 }}>
                <label className="form-label" htmlFor="target-role-select">
                  Target Role (Sample Data)
                </label>
                <select
                  id="target-role-select"
                  className="select"
                  value={selectedRoleId}
                  disabled={saving}
                  onChange={handleRoleChange}
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
                {report?.targetRole?.description && (
                  <div className="form-hint">{report.targetRole.description}</div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div className="badge badge-primary" style={{ padding: '0.6rem 0.9rem', fontSize: '0.9rem' }}>
                  Avg Student Score: {report?.averageScore ?? 0}/100
                </div>
                <div className="badge badge-muted" style={{ padding: '0.6rem 0.9rem', fontSize: '0.9rem' }}>
                  Avg Required: {report?.averageRequired ?? 0}/100
                </div>
              </div>
            </div>
          </section>

          <section className="card" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ marginTop: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Target size={19} color="#dc2626" /> Skill Gap Chart
            </h2>
            <SkillGapChart items={report?.items || []} />
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Skill Breakdown (Lowest Scores First)</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Skill</th>
                    <th>Category</th>
                    <th>Student Score</th>
                    <th>Required (Sample)</th>
                    <th>Gap</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(report?.items || []).map((item) => (
                    <tr key={item.skillId}>
                      <td>
                        <strong>{item.skillName}</strong>
                      </td>
                      <td>{item.category}</td>
                      <td>{item.studentScore} / 100</td>
                      <td>{item.requiredScore} / 100</td>
                      <td>
                        <strong style={{ color: item.gap > 0 ? '#dc2626' : '#059669' }}>
                          {item.gap > 0 ? `+${item.gap} needed` : `${item.gap} (met)`}
                        </strong>
                      </td>
                      <td>
                        {item.isBiggestGap ? (
                          <span className="badge badge-danger">Biggest Gap</span>
                        ) : item.gap > 0 ? (
                          <span className="badge badge-warning">Needs Work</span>
                        ) : (
                          <span className="badge badge-success">On Target</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
