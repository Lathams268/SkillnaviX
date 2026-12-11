import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Target,
  ListChecks,
  TrendingUp,
  Bell,
  Users,
  Briefcase,
  MessageSquare,
  BarChart3,
  Building2,
  GraduationCap,
  Sliders,
  FileText,
  Activity,
  MessageCircle,
  ShieldCheck,
  LogOut,
  Menu
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const AUTH_ONLY_PATHS = new Set(['/signup', '/otp', '/signin']);

export function Navbar({ onOpenSidebar, showSidebarToggle = false }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Guest auth screens render MobileShell with centered logo header
  if (AUTH_ONLY_PATHS.has(location.pathname)) {
    return null;
  }

  async function handleSignOut() {
    await signOut();
    navigate('/signin');
  }

  const homePath = user
    ? user.role === 'mentor'
      ? '/mentor'
      : user.role === 'tpo'
        ? '/tpo'
        : user.role === 'company'
          ? '/company'
          : '/dashboard'
    : '/signin';

  const isStudent = user && user.role === 'student';

  return (
    <header className={`navbar ${isStudent ? 'navbar-workspace' : ''}`}>
      <div className={`navbar-inner ${isStudent ? 'navbar-inner-fluid' : ''}`}>
        <div className="navbar-left-group">
          {showSidebarToggle && isStudent && (
            <button
              type="button"
              className="sx-mobile-menu-btn"
              onClick={onOpenSidebar}
              aria-label="Open course navigation sidebar"
            >
              <Menu size={20} />
            </button>
          )}
          <Link
            to={homePath}
            className={`brand ${isStudent ? 'brand-mobile-only' : ''}`}
            style={{ textDecoration: 'none' }}
          >
            <span className="brand-mark">SX</span>
            <span>SkillnaviX</span>
          </Link>
        </div>

        {user ? (
          <>
            {user.role === 'mentor' ? (
              <nav className="nav-links">
                <NavLink
                  to="/mentor"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Users size={16} /> Assigned Students
                </NavLink>
                <NavLink
                  to="/notes-review"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <FileText size={16} /> Study Notes Review
                </NavLink>
              </nav>
            ) : user.role === 'tpo' ? (
              <nav className="nav-links">
                <NavLink
                  to="/tpo"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <BarChart3 size={16} /> TPO Dashboard
                </NavLink>
                <NavLink
                  to="/analytics"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Activity size={16} /> Analytics
                </NavLink>
                <NavLink
                  to="/notes-review"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <FileText size={16} /> Study Notes Review
                </NavLink>
                <NavLink
                  to="/feedback"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <MessageCircle size={16} /> Feedback
                </NavLink>
              </nav>
            ) : user.role === 'company' ? (
              <nav className="nav-links">
                <NavLink
                  to="/company"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Building2 size={16} /> Company Portal
                </NavLink>
                <NavLink
                  to="/feedback"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <MessageCircle size={16} /> Feedback
                </NavLink>
              </nav>
            ) : (
              <nav className="nav-links nav-links-compact">
                <NavLink
                  to="/study-plan"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <ListChecks size={15} /> Study Plan
                </NavLink>
                <NavLink
                  to="/skill-gap"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Target size={15} /> Skill Gap
                </NavLink>
                <NavLink
                  to="/progress"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <TrendingUp size={15} /> Progress
                </NavLink>
                <NavLink
                  to="/interviews"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Briefcase size={15} /> AI Interview
                </NavLink>
                <NavLink
                  to="/jobs"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Building2 size={15} /> Jobs
                </NavLink>
                <NavLink
                  to="/doubt-chat"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <MessageSquare size={15} /> Doubt Chat
                </NavLink>
                <NavLink
                  to="/courses"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <GraduationCap size={15} /> Courses
                </NavLink>
                <NavLink
                  to="/simulator"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Sliders size={15} /> Simulator
                </NavLink>
                <NavLink
                  to="/resume"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <FileText size={15} /> Resume
                </NavLink>
                <NavLink
                  to="/notifications"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Bell size={15} /> Alerts
                </NavLink>
              </nav>
            )}

            <div className="nav-user">
              <span className="user-pill">
                {user.fullName}
                {user.role === 'mentor'
                  ? ' · Mentor'
                  : user.role === 'tpo'
                    ? ' · TPO'
                    : user.role === 'company'
                      ? ' · Company'
                      : user.auid
                        ? ` · AUID ${user.auid}`
                        : ''}
              </span>
              <button type="button" className="btn btn-secondary btn-sm-nav" onClick={handleSignOut}>
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          </>
        ) : (
          <div className="nav-links">
            <NavLink to="/privacy" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <ShieldCheck size={16} /> Privacy
            </NavLink>
            <NavLink to="/signin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Sign In
            </NavLink>
            <NavLink to="/signup" className="btn btn-primary">
              Get Started
            </NavLink>
          </div>
        )}
      </div>
    </header>
  );
}
