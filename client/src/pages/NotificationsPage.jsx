import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, BookOpen, AlertCircle } from 'lucide-react';
import { api } from '../api.js';

export function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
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

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">In-App Smart Alerts &amp; Mentor Reminders</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Notifications ({unreadCount} unread)
          </h1>
          <p className="page-subtitle">
            Daily 10-day inactivity smart alerts and mentor reminders (in-app only when no email service is configured).
          </p>
        </div>

        {unreadCount > 0 && (
          <button type="button" className="btn btn-secondary" onClick={markAllRead}>
            <CheckCheck size={16} /> Mark All Read
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="card">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            No notifications yet. You are all caught up!
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {notifications.map((n) => (
            <div
              key={n.id}
              className="card"
              style={{
                borderColor: !n.isRead ? '#93c5fd' : undefined,
                background: !n.isRead ? '#f8fbff' : '#ffffff'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Bell size={16} color={n.type === 'inactivity_alert' ? '#d97706' : '#2563eb'} />
                    <strong>{n.title}</strong>
                    <span className={`badge ${n.type === 'inactivity_alert' ? 'badge-warning' : 'badge-primary'}`}>
                      {n.type === 'inactivity_alert' ? '10-Day Smart Alert' : 'Mentor Reminder'}
                    </span>
                    {!n.isRead && <span className="badge badge-danger">Unread</span>}
                  </div>

                  <p style={{ margin: '0.5rem 0', fontSize: '0.93rem' }}>{n.message}</p>

                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    {n.skillName && <span>Affected skill: <strong>{n.skillName}</strong></span>}
                    {n.chapterTitle && <span>Next topic: <strong>{n.chapterTitle}</strong></span>}
                    {n.senderName && <span>From: <strong>{n.senderName}</strong></span>}
                    <span>{new Date(n.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {n.chapterId && (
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
          ))}
        </div>
      )}
    </div>
  );
}
