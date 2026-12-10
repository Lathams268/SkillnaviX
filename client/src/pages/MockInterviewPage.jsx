import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Send,
  AlertTriangle,
  AlertCircle,
  MessageSquare,
  Mic,
  Square,
  ShieldCheck
} from 'lucide-react';
import { api } from '../api.js';

export function MockInterviewPage() {
  const { interviewId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(location.state || null);
  const [answers, setAnswers] = useState({});
  const [speechAnalyses, setSpeechAnalyses] = useState({});
  const [recordingQid, setRecordingQid] = useState(null);
  const [transcribingQid, setTranscribingQid] = useState(null);
  const [micNotice, setMicNotice] = useState('');
  const [loading, setLoading] = useState(!location.state);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);

  useEffect(() => {
    return () => {
      // Ensure microphone streams & transient audio chunks are always released on unmount
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      audioChunksRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (interview) {
      const initial = {};
      (interview.questions || []).forEach((q) => {
        initial[q.id] = '';
      });
      setAnswers((prev) => (Object.keys(prev).length ? prev : initial));
      return;
    }

    let active = true;
    api
      .get(`/interviews/${interviewId}`)
      .then((res) => {
        if (!active) return;
        const loaded = res.interview;
        if (loaded.status === 'submitted') {
          navigate(`/interviews/${interviewId}/feedback`, { replace: true, state: loaded });
          return;
        }
        setInterview(loaded);
        const map = {};
        (loaded.questions || []).forEach((q) => {
          const prevAns = (loaded.answers || []).find((a) => a.questionId === q.id);
          map[q.id] = prevAns?.answerText || '';
        });
        setAnswers(map);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load interview session.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [interviewId, interview, navigate]);

  function stopTracksAndClearAudio() {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    audioChunksRef.current = [];
  }

  async function analyzeTranscriptOnServer(questionId, transcriptText) {
    if (!transcriptText.trim()) return;
    setTranscribingQid(questionId);
    try {
      const res = await api.post('/interviews/transcribe', {
        consentGiven: true,
        transcriptText: transcriptText.trim()
      });
      setSpeechAnalyses((prev) => ({ ...prev, [questionId]: res.speechAnalysis }));
      setMicNotice(res.privacyNote || 'Transcript analysed. Raw audio was never stored.');
    } catch (err) {
      setError(err.message || 'Could not analyse transcript right now.');
    } finally {
      setTranscribingQid(null);
    }
  }

  async function startVoiceRecording(questionId) {
    setError('');
    setMicNotice('');

    if (recordingQid) {
      stopVoiceRecording();
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Microphone access is not supported in this browser. You can still type your answer below.');
      return;
    }

    // 1. Explicitly ask for microphone permission first
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
    } catch {
      setError('Microphone permission denied. Please allow microphone access or type your answer.');
      return;
    }

    // 2. Prefer native Web Speech API (zero raw audio ever leaves browser)
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.continuous = true;
      recognition.interimResults = true;
      let latestFinal = answers[questionId] || '';

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            latestFinal = `${latestFinal} ${piece}`.trim();
          } else {
            interim += piece;
          }
        }
        const combined = `${latestFinal} ${interim}`.trim();
        setAnswers((prev) => ({ ...prev, [questionId]: combined }));
      };

      recognition.onerror = () => {
        stopTracksAndClearAudio();
        setRecordingQid(null);
      };

      recognition.onend = () => {
        stopTracksAndClearAudio();
        setRecordingQid(null);
        if (latestFinal.trim()) {
          analyzeTranscriptOnServer(questionId, latestFinal);
        }
      };

      recognitionRef.current = recognition;
      setRecordingQid(questionId);
      setMicNotice('Listening via microphone... Click "Stop Voice" when finished. Raw audio is never stored.');
      recognition.start();
      return;
    }

    // 3. Fallback: transient in-memory MediaRecorder -> server STT -> immediate purge
    try {
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        stopTracksAndClearAudio();
        setRecordingQid(null);

        if (blob.size === 0) return;
        setTranscribingQid(questionId);
        try {
          const base64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          const res = await api.post('/interviews/transcribe', {
            consentGiven: true,
            audioBase64: base64,
            mimeType
          });
          setAnswers((prev) => ({
            ...prev,
            [questionId]: prev[questionId]
              ? `${prev[questionId]} ${res.transcript}`.trim()
              : res.transcript
          }));
          setSpeechAnalyses((prev) => ({ ...prev, [questionId]: res.speechAnalysis }));
          setMicNotice(res.privacyNote || 'Audio transcribed and deleted immediately.');
        } catch (err) {
          setError(err.message || 'Voice transcription failed. Please type your answer.');
        } finally {
          setTranscribingQid(null);
        }
      };

      mediaRecorderRef.current = recorder;
      setRecordingQid(questionId);
      setMicNotice('Recording transient voice answer... Click "Stop Voice" to transcribe and immediately delete audio.');
      recorder.start();
    } catch {
      stopTracksAndClearAudio();
      setError('Could not start voice recording in this browser. Please type your answer.');
    }
  }

  function stopVoiceRecording() {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }
    setRecordingQid(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (recordingQid) stopVoiceRecording();
    setError('');
    setSubmitting(true);
    try {
      const payload = (interview.questions || []).map((q) => ({
        questionId: q.id,
        answerText: answers[q.id] || ''
      }));
      const res = await api.post(`/interviews/${interviewId}/submit`, {
        consentGiven: true,
        answers: payload
      });
      navigate(`/interviews/${interviewId}/feedback`, { replace: true, state: res.interview });
    } catch (err) {
      setError(err.message || 'Could not evaluate answers right now. Your text is preserved—please retry.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <div className="card">Loading AI mock interview...</div>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="container">
        <div className="alert alert-error">{error || 'Interview not found.'}</div>
        <Link to="/interviews" className="btn btn-primary">Back to Interviews</Link>
      </div>
    );
  }

  const companyName = interview.company?.name || interview.companyName;
  const roleTitle = interview.role?.title || interview.roleTitle;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">
            AI Practice Questions — Voice &amp; Text Supported · Zero Raw Audio Stored
          </span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            {companyName} — {roleTitle}
          </h1>
          <p className="page-subtitle">
            Answer by voice (speech-to-text) or typing. Raw audio is deleted immediately after
            transcription; transcripts are encrypted and analysed for filler words, grammar, and clarity.
          </p>
        </div>
        <Link to="/interviews" className="btn btn-secondary">
          Back to Setup
        </Link>
      </div>

      {interview.isDemoMode && (
        <div className="alert alert-warning">
          <AlertTriangle size={18} />
          <strong>{interview.modeLabel}</strong> — Scores and feedback will be generated using offline demo mode.
        </div>
      )}

      {micNotice && (
        <div className="alert alert-info">
          <ShieldCheck size={18} />
          <span>{micNotice}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {(interview.questions || []).map((q, idx) => {
          const isRecording = recordingQid === q.id;
          const isTranscribing = transcribingQid === q.id;
          const analysis = speechAnalyses[q.id];

          return (
            <section key={q.id} className="card" style={{ marginBottom: '1.15rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <span className="badge badge-primary">Question {idx + 1} of {interview.questions.length}</span>
                <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                  <span className="badge badge-muted">{q.skillName}</span>
                  {isRecording ? (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ color: 'var(--danger)', borderColor: '#fecaca' }}
                      onClick={stopVoiceRecording}
                    >
                      <Square size={14} /> Stop Voice
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={isTranscribing}
                      onClick={() => startVoiceRecording(q.id)}
                    >
                      <Mic size={14} /> {isTranscribing ? 'Transcribing...' : 'Answer by Voice'}
                    </button>
                  )}
                </div>
              </div>

              <h2 style={{ fontSize: '1.08rem', marginTop: 0, marginBottom: '0.4rem' }}>{q.prompt}</h2>
              {q.focusHint && (
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Tip: {q.focusHint}
                </div>
              )}

              <div className="form-group" style={{ marginBottom: analysis ? '0.65rem' : 0 }}>
                <label className="form-label" htmlFor={`ans-${q.id}`}>
                  <MessageSquare size={14} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
                  Your Answer Transcript (encrypted at rest; raw audio deleted immediately)
                </label>
                <textarea
                  id={`ans-${q.id}`}
                  className="input"
                  rows={4}
                  required
                  value={answers[q.id] || ''}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="Speak using 'Answer by Voice' or type your answer clearly with a concrete example..."
                />
              </div>

              {analysis && (
                <div
                  style={{
                    fontSize: '0.84rem',
                    padding: '0.55rem 0.75rem',
                    borderRadius: '8px',
                    background: 'var(--surface-muted)',
                    border: '1px solid var(--border)'
                  }}
                >
                  <strong>Voice Speech Check:</strong> Clarity {analysis.clarityScore}/10 ·{' '}
                  Fillers: {analysis.fillerWords?.length ? analysis.fillerWords.join(', ') : 'None detected'} ·{' '}
                  {analysis.grammarFeedback}
                </div>
              )}
            </section>
          );
        })}

        <button type="submit" className="btn btn-success" style={{ padding: '0.85rem 1.5rem' }} disabled={submitting}>
          <Send size={16} />
          {submitting ? 'Evaluating Answers...' : 'Submit Interview for AI Scoring & Feedback'}
        </button>
      </form>
    </div>
  );
}
