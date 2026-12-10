import { useCallback, useEffect, useState } from 'react';
import { Users, Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../api.js';
import { SkillGapChart } from '../components/TrackingCharts.jsx';

export function MentorPage() {
  const [students, setStudents] = useState([]);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [reminderMsg, setReminderMsg] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadAssigned = useCallback(async () => {
    try {
      const data = await api.get('/mentor/students');
      setStudents(data.students || []);
    } catch (err) {
      setError(err.message || 'Unable to load assigned students.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssigned();
  }, [loadAssigned]);

  async function inspectStudent(studentId) {
    setError('');
    setFeedback('');
    setLoadingDetail(true);
    try {
      const detail = await api.get(`/mentor/students/${studentId}`);
      setSelectedDetail(detail);
    } catch (err) {
      setError(err.message || 'Could not load student details.');
    } finally {
      setLoadingDetail(false);
    }
  }

  async function handleSendReminder(e) {
    e.preventDefault();
    if (!selectedDetail?.student?.id || !reminderMsg.trim()) return;
    setError('');
    setFeedback('');
    setSending(true);
    try {
      await api.post(`/mentor/students/${selectedDetail.student.id}/remind`, {
        message: reminderMsg.trim()
      });
      setFeedback(`In-app reminder sent to ${selectedDetail.student.fullName}.`);
      setReminderMsg('');
    } catch (err) {
      setError(err.message || 'Could not send reminder.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Mentor Portal · Assigned Students Only</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Assigned Student Tracking &amp; Reminders
          </h1>
          <p className="page-subtitle">
            Server-side role and assignment checks restrict this view strictly to students assigned to your mentor account.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{feedback}</span>
        </div>
      )}

      {loading ? (
        <div className="card">Loading assigned students...</div>
      ) : (
        <div className="dashboard-two-col">
          <section className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Users size={18} /> Assigned Students ({students.length})
            </h2>
            {students.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                No students are assigned to you yet.
              </p>
            ) : (
              <div className="chapter-list">
                {students.map((stu) => (
                  <div key={stu.id} className="chapter-row">
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <strong>{stu.fullName}</strong>
                        {stu.isSample && <span className="badge badge-muted">Sample Data</span>}
                        {stu.daysInactive >= 10 && (
                          <span className="badge badge-danger">{stu.daysInactive}d inactive</span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        {stu.subjectName || 'No track'} · Progress: {stu.completionPercentage}% · Avg Skill:{' '}
                        {stu.averageSkillScore}/100
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => inspectStudent(stu.id)}
                    >
                      View &amp; Remind
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0, fontSize: '1.12rem' }}>Student Detail &amp; Reminder</h2>
            {loadingDetail ? (
              <div>Loading student details...</div>
            ) : !selectedDetail ? (
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Select an assigned student on the left to inspect their skill gaps and send an in-app reminder.
              </p>
            ) : (
              <>
                <div style={{ marginBottom: '1rem' }}>
                  <strong>{selectedDetail.student.fullName}</strong>
                  {selectedDetail.student.isSample && (
                    <span className="badge badge-muted" style={{ marginLeft: '0.5rem' }}>Sample Data</span>
                  )}
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    {selectedDetail.student.email} · Last active:{' '}
                    {new Date(selectedDetail.student.lastActivityAt).toLocaleDateString()}
                  </div>
                </div>

                <div style={{ marginBottom: '1.25rem' }}>
                  <SkillGapChart items={selectedDetail.dashboard?.skillGap?.items || []} />
                </div>

                <form onSubmit={handleSendReminder}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="mentor-reminder-msg">
                      Send In-App Reminder
                    </label>
                    <textarea
                      id="mentor-reminder-msg"
                      className="input"
                      rows={3}
                      required
                      value={reminderMsg}
                      onChange={(e) => setReminderMsg(e.target.value)}
                      placeholder="Suggest next topic or revision step..."
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={sending}>
                    <Send size={15} />
                    {sending ? 'Sending...' : 'Send In-App Reminder'}
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
