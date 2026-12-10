import { useCallback, useEffect, useState } from 'react';
import { Sliders, Sparkles, Unlock, AlertCircle, RotateCcw } from 'lucide-react';
import { api } from '../api.js';

export function SimulatorPage() {
  const [data, setData] = useState(null);
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [targetScore, setTargetScore] = useState(75);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState('');

  const loadBaseline = useCallback(async () => {
    setError('');
    try {
      const res = await api.get('/simulator/baseline');
      setData(res);
      if (res.skills?.length > 0) {
        const dsaOrWeak =
          res.skills.find((s) => s.slug === 'dsa') ||
          res.skills.find((s) => s.score < 70) ||
          res.skills[0];
        setSelectedSkillId(String(dsaOrWeak.skillId));
        setTargetScore(Math.max(75, Math.min(100, dsaOrWeak.score + 30)));
      }
    } catch (err) {
      setError(err.message || 'Could not load simulator baseline.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBaseline();
  }, [loadBaseline]);

  async function handleSimulate(e) {
    e.preventDefault();
    if (!selectedSkillId) return;
    setError('');
    setSimulating(true);
    try {
      const res = await api.post('/simulator/what-if', {
        skillId: Number(selectedSkillId),
        targetScore: Number(targetScore)
      });
      setData(res);
    } catch (err) {
      setError(err.message || 'Simulation failed.');
    } finally {
      setSimulating(false);
    }
  }

  const currentSkill = (data?.skills || []).find(
    (s) => String(s.skillId) === String(selectedSkillId)
  );

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Phase 5 · Career Impact Forecasting</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            What-If Simulator
          </h1>
          <p className="page-subtitle">
            Pick a skill and a target score (e.g. DSA 40 → 75) to preview how your match % changes across
            all target roles, top companies, and live job listings.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="card">Loading your current skills...</div>
      ) : data ? (
        <>
          <section className="card" style={{ marginBottom: '1.25rem' }}>
            <form onSubmit={handleSimulate} className="phase4-filter-bar" style={{ alignItems: 'flex-end' }}>
              <div style={{ flex: '1 1 240px' }}>
                <label className="form-label" htmlFor="sim-skill">
                  Choose Skill to Improve
                </label>
                <select
                  id="sim-skill"
                  className="select"
                  value={selectedSkillId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setSelectedSkillId(nextId);
                    const sk = data.skills.find((s) => String(s.skillId) === nextId);
                    if (sk) setTargetScore(Math.max(75, Math.min(100, sk.score + 25)));
                  }}
                >
                  {(data.skills || []).map((sk) => (
                    <option key={sk.skillId} value={sk.skillId}>
                      {sk.name} (Current: {sk.score}/100)
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ flex: '1 1 240px' }}>
                <label className="form-label" htmlFor="sim-score">
                  Target Score: <strong>{targetScore}/100</strong>{' '}
                  {currentSkill ? `(Current: ${currentSkill.score})` : ''}
                </label>
                <input
                  id="sim-score"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={targetScore}
                  onChange={(e) => setTargetScore(Number(e.target.value))}
                  style={{ width: '100%' }}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={simulating}>
                <Sliders size={16} />
                {simulating ? 'Simulating...' : 'Run Simulation'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={loadBaseline}>
                <RotateCcw size={15} /> Reset
              </button>
            </form>

            {data.appliedAdjustments?.length > 0 && (
              <div className="alert alert-info" style={{ marginTop: '1rem', marginBottom: 0 }}>
                <Sparkles size={18} />
                <span>
                  Simulating{' '}
                  {data.appliedAdjustments.map((a) => (
                    <strong key={a.skillId}>
                      {a.skillName}: {a.beforeScore} → {a.targetScore} ({a.delta >= 0 ? `+${a.delta}` : a.delta})
                    </strong>
                  ))}{' '}
                  (Read-only preview; your actual saved test scores are unchanged.)
                </span>
              </div>
            )}
          </section>

          {/* Unlocked Summary KPIs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '0.9rem',
              marginBottom: '1.25rem'
            }}
          >
            <div className="card">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Newly Unlocked Target Roles</div>
              <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--primary)' }}>
                +{data.summary.unlockedTargetRolesCount}
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Newly Unlocked Companies</div>
              <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--success)' }}>
                +{data.summary.unlockedCompanyRolesCount}
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Newly Unlocked Job Listings</div>
              <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--success)' }}>
                +{data.summary.unlockedJobListingsCount}
              </div>
            </div>
          </div>

          <div className="dashboard-two-col" style={{ marginBottom: '1.25rem' }}>
            {/* Target Roles */}
            <section className="card">
              <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Target Roles Match %</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {data.targetRoles.map((role) => (
                  <div
                    key={role.id}
                    style={{
                      padding: '0.75rem',
                      borderRadius: '10px',
                      border: `1px solid ${role.unlocked ? '#34d399' : 'var(--border)'}`,
                      background: role.unlocked ? '#ecfdf5' : 'var(--surface-muted)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong>{role.name}</strong>
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        {role.unlocked && (
                          <span className="badge badge-success">
                            <Unlock size={12} /> Unlocked!
                          </span>
                        )}
                        <span className="badge badge-primary">
                          {role.beforeMatchPercentage}% → {role.afterMatchPercentage}%
                          {role.deltaPercentage > 0 ? ` (+${role.deltaPercentage}%)` : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Job Listings Unlocked */}
            <section className="card">
              <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Job &amp; Internship Listings</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {data.jobListings.slice(0, 8).map((job) => (
                  <div
                    key={job.id}
                    style={{
                      padding: '0.7rem',
                      borderRadius: '10px',
                      border: `1px solid ${job.unlocked ? '#34d399' : 'var(--border)'}`,
                      background: job.unlocked ? '#ecfdf5' : 'var(--surface-muted)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <div>
                        <strong>{job.title}</strong>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          {job.companyName} · {job.listingType}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        {job.unlocked && (
                          <span className="badge badge-success">
                            <Unlock size={12} /> Unlocked!
                          </span>
                        )}
                        <span className="badge badge-primary">
                          {job.beforeMatchPercentage}% → {job.afterMatchPercentage}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Companies Unlocked */}
          <section className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Top Recruiter Companies Impact</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="tpo-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Role</th>
                    <th>Match % (Before → After)</th>
                    <th>Avg Score</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.companyRoles.map((cr) => (
                    <tr key={cr.companyRoleId}>
                      <td><strong>{cr.companyName}</strong></td>
                      <td>{cr.roleTitle}</td>
                      <td>
                        {cr.beforeMatchPercentage}% → <strong>{cr.afterMatchPercentage}%</strong>
                        {cr.deltaPercentage > 0 && (
                          <span style={{ color: 'var(--success)', marginLeft: '0.35rem', fontWeight: 600 }}>
                            (+{cr.deltaPercentage}%)
                          </span>
                        )}
                      </td>
                      <td>
                        {cr.beforeAvgScore} → {cr.afterAvgScore}
                      </td>
                      <td>
                        {cr.unlocked ? (
                          <span className="badge badge-success">Newly Unlocked!</span>
                        ) : cr.isUnlockedNow ? (
                          <span className="badge badge-primary">Ready</span>
                        ) : (
                          <span className="badge badge-muted">Locked</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
