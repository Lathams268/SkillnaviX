import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Binary,
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronRight,
  Cloud,
  Code2,
  Coffee,
  Cpu,
  Database,
  HardDrive,
  Layers,
  LayoutDashboard,
  Network,
  Search,
  Shield,
  Sparkles,
  Terminal,
  BarChart3,
  X
} from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const DOMAIN_ORDER = [
  'python',
  'java',
  'full-stack',
  'data-science',
  'ai-ml',
  'cloud',
  'cyber-security',
  'embedded-iot'
];

const CORE_SUBJECT_ORDER = ['os', 'dbms', 'cn'];

const FALLBACK_APTITUDE_TOPICS = [
  { slug: 'linear-algebra', title: 'Linear Algebra' },
  { slug: 'probability', title: 'Probability' },
  { slug: 'calculus', title: 'Calculus' },
  { slug: 'discrete-mathematics', title: 'Discrete Mathematics' },
  { slug: 'combinatorics', title: 'Combinatorics' },
  { slug: 'probability-statistics', title: 'Probability & Statistics' },
  { slug: 'number-theory', title: 'Number Theory' },
  { slug: 'series-sequences', title: 'Series & Sequences' },
  { slug: 'vectors', title: 'Vectors' },
  { slug: 'logarithms', title: 'Logarithms' },
  { slug: 'matrices', title: 'Matrices' },
  { slug: 'permutations-probability', title: 'Permutations & Probability' },
  { slug: 'differential-equations', title: 'Differential Equations' }
];

function getCourseIcon(slug) {
  const props = { size: 16, strokeWidth: 2 };
  switch (slug) {
    case 'python':
      return <Terminal {...props} />;
    case 'java':
      return <Coffee {...props} />;
    case 'full-stack':
      return <Layers {...props} />;
    case 'data-science':
      return <BarChart3 {...props} />;
    case 'ai-ml':
      return <Sparkles {...props} />;
    case 'cloud':
      return <Cloud {...props} />;
    case 'cyber-security':
      return <Shield {...props} />;
    case 'embedded-iot':
      return <Cpu {...props} />;
    case 'dsa':
      return <Binary {...props} />;
    case 'os':
      return <HardDrive {...props} />;
    case 'dbms':
      return <Database {...props} />;
    case 'cn':
      return <Network {...props} />;
    default:
      return <Code2 {...props} />;
  }
}

function SidebarBrand() {
  return (
    <Link to="/dashboard" className="sx-sidebar-brand" aria-label="SkillnaviX Home">
      <svg
        width="30"
        height="22"
        viewBox="0 0 64 46"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M12 36V10L24 23L32 14L40 23L52 10V36"
          stroke="#4F6D61"
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8 36H56"
          stroke="#4F6D61"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M27 32L37 20"
          stroke="#B47A22"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="32" cy="26" r="3.1" fill="#B47A22" />
      </svg>
      <div>
        <div className="sx-sidebar-brand-name">SkillnaviX</div>
        <div className="sx-sidebar-brand-tag">STUDY &amp; CAREER</div>
      </div>
    </Link>
  );
}

export function CourseSidebar({ mobileOpen = false, onClose }) {
  const { user, setUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([]);
  const [aptitudeNotes, setAptitudeNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [selectingId, setSelectingId] = useState(null);

  const [domainsOpen, setDomainsOpen] = useState(true);
  const [coreOpen, setCoreOpen] = useState(true);
  const [aptitudeOpen, setAptitudeOpen] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'student') return;
    let active = true;
    Promise.all([
      api.get('/subjects').catch(() => ({ subjects: [] })),
      api.get('/notes/aptitude').catch(() => ({ notes: [] }))
    ]).then(([subjData, aptData]) => {
      if (!active) return;
      setSubjects(subjData.subjects || []);
      setAptitudeNotes(aptData.notes || []);
    });
    return () => {
      active = false;
    };
  }, [user?.id, user?.role]);

  // Close mobile sidebar on Escape key
  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose?.();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onClose]);

  const domains = useMemo(() => {
    const raw = subjects.filter((s) => s.category === 'domain');
    return [...raw].sort((a, b) => {
      const ia = DOMAIN_ORDER.indexOf(a.slug);
      const ib = DOMAIN_ORDER.indexOf(b.slug);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [subjects]);

  const dsaSubject = useMemo(
    () => subjects.find((s) => s.slug === 'dsa') || null,
    [subjects]
  );

  const coreSubjects = useMemo(() => {
    const raw = subjects.filter((s) => s.category === 'core_subject' && s.slug !== 'dsa');
    return [...raw].sort((a, b) => {
      const ia = CORE_SUBJECT_ORDER.indexOf(a.slug);
      const ib = CORE_SUBJECT_ORDER.indexOf(b.slug);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [subjects]);

  const aptitudeItems = useMemo(() => {
    if (aptitudeNotes.length > 0) {
      return aptitudeNotes.map((n) => ({
        slug: n.topicKey.replace(/^aptitude:/, ''),
        title: n.topicTitle
      }));
    }
    return FALLBACK_APTITUDE_TOPICS;
  }, [aptitudeNotes]);

  const query = search.trim().toLowerCase();

  const filteredDomains = useMemo(
    () =>
      !query
        ? domains
        : domains.filter(
            (d) =>
              d.name.toLowerCase().includes(query) || d.slug.toLowerCase().includes(query)
          ),
    [domains, query]
  );

  const showDsa = useMemo(() => {
    if (!dsaSubject) return false;
    if (!query) return true;
    return (
      dsaSubject.name.toLowerCase().includes(query) ||
      'dsa'.includes(query) ||
      'algorithms'.includes(query) ||
      'data structures'.includes(query)
    );
  }, [dsaSubject, query]);

  const filteredCore = useMemo(
    () =>
      !query
        ? coreSubjects
        : coreSubjects.filter(
            (c) =>
              c.name.toLowerCase().includes(query) || c.slug.toLowerCase().includes(query)
          ),
    [coreSubjects, query]
  );

  const filteredAptitude = useMemo(
    () =>
      !query
        ? aptitudeItems
        : aptitudeItems.filter(
            (a) =>
              a.title.toLowerCase().includes(query) ||
              'aptitude'.includes(query) ||
              'maths'.includes(query)
          ),
    [aptitudeItems, query]
  );

  const searchParams = new URLSearchParams(location.search);
  const activeSubjectSlugParam = searchParams.get('subject');
  const activeAptitudeTopicParam = searchParams.get('topic');

  const isCourseRoute =
    location.pathname === '/roadmap' || location.pathname.startsWith('/learn/');

  function isSubjectActive(subj) {
    if (!subj || !isCourseRoute) return false;
    if (activeSubjectSlugParam) {
      return activeSubjectSlugParam === subj.slug;
    }
    return Number(user?.selectedSubjectId) === Number(subj.id);
  }

  async function handleOpenCourse(subj) {
    if (!subj) return;
    setSelectingId(subj.id);
    try {
      await api.post('/subjects/select', { subjectId: subj.id });
      setUser((prev) => (prev ? { ...prev, selectedSubjectId: subj.id } : prev));
      navigate(`/roadmap?subject=${encodeURIComponent(subj.slug)}`);
      onClose?.();
    } catch {
      navigate(`/roadmap?subject=${encodeURIComponent(subj.slug)}`);
      onClose?.();
    } finally {
      setSelectingId(null);
    }
  }

  const effectiveDomainsOpen = query ? filteredDomains.length > 0 : domainsOpen;
  const effectiveCoreOpen = query ? filteredCore.length > 0 : coreOpen;
  const effectiveAptitudeOpen = query
    ? filteredAptitude.length > 0
    : aptitudeOpen || location.pathname === '/aptitude';

  const sidebarContent = (
    <aside className="sx-sidebar" aria-label="SkillnaviX course navigation">
      <div className="sx-sidebar-top">
        <SidebarBrand />
        <button
          type="button"
          className="sx-sidebar-close"
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <X size={18} />
        </button>
      </div>

      {/* Search Box */}
      <div className="sx-sidebar-search-wrap">
        <Search size={15} className="sx-sidebar-search-icon" aria-hidden="true" />
        <input
          type="search"
          className="sx-sidebar-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search courses, topics..."
          aria-label="Search courses and topics"
        />
        {search && (
          <button
            type="button"
            className="sx-sidebar-search-clear"
            onClick={() => setSearch('')}
            aria-label="Clear search"
          >
            <X size={13} />
          </button>
        )}
      </div>

      <nav className="sx-sidebar-scroll">
        {/* Dashboard */}
        <Link
          to="/dashboard"
          onClick={() => onClose?.()}
          className={`sx-side-item ${location.pathname === '/dashboard' ? 'active' : ''}`}
        >
          <LayoutDashboard size={16} />
          <span>Dashboard</span>
        </Link>

        {/* DOMAINS (collapsible) */}
        <div className="sx-side-section">
          <button
            type="button"
            className="sx-side-section-header"
            onClick={() => setDomainsOpen((v) => !v)}
            aria-expanded={effectiveDomainsOpen}
          >
            <span>DOMAINS</span>
            {effectiveDomainsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          {effectiveDomainsOpen && (
            <div className="sx-side-group">
              {filteredDomains.map((dom) => {
                const active = isSubjectActive(dom);
                return (
                  <button
                    key={dom.id}
                    type="button"
                    className={`sx-side-item ${active ? 'active' : ''}`}
                    disabled={selectingId === dom.id}
                    onClick={() => handleOpenCourse(dom)}
                  >
                    {getCourseIcon(dom.slug)}
                    <span className="sx-side-item-label">{dom.name}</span>
                  </button>
                );
              })}
              {filteredDomains.length === 0 && (
                <div className="sx-side-empty">No matching domains</div>
              )}
            </div>
          )}
        </div>

        {/* DSA (dedicated top-level course) */}
        {showDsa && dsaSubject && (
          <div className="sx-side-section sx-side-section-tight">
            <button
              type="button"
              className={`sx-side-item sx-side-item-featured ${isSubjectActive(dsaSubject) ? 'active' : ''}`}
              disabled={selectingId === dsaSubject.id}
              onClick={() => handleOpenCourse(dsaSubject)}
            >
              <Binary size={16} />
              <span className="sx-side-item-label">DSA</span>
            </button>
          </div>
        )}

        {/* CORE SUBJECTS (collapsible) */}
        <div className="sx-side-section">
          <button
            type="button"
            className="sx-side-section-header"
            onClick={() => setCoreOpen((v) => !v)}
            aria-expanded={effectiveCoreOpen}
          >
            <span>CORE SUBJECTS</span>
            {effectiveCoreOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          {effectiveCoreOpen && (
            <div className="sx-side-group">
              {filteredCore.map((core) => {
                const active = isSubjectActive(core);
                return (
                  <button
                    key={core.id}
                    type="button"
                    className={`sx-side-item ${active ? 'active' : ''}`}
                    disabled={selectingId === core.id}
                    onClick={() => handleOpenCourse(core)}
                  >
                    {getCourseIcon(core.slug)}
                    <span className="sx-side-item-label">{core.name}</span>
                  </button>
                );
              })}
              {filteredCore.length === 0 && (
                <div className="sx-side-empty">No matching core subjects</div>
              )}
            </div>
          )}
        </div>

        {/* APTITUDE (collapsible) */}
        <div className="sx-side-section">
          <button
            type="button"
            className="sx-side-section-header"
            onClick={() => setAptitudeOpen((v) => !v)}
            aria-expanded={effectiveAptitudeOpen}
          >
            <span>APTITUDE</span>
            {effectiveAptitudeOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          {effectiveAptitudeOpen && (
            <div className="sx-side-group">
              <Link
                to="/aptitude"
                onClick={() => onClose?.()}
                className={`sx-side-item ${
                  location.pathname === '/aptitude' && !activeAptitudeTopicParam ? 'active' : ''
                }`}
              >
                <Calculator size={16} />
                <span className="sx-side-item-label">Engineering Maths Aptitude</span>
              </Link>
              {filteredAptitude.map((topic) => (
                <Link
                  key={topic.slug}
                  to={`/aptitude?topic=${encodeURIComponent(topic.slug)}`}
                  onClick={() => onClose?.()}
                  className={`sx-side-subitem ${
                    location.pathname === '/aptitude' && activeAptitudeTopicParam === topic.slug
                      ? 'active'
                      : ''
                  }`}
                >
                  <BookOpen size={13} />
                  <span className="sx-side-item-label">{topic.title}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </nav>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent left sidebar */}
      <div className="sx-sidebar-desktop">{sidebarContent}</div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="sx-sidebar-backdrop" onClick={onClose}>
          <div className="sx-sidebar-drawer" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
