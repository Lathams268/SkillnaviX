import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ShieldAlert, Clock, AlertTriangle, CheckSquare } from 'lucide-react';
import { api } from '../api.js';
import {
  detectMobilePlatform,
  disableAndroidSecureWindow,
  enableAndroidSecureWindow,
  subscribeIosScreenshotDetection
} from '../utils/mobileSecurity.js';

export function TestPage() {
  const { attemptId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [sessionData, setSessionData] = useState(location.state || null);
  const [loading, setLoading] = useState(!location.state);
  const [error, setError] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [screenshotFlagCount, setScreenshotFlagCount] = useState(0);
  const [mobilePlatform] = useState(() => detectMobilePlatform());
  const [securityAlert, setSecurityAlert] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  const submittedRef = useRef(false);

  // Load active test session if navigated directly or refreshed
  useEffect(() => {
    if (sessionData) {
      const remaining = Math.max(
        0,
        Math.floor((new Date(sessionData.attempt.expiresAt).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
      setTabSwitchCount(sessionData.attempt.tabSwitchCount || 0);
      return;
    }

    let active = true;
    api
      .get(`/tests/${attemptId}/active`)
      .then((data) => {
        if (!active) return;
        setSessionData(data);
        const remaining = Math.max(
          0,
          Math.floor((new Date(data.attempt.expiresAt).getTime() - Date.now()) / 1000)
        );
        setSecondsLeft(remaining);
        setTabSwitchCount(data.attempt.tabSwitchCount || 0);
      })
      .catch((err) => {
        if (!active) return;
        if (err.code === 'ATTEMPT_ALREADY_FINISHED') {
          navigate(`/result/${attemptId}`, { replace: true });
          return;
        }
        setError(err.message || 'Unable to load active test session.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [attemptId, navigate, sessionData]);

  const submitAttempt = useCallback(
    async ({ timedOut = false } = {}) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);
      try {
        const resultData = await api.post(`/tests/${attemptId}/submit`, {
          answers: answersRef.current,
          timedOut
        });
        navigate(`/result/${attemptId}`, { replace: true, state: resultData });
      } catch (err) {
        submittedRef.current = false;
        setSubmitting(false);
        setError(err.message || 'Failed to submit test.');
      }
    },
    [attemptId, navigate]
  );

  // Countdown timer
  useEffect(() => {
    if (secondsLeft === null) return undefined;
    if (secondsLeft <= 0) {
      submitAttempt({ timedOut: true });
      return undefined;
    }
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(interval);
          submitAttempt({ timedOut: true });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [secondsLeft, submitAttempt]);

  const logProctoringEvent = useCallback(
    async (eventType, details) => {
      try {
        const res = await api.post(`/tests/${attemptId}/proctoring-event`, {
          eventType,
          details
        });
        if (typeof res.tabSwitchCount === 'number') {
          setTabSwitchCount(res.tabSwitchCount);
        }
        if (typeof res.screenshotFlagCount === 'number') {
          setScreenshotFlagCount(res.screenshotFlagCount);
        }
        setSecurityAlert(res.warning || 'Restricted test action detected.');
      } catch {
        // Ignore logging failure during teardown
      }
    },
    [attemptId]
  );

  // Anti-cheat listeners: tab switch, window blur, PrintScreen key
  useEffect(() => {
    if (!sessionData) return undefined;

    const handleVisibility = () => {
      if (document.hidden) {
        logProctoringEvent('tab_switch', 'Document became hidden');
      }
    };

    const handleBlur = () => {
      logProctoringEvent('window_blur', 'Window lost focus');
    };

    const handleKeyDown = (e) => {
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        logProctoringEvent('screenshot_shortcut', 'PrintScreen key pressed');
      }
      if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        logProctoringEvent(
          e.key.toLowerCase() === 'v' ? 'paste_attempt' : 'copy_attempt',
          `Shortcut ${e.key.toUpperCase()} blocked`
        );
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('keydown', handleKeyDown);

    // Phase 6 Mobile Screenshot Security:
    // Android: activate native FLAG_SECURE window protection via Capacitor / WebView bridge
    // iOS: subscribe to OS screenshot detection events -> flag attempt & warn student
    if (mobilePlatform === 'android') {
      const enabled = enableAndroidSecureWindow();
      if (enabled) {
        logProctoringEvent('android_secure_flag_enabled', 'Android FLAG_SECURE enabled');
      }
    }
    const unsubscribeIos = subscribeIosScreenshotDetection((details) => {
      logProctoringEvent('ios_screenshot_detected', details);
    });

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('keydown', handleKeyDown);
      unsubscribeIos();
      if (mobilePlatform === 'android') {
        disableAndroidSecureWindow();
      }
    };
  }, [sessionData, logProctoringEvent, mobilePlatform]);

  if (loading) {
    return (
      <div className="container">
        <div className="card">Loading proctored assessment...</div>
      </div>
    );
  }

  if (error && !sessionData) {
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  const { attempt, questions, securityPolicy } = sessionData;
  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;

  const mins = String(Math.floor((secondsLeft || 0) / 60)).padStart(2, '0');
  const secs = String((secondsLeft || 0) % 60).padStart(2, '0');

  return (
    <div
      className="container test-protected"
      onContextMenu={(e) => {
        e.preventDefault();
        logProctoringEvent('right_click', 'Context menu blocked');
      }}
      onCopy={(e) => {
        e.preventDefault();
        logProctoringEvent('copy_attempt', 'Copy action blocked');
      }}
      onCut={(e) => {
        e.preventDefault();
        logProctoringEvent('copy_attempt', 'Cut action blocked');
      }}
      onPaste={(e) => {
        e.preventDefault();
        logProctoringEvent('paste_attempt', 'Paste action blocked');
      }}
    >
      {/* No-Screenshots & Proctoring Notice Banner */}
      <div className="alert alert-warning" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'flex-start', flex: 1 }}>
          <ShieldAlert size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>No Screenshots Allowed · Proctored Session</strong>
            <div style={{ fontSize: '0.86rem' }}>{securityPolicy?.noScreenshotsNotice}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className="badge badge-danger">Focus Alerts: {tabSwitchCount}</span>
          {screenshotFlagCount > 0 && (
            <span className="badge badge-danger">Screenshot Flags: {screenshotFlagCount}</span>
          )}
          <span className="badge badge-muted">
            {mobilePlatform === 'android'
              ? 'Android FLAG_SECURE: ON'
              : mobilePlatform === 'ios'
                ? 'iOS Screenshot Detection: ON'
                : `Mobile Screenshot Block Flag: ${attempt.screenshotBlockingEnabled ? 'ON' : 'OFF'}`}
          </span>
        </div>
      </div>

      {securityAlert && (
        <div className="alert alert-error">
          <AlertTriangle size={18} />
          <span>{securityAlert}</span>
        </div>
      )}

      {sessionData?.aiGeneration?.notice && (
        <div className="alert alert-warning">
          <AlertTriangle size={18} />
          <span>{sessionData.aiGeneration.notice}</span>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {/* Top Test Bar */}
      <div className="card" style={{ marginBottom: '1.1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <span className="badge badge-primary">
            {attempt.testType === 'aptitude' ? 'Maths Aptitude Test' : `${attempt.levelName || ''} Chapter Gate`}
          </span>
          <h1 style={{ margin: '0.35rem 0 0', fontSize: '1.25rem' }}>
            {attempt.chapterTitle || attempt.topic}
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className={`timer-pill ${(secondsLeft || 0) <= 60 ? 'urgent' : ''}`}>
            <Clock size={15} style={{ verticalAlign: 'text-bottom', marginRight: '0.35rem' }} />
            {mins}:{secs}
          </span>
          <button
            type="button"
            className="btn btn-success"
            disabled={submitting}
            onClick={() => submitAttempt({ timedOut: false })}
          >
            <CheckSquare size={16} />
            {submitting ? 'Submitting...' : 'Submit Test'}
          </button>
        </div>
      </div>

      {/* Question Area + Navigator */}
      <div className="test-layout">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
            <span className="badge badge-muted">
              Question {currentIdx + 1} of {questions.length}
            </span>
            <span className="badge badge-primary">{currentQ.topic}</span>
          </div>

          <h2 style={{ fontSize: '1.12rem', marginTop: 0, marginBottom: '1.1rem' }}>
            {currentQ.prompt}
          </h2>

          <div>
            {currentQ.options.map((opt, optIdx) => {
              const selected = answers[currentQ.id] === optIdx;
              return (
                <label key={optIdx} className={`option-label ${selected ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name={`q-${currentQ.id}`}
                    checked={selected}
                    onChange={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }))}
                  />
                  <span>{opt}</span>
                </label>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.25rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              Previous
            </button>
            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
              >
                Next Question
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-success"
                disabled={submitting}
                onClick={() => submitAttempt({ timedOut: false })}
              >
                Finish & Submit
              </button>
            )}
          </div>
        </div>

        <aside className="card">
          <h3 style={{ marginTop: 0, fontSize: '1rem' }}>Question Navigator</h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 0 }}>
            Answered: {answeredCount} / {questions.length} · Pass Mark: {attempt.passMark}%
          </p>
          <div className="q-nav-grid">
            {questions.map((q, idx) => {
              const isAnswered = typeof answers[q.id] === 'number';
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  className={`q-nav-btn ${isAnswered ? 'answered' : ''} ${isCurrent ? 'current' : ''}`}
                  onClick={() => setCurrentIdx(idx)}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
