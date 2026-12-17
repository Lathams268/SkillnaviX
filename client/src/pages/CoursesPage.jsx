import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Award,
  Sparkles,
  Star,
  Code2,
  Cpu,
  BookOpen,
  Calculator,
  ArrowRight
} from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const LANGUAGE_SLUGS = new Set(['python', 'java', 'c', 'cpp', 'javascript']);

export function CoursesPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [catalogTab, setCatalogTab] = useState('all');
  const [openingSlug, setOpeningSlug] = useState('');
  const [data, setData] = useState(null);
  const [skillId, setSkillId] = useState('');
  const [wantsCertificate, setWantsCertificate] = useState(false);
  const [minRating, setMinRating] = useState('');
  const [maxCost, setMaxCost] = useState('');
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState(null);
  const [justSuggested, setJustSuggested] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/subjects')
      .then((res) => {
        if (active) setSubjects(res.subjects || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const groupedCatalog = useMemo(() => {
    const languages = subjects.filter((s) => LANGUAGE_SLUGS.has(s.slug));
    const domains = subjects.filter(
      (s) => s.category === 'domain' && !LANGUAGE_SLUGS.has(s.slug)
    );
    const dsaAndCore = subjects.filter((s) => s.category === 'core_subject');
    return { languages, domains, dsaAndCore };
  }, [subjects]);

  async function handleOpenCourse(subj) {
    setOpeningSlug(subj.slug);
    try {
      await api.post('/subjects/select', { subjectId: subj.id }).catch(() => {});
      setUser((prev) => (prev ? { ...prev, selectedSubjectId: subj.id } : prev));
    } finally {
      setOpeningSlug('');
      navigate(`/roadmap?subject=${subj.slug}`);
    }
  }

  const loadCourses = useCallback(async () => {
    setError('');
    try {
      const qs = new URLSearchParams();
      if (skillId) qs.set('skillId', skillId);
      if (wantsCertificate) qs.set('wantsCertificate', 'true');
      if (minRating) qs.set('minRating', minRating);
      if (maxCost && wantsCertificate) qs.set('maxCost', maxCost);

      const res = await api.get(
        `/courses/recommendations${qs.toString() ? `?${qs.toString()}` : ''}`
      );
      setData(res);
    } catch (err) {
      setError(err.message || 'Unable to load course recommendations.');
    } finally {
      setLoading(false);
    }
  }, [skillId, wantsCertificate, minRating, maxCost]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  async function handleComplete(courseId) {
    setError('');
    setNotice('');
    setCompletingId(courseId);
    try {
      const res = await api.post(`/courses/${courseId}/complete`, {
        wantsCertificate
      });
      setNotice(res.message || 'Course marked complete!');
      setJustSuggested(res.nextLevelSuggestions || []);
      await loadCourses();
    } catch (err) {
      setError(err.message || 'Could not mark course complete.');
    } finally {
      setCompletingId(null);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="badge badge-primary">Structured Courses &amp; Curated Free-First Learning</span>
          <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
            Courses — Choose Your Language or Domain
          </h1>
          <p className="page-subtitle">
            Start with a full Basic-to-Advanced course in Python, Java, C, C++, JavaScript, any engineering domain, DSA, core subjects, or Aptitude — or browse free-first external courses for your weak skills below.
          </p>
        </div>
      </div>

      {/* Choose a Language or Domain First */}
      <section className="card" style={{ marginBottom: '1.5rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
            marginBottom: '1rem'
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <BookOpen size={19} color="#356081" /> Choose a Language, Domain, Core Subject, or Aptitude
          </h2>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'All' },
              { id: 'languages', label: 'Languages (5)' },
              { id: 'domains', label: 'Domains (6)' },
              { id: 'core', label: 'DSA & Core (4)' },
              { id: 'aptitude', label: 'Aptitude' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`btn ${catalogTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.84rem' }}
                onClick={() => setCatalogTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {(catalogTab === 'all' || catalogTab === 'languages') && (
          <div style={{ marginBottom: '1.1rem' }}>
            <div className="sx-catalog-heading">
              <Code2 size={15} /> Programming Languages
            </div>
            <div className="sx-course-picker-grid">
              {groupedCatalog.languages.map((subj) => (
                <button
                  key={subj.slug}
                  type="button"
                  className="sx-course-pick-card"
                  disabled={openingSlug === subj.slug}
                  onClick={() => handleOpenCourse(subj)}
                >
                  <div className="sx-course-pick-top">
                    <strong>{subj.name}</strong>
                    <span className="badge badge-primary">{subj.chapterCount || 6} Topics</span>
                  </div>
                  <p className="sx-course-pick-desc">{subj.description}</p>
                  <span className="sx-course-pick-cta">
                    {openingSlug === subj.slug ? 'Opening...' : 'Open Full Course'} <ArrowRight size={14} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {(catalogTab === 'all' || catalogTab === 'domains') && (
          <div style={{ marginBottom: '1.1rem' }}>
            <div className="sx-catalog-heading">
              <Cpu size={15} /> Engineering Domains
            </div>
            <div className="sx-course-picker-grid">
              {groupedCatalog.domains.map((subj) => (
                <button
                  key={subj.slug}
                  type="button"
                  className="sx-course-pick-card"
                  disabled={openingSlug === subj.slug}
                  onClick={() => handleOpenCourse(subj)}
                >
                  <div className="sx-course-pick-top">
                    <strong>{subj.name}</strong>
                    <span className="badge badge-primary">{subj.chapterCount || 6} Topics</span>
                  </div>
                  <p className="sx-course-pick-desc">{subj.description}</p>
                  <span className="sx-course-pick-cta">
                    {openingSlug === subj.slug ? 'Opening...' : 'Open Full Course'} <ArrowRight size={14} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {(catalogTab === 'all' || catalogTab === 'core') && (
          <div style={{ marginBottom: '1.1rem' }}>
            <div className="sx-catalog-heading">
              <BookOpen size={15} /> DSA &amp; Core CS Subjects
            </div>
            <div className="sx-course-picker-grid">
              {groupedCatalog.dsaAndCore.map((subj) => (
                <button
                  key={subj.slug}
                  type="button"
                  className="sx-course-pick-card"
                  disabled={openingSlug === subj.slug}
                  onClick={() => handleOpenCourse(subj)}
                >
                  <div className="sx-course-pick-top">
                    <strong>{subj.name}</strong>
                    <span className="badge badge-primary">{subj.chapterCount || 6} Topics</span>
                  </div>
                  <p className="sx-course-pick-desc">{subj.description}</p>
                  <span className="sx-course-pick-cta">
                    {openingSlug === subj.slug ? 'Opening...' : 'Open Full Course'} <ArrowRight size={14} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {(catalogTab === 'all' || catalogTab === 'aptitude') && (
          <div>
            <div className="sx-catalog-heading">
              <Calculator size={15} /> Engineering Maths &amp; Aptitude
            </div>
            <div className="sx-course-picker-grid">
              <button
                type="button"
                className="sx-course-pick-card"
                onClick={() => navigate('/aptitude')}
              >
                <div className="sx-course-pick-top">
                  <strong>Engineering Maths Aptitude</strong>
                  <span className="badge badge-success">13 Topics + AI Test</span>
                </div>
                <p className="sx-course-pick-desc">
                  Linear Algebra, Probability, Calculus, Discrete Maths, Combinatorics, Number Theory, formulas, shortcuts, and timed Gemini AI tests.
                </p>
                <span className="sx-course-pick-cta">
                  Open Aptitude Hub <ArrowRight size={14} />
                </span>
              </button>
            </div>
          </div>
        )}
      </section>

      <div style={{ marginBottom: '0.85rem' }}>
        <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.2rem' }}>
          Recommended External Courses for Your Weak Skills
        </h2>
        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Free resources (NPTEL/SWAYAM, freeCodeCamp, YouTube, Coursera Audit) are always ranked first. Paid certificate courses appear only if you opt in.
        </p>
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

      {/* Filter Bar */}
      <section className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="phase4-filter-bar" style={{ justifyContent: 'space-between' }}>
          <div className="phase4-filter-bar">
            <select
              className="select"
              style={{ width: 'auto', minWidth: '210px' }}
              value={skillId}
              onChange={(e) => setSkillId(e.target.value)}
            >
              <option value="">All Weak Skills ({data?.weakSkills?.length || 0})</option>
              {(data?.weakSkills || []).map((sk) => (
                <option key={sk.skillId} value={sk.skillId}>
                  {sk.skillName} (Current {sk.studentScore}/100)
                </option>
              ))}
            </select>

            <select
              className="select"
              style={{ width: 'auto' }}
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
            >
              <option value="">Any Rating</option>
              <option value="4.5">4.5★ &amp; above</option>
              <option value="4.7">4.7★ &amp; above</option>
              <option value="4.8">4.8★ &amp; above</option>
            </select>

            {wantsCertificate && (
              <select
                className="select"
                style={{ width: 'auto' }}
                value={maxCost}
                onChange={(e) => setMaxCost(e.target.value)}
              >
                <option value="">Any Cost</option>
                <option value="600">Up to ₹600</option>
                <option value="1000">Up to ₹1,000</option>
                <option value="4000">Up to ₹4,000</option>
              </select>
            )}
          </div>

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <input
              type="checkbox"
              checked={wantsCertificate}
              onChange={(e) => setWantsCertificate(e.target.checked)}
            />
            <Award size={16} color="#2563eb" />I want a certificate for my resume (include paid options)
          </label>
        </div>

        {data?.policyNote && (
          <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {data.policyNote}
          </div>
        )}
      </section>

      {/* Next-Level Course Suggestions after Completion */}
      {(justSuggested.length > 0 || (data?.nextLevelSuggestions?.length || 0) > 0) && (
        <section
          className="card"
          style={{ marginBottom: '1.25rem', borderColor: '#93c5fd', background: '#f8fbff' }}
        >
          <h2 style={{ marginTop: 0, fontSize: '1.08rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Sparkles size={18} color="#2563eb" /> Next-Level Courses Unlocked After Completion
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
              gap: '0.85rem'
            }}
          >
            {(justSuggested.length > 0 ? justSuggested : data.nextLevelSuggestions).map((c) => (
              <div key={`next-${c.id}`} className="card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span className={`badge ${c.isFree ? 'badge-success' : 'badge-warning'}`}>
                    {c.isFree ? 'FREE' : `₹${c.costInr} · Cert`}
                  </span>
                  <span className="badge badge-primary">{c.level}</span>
                </div>
                <strong style={{ display: 'block', marginTop: '0.45rem' }}>{c.title}</strong>
                <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)', margin: '0.3rem 0' }}>
                  {c.provider} · {c.skillName} · ★ {c.rating.toFixed(1)}
                </div>
                <a
                  href={c.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-full"
                  style={{ marginTop: '0.5rem' }}
                >
                  <ExternalLink size={14} /> Open Official Course
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {loading ? (
        <div className="card">Loading ranked courses...</div>
      ) : !data?.recommendationsBySkill?.length ? (
        <div className="card">
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
            No courses match these filters. Try relaxing the minimum rating or selecting another skill.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {data.recommendationsBySkill.map((group) => (
            <section key={group.skillId} className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  marginBottom: '0.85rem'
                }}
              >
                <h2 style={{ margin: 0, fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <GraduationCap size={19} color="#2563eb" /> {group.skillName}
                </h2>
                <span className="badge badge-warning">
                  Your Score: {group.studentScore}/100 · Target: {group.requiredScore}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {group.courses.map((course, idx) => (
                  <div
                    key={course.id}
                    className="chapter-row"
                    style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}
                  >
                    <div style={{ flex: 1, minWidth: '240px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <span className="badge badge-muted">#{idx + 1}</span>
                        <strong>{course.title}</strong>
                        <span className={`badge ${course.isFree ? 'badge-success' : 'badge-warning'}`}>
                          {course.isFree ? 'FREE' : `Paid · ₹${course.costInr}`}
                        </span>
                        <span className="badge badge-primary">{course.provider}</span>
                        <span className="badge badge-muted">{course.level}</span>
                        {course.hasCertificate && (
                          <span className="badge badge-primary">Certificate</span>
                        )}
                        {course.isCompleted && (
                          <span className="badge badge-success">✓ Completed</span>
                        )}
                      </div>
                      <p style={{ margin: '0.4rem 0', fontSize: '0.89rem', color: 'var(--text-muted)' }}>
                        {course.description}
                      </p>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', gap: '0.8rem' }}>
                        <span>
                          <Star size={13} style={{ verticalAlign: 'middle', color: '#d97706' }} />{' '}
                          <strong>{course.rating.toFixed(2)}</strong>/5
                        </span>
                        <span>~{course.durationHours} hrs</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <a
                        href={course.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-secondary"
                      >
                        <ExternalLink size={14} /> Official Link
                      </a>
                      {!course.isCompleted && (
                        <button
                          type="button"
                          className="btn btn-primary"
                          disabled={completingId === course.id}
                          onClick={() => handleComplete(course.id)}
                        >
                          <CheckCircle2 size={14} />
                          {completingId === course.id ? 'Saving...' : 'Mark Finished'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
