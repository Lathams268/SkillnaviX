import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  BookOpen,
  AlertCircle,
  Briefcase,
  ExternalLink,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';
import { api } from '../api.js';

export function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState('all'); // 'all' | 'job_alert' | 'other'
  const [loading, setLoading] = useState(true);
  const [checkingJobs, setCheckingJobs] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      setError(err.message || 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function checkJobAlerts() {
    setError('');
    setNotice('');
    setCheckingJobs(true);
    try {
      const res = await api.post('/jobs/alerts/check', {});
      setNotice(
        res.alertsCreated > 0
          ? `Found ${res.alertsCreated} new eligible job match alert(s)!`
          : 'No new eligible job alerts right now. Keep building skills or check Jobs.'
      );
      await load();
    } catch (err) {
      setError(err.message || 'Could not check job alerts.');
    } finally {
      setCheckingJobs(false);
    }
  }

  async function markRead(id) {
    try {
      await api.post(`/notifications/${id}/read`, {});
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      setError(err.message || 'Could not update notification.');
    }
  }

  async function markAllRead() {
    try {
      await api.post('/notifications/read-all', {});
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      setError(err.message || 'Could not mark notifications read.');
    }
  }

  async function respondToCompanyRequest(requestId, decision) {
    setError('');
    setNotice('');
    try {
      const res = await api.post(`/company/requests/${requestId}/respond`, { decision });
      setNotice(res.message);
      await load();
    } catch (err) {
      setError(err.message || 'Could not respond to company contact request.');
    }
  }

  const jobAlertsCount = notifications.filter((n) => n.type === 'job_alert').length;
  const visibleNotifications = notifications.filter((n) => {
    if (filter === 'job_alert') return n.type === 'job_alert';
    if (filter === 'other') return n.type !== 'job_alert';
    return true;
  });

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Job Alerts, Smart Inactivity Alerts &amp; Mentor Reminders</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Alerts ({unreadCount} unread)
          </h1>
          <p className="page-subtitle">
            Eligible job &amp; internship alerts (with role, company, official apply link, and missing skills),
            10-day inactivity reminders, and mentor notifications.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={checkJobAlerts}
            disabled={checkingJobs}
          >
            <RefreshCw size={15} />
            {checkingJobs ? 'Checking...' : 'Check Job Alerts'}
          </button>
          {unreadCount > 0 && (
            <button type="button" className="btn btn-secondary" onClick={markAllRead}>
              <CheckCheck size={16} /> Mark All Read
            </button>
          )}
        </div>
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

      <div className="tab-bar">
        <button
          type="button"
          className={`tab-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Alerts ({notifications.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${filter === 'job_alert' ? 'active' : ''}`}
          onClick={() => setFilter('job_alert')}
        >
          Job Alerts ({jobAlertsCount})
        </button>
        <button
          type="button"
          className={`tab-btn ${filter === 'other' ? 'active' : ''}`}
          onClick={() => setFilter('other')}
        >
          Study &amp; Mentor ({notifications.length - jobAlertsCount})
        </button>
      </div>

      {loading ? (
        <div className="card">Loading alerts...</div>
      ) : visibleNotifications.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            No alerts in this view yet. Click &quot;Check Job Alerts&quot; or visit{' '}
            <Link to="/jobs">Jobs</Link> to inspect your eligibility and skill matches!
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {visibleNotifications.map((n) => {
            const isJobAlert = n.type === 'job_alert';
            const isCompanyReq = n.type === 'company_contact_request';
            const meta = n.metadata || {};
            const missingSkills = Array.isArray(meta.missingSkills) ? meta.missingSkills : [];

            return (
              <div
                key={n.id}
                className="card"
                style={{
                  borderColor: !n.isRead ? '#93c5fd' : undefined,
                  background: !n.isRead ? '#f8fbff' : '#ffffff'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '1rem',
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {isJobAlert ? (
                        <Briefcase size={16} color="#059669" />
                      ) : (
                        <Bell size={16} color={n.type === 'inactivity_alert' ? '#d97706' : '#2563eb'} />
                      )}
                      <strong>{n.title}</strong>
                      <span
                        className={`badge ${
                          isJobAlert
                            ? 'badge-success'
                            : n.type === 'inactivity_alert'
                              ? 'badge-warning'
                              : 'badge-primary'
                        }`}
                      >
                        {isJobAlert
                          ? `Job Alert · ${meta.matchPercentage ?? 50}% Match`
                          : isCompanyReq
                            ? `Company Request · ${meta.status || 'pending'}`
                            : n.type === 'inactivity_alert'
                              ? '10-Day Smart Alert'
                              : 'Mentor Reminder'}
                      </span>
                      {n.emailSent && <span className="badge badge-muted">Email Sent</span>}
                      {!n.isRead && <span className="badge badge-danger">Unread</span>}
                    </div>

                    {isJobAlert ? (
                      <div style={{ marginTop: '0.55rem' }}>
                        <div style={{ fontSize: '0.92rem', marginBottom: '0.4rem' }}>
                          <strong>Role:</strong> {meta.role || n.title} ·{' '}
                          <strong>Company:</strong> {meta.company || 'Recruiter'}
                          {meta.location ? ` · ${meta.location}` : ''}
                        </div>
                        {missingSkills.length > 0 ? (
                          <div style={{ marginBottom: '0.45rem' }}>
                            <span style={{ fontSize: '0.83rem', fontWeight: 600, marginRight: '0.4rem' }}>
                              Missing Skills:
                            </span>
                            <div className="phase4-chip-list" style={{ marginTop: '0.25rem' }}>
                              {missingSkills.map((ms) => (
                                <span key={ms} className="skill-chip skill-chip-missing">
                                  {ms}
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: 600 }}>
                            All required skills matched!
                          </div>
                        )}
                      </div>
                    ) : (
                      <p style={{ margin: '0.5rem 0', fontSize: '0.93rem' }}>{n.message}</p>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        gap: '0.6rem',
                        flexWrap: 'wrap',
                        fontSize: '0.84rem',
                        color: 'var(--text-muted)',
                        marginTop: '0.35rem'
                      }}
                    >
                      {!isJobAlert && n.skillName && (
                        <span>
                          Affected skill: <strong>{n.skillName}</strong>
                        </span>
                      )}
                      {n.chapterTitle && (
                        <span>
                          Next topic: <strong>{n.chapterTitle}</strong>
                        </span>
                      )}
                      {n.senderName && (
                        <span>
                          From: <strong>{n.senderName}</strong>
                        </span>
                      )}
                      <span>{new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {isJobAlert && meta.applyLink && (
                      <a
                        href={meta.applyLink}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary"
                      >
                        <ExternalLink size={15} /> Apply Now
                      </a>
                    )}
                    {isJobAlert && missingSkills.length > 0 && (
                      <Link to="/study-plan" className="btn btn-secondary">
                        <BookOpen size={15} /> Study Plan
                      </Link>
                    )}
                    {isCompanyReq && meta.requestId && (!meta.status || meta.status === 'pending') && (
                      <>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => respondToCompanyRequest(meta.requestId, 'approved')}
                        >
                          Approve &amp; Share Contact
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => respondToCompanyRequest(meta.requestId, 'declined')}
                        >
                          Decline
                        </button>
                      </>
                    )}
                    {!isJobAlert && !isCompanyReq && n.chapterId && (
                      <Link to={`/learn/${n.chapterId}`} className="btn btn-primary">
                        <BookOpen size={15} /> Open Next Topic
                      </Link>
                    )}
                    {!n.isRead && (
                      <button type="button" className="btn btn-secondary" onClick={() => markRead(n.id)}>
                        Mark Read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
