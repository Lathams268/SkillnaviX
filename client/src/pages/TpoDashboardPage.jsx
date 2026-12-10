import { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  BarChart3,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Users,
  Briefcase
} from 'lucide-react';
import { api } from '../api.js';

export function TpoDashboardPage() {
  const [data, setData] = useState(null);
  const [yearFilter, setYearFilter] = useState('');
  const [domainFilter, setDomainFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadDashboard = useCallback(async () => {
    setError('');
    try {
      const qs = new URLSearchParams();
      if (yearFilter) qs.set('year', yearFilter);
      if (domainFilter) qs.set('domainId', domainFilter);
      const res = await api.get(`/tpo/dashboard${qs.toString() ? `?${qs.toString()}` : ''}`);
      setData(res);
    } catch (err) {
      setError(err.message || 'Unable to load TPO batch dashboard.');
    } finally {
      setLoading(false);
    }
  }, [yearFilter, domainFilter]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleRunJobSync() {
    setError('');
    setNotice('');
    setSyncing(true);
    try {
      const res = await api.post('/jobs/sync', {});
      const r = res.run;
      setNotice(
        `Official job sync complete (sources: ${(r.sourcesChecked || []).join(', ')}) — fetched ${r.fetchedCount}, inserted ${r.insertedCount}, deduped ${r.dedupedCount}, alerts created ${r.alertsCreated}.`
      );
      await loadDashboard();
    } catch (err) {
      setError(err.message || 'Job sync failed.');
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Placement Cell (TPO) · Consent-Aware Batch Analytics</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            TPO Batch Readiness Dashboard
          </h1>
          <p className="page-subtitle">
            Aggregate and anonymised batch-level placement metrics. Respects student consent with zero PII exposed.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={handleRunJobSync} disabled={syncing}>
          <RefreshCw size={16} />
          {syncing ? 'Syncing Official Job Feeds...' : 'Sync Official Job Feeds'}
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{notice}</span>
        </div>
      )}

      {data?.privacyNotice && (
        <div className="alert alert-info" style={{ marginBottom: '1.25rem' }}>
          <ShieldCheck size={18} />
          <span>
            <strong>Privacy &amp; Consent Guard:</strong> {data.privacyNotice}
          </span>
        </div>
      )}

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="phase4-filter-bar">
          <strong>Batch Filter:</strong>
          <select
            className="select"
            style={{ width: 'auto' }}
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
          >
            <option value="">All Study Years</option>
            <option value="1">1st Year</option>
            <option value="2">2nd Year</option>
            <option value="3">3rd Year</option>
            <option value="4">4th / Final Year</option>
            <option value="5">Graduates</option>
          </select>

          <select
            className="select"
            style={{ width: 'auto' }}
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
          >
            <option value="">All Domains</option>
            {(data?.availableDomains || []).map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="card">Loading batch readiness analytics...</div>
      ) : data ? (
        <>
          {/* Batch KPIs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
              gap: '0.9rem',
              marginBottom: '1.25rem'
            }}
          >
            <div className="card">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Consented Students</div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>
                {data.consentSummary.consentedStudents}{' '}
                <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-muted)' }}>
                  / {data.consentSummary.totalStudents}
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {data.consentSummary.optedOutStudents} opted out (excluded)
              </div>
            </div>

            <div className="card">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Avg Roadmap Progress</div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--primary)' }}>
                {data.batchProgress.averageCompletionPercentage}%
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Across consenting cohort
              </div>
            </div>

            <div className="card">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Avg Skill Score</div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--success)' }}>
                {data.batchProgress.averageSkillScore}/100
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Aptitude pass rate: {data.batchProgress.aptitudePassRatePercentage}%
              </div>
            </div>

            <div className="card">
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Active Official Listings</div>
              <div style={{ fontSize: '1.65rem', fontWeight: 800 }}>
                {data.batchProgress.activeJobListingsCount}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Curated + Adzuna / Jooble / NCS
              </div>
            </div>
          </div>

          <div className="dashboard-two-col" style={{ marginBottom: '1.25rem' }}>
            {/* Most Common Missing Skills */}
            <section className="card">
              <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <BarChart3 size={18} /> Most Common Missing Skills
              </h2>
              <p style={{ marginTop: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                Skills where the highest share of consenting students score below 70% proficiency.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                {(data.mostCommonMissingSkills || []).slice(0, 8).map((sk) => (
                  <div key={sk.skillId}>
                    <div className="gap-row-header">
                      <strong>{sk.name}</strong>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                        {sk.missingCount} missing ({sk.missingPercentage}%) · Avg {sk.averageScore}/100
                      </span>
                    </div>
                    <div className="gap-bar-track">
                      <div
                        className="gap-bar-fill"
                        style={{
                          width: `${sk.missingPercentage}%`,
                          background: sk.missingPercentage >= 70 ? '#dc2626' : '#d97706'
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Students Ready per Role */}
            <section className="card">
              <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Briefcase size={18} /> Students Ready per Role
              </h2>
              <p style={{ marginTop: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                Count of consenting students meeting 50%+ required skill proficiency for each target role.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {(data.roleReadiness || []).map((role) => (
                  <div
                    key={role.roleId}
                    style={{
                      padding: '0.85rem',
                      border: '1px solid var(--border)',
                      borderRadius: '10px',
                      background: 'var(--surface-muted)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <strong>{role.name}</strong>
                      <span className="badge badge-success">
                        {role.readyStudentsCount} Ready ({role.readyPercentage}%)
                      </span>
                    </div>
                    <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                      Strong ready (75%+): <strong>{role.strongReadyStudentsCount}</strong> · Avg role skill match:{' '}
                      <strong>{role.averageMatchPercentage}%</strong> ({role.requiredSkillCount} skills)
                    </div>
                    <div className="gap-bar-track" style={{ marginTop: '0.45rem' }}>
                      <div
                        className="gap-bar-fill"
                        style={{ width: `${role.readyPercentage}%`, background: '#059669' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Year-wise Aggregate Breakdown */}
          {data.yearBreakdown?.length > 0 && (
            <section className="card" style={{ marginBottom: '1.25rem' }}>
              <h2 style={{ marginTop: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Users size={18} /> Aggregate Progress by Study Year
              </h2>
              <div style={{ overflowX: 'auto' }}>
                <table className="tpo-table">
                  <thead>
                    <tr>
                      <th>Batch / Year</th>
                      <th>Consented Students</th>
                      <th>Avg Roadmap Progress</th>
                      <th>Avg Skill Score</th>
                      <th>Ready for ≥1 Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.yearBreakdown.map((row) => (
                      <tr key={row.label}>
                        <td><strong>{row.label}</strong></td>
                        <td>{row.studentCount}</td>
                        <td>{row.averageCompletionPercentage}%</td>
                        <td>{row.averageSkillScore}/100</td>
                        <td>{row.readyForAnyRoleCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Anonymised Cohort Snapshot */}
          <section className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>
              Anonymised Consented Cohort Snapshot (No PII)
            </h2>
            {data.anonymisedCohort?.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                No consented students match the selected filter.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="tpo-table">
                  <thead>
                    <tr>
                      <th>Anon ID</th>
                      <th>Study Year</th>
                      <th>Domain</th>
                      <th>Target Role</th>
                      <th>Roadmap Progress</th>
                      <th>Avg Skill Score</th>
                      <th>Ready Roles</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.anonymisedCohort.map((row) => (
                      <tr key={row.cohortCode}>
                        <td><code>{row.cohortCode}</code></td>
                        <td>{row.studyYear ? `Year ${row.studyYear}` : 'Unspecified'}</td>
                        <td>{row.domainName}</td>
                        <td>{row.targetRoleName}</td>
                        <td>{row.completionPercentage}%</td>
                        <td>{row.averageSkillScore}/100</td>
                        <td>
                          <span className={`badge ${row.readyRolesCount > 0 ? 'badge-success' : 'badge-muted'}`}>
                            {row.readyRolesCount} role(s)
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
