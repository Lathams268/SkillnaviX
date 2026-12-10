import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Calculator,
  LayoutDashboard,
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
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const MOBILE_FIRST_PATHS = new Set(['/signup', '/otp', '/signin', '/subjects', '/roadmap']);

export function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // The 5 Phase 1 screens render their own white logo header inside MobileShell (per PDF)
  if (MOBILE_FIRST_PATHS.has(location.pathname)) {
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

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={homePath} className="brand" style={{ textDecoration: 'none' }}>
          <span className="brand-mark">SX</span>
          <span>SkillnaviX</span>
        </Link>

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
              <nav className="nav-links">
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <LayoutDashboard size={16} /> Dashboard
                </NavLink>
                <NavLink
                  to="/subjects"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <BookOpen size={16} /> Subjects
                </NavLink>
                <NavLink
                  to="/roadmap"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Compass size={16} /> Roadmap
                </NavLink>
                <NavLink
                  to="/skill-gap"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Target size={16} /> Skill Gap
                </NavLink>
                <NavLink
                  to="/study-plan"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <ListChecks size={16} /> Study Plan
                </NavLink>
                <NavLink
                  to="/progress"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <TrendingUp size={16} /> Progress
                </NavLink>
                <NavLink
                  to="/notifications"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Bell size={16} /> Alerts
                </NavLink>
                <NavLink
                  to="/aptitude"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Calculator size={16} /> Maths Aptitude
                </NavLink>
                <NavLink
                  to="/interviews"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Briefcase size={16} /> AI Interview
                </NavLink>
                <NavLink
                  to="/jobs"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Building2 size={16} /> Jobs
                </NavLink>
                <NavLink
                  to="/doubt-chat"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <MessageSquare size={16} /> Doubt Chat
                </NavLink>
                <NavLink
                  to="/courses"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <GraduationCap size={16} /> Courses
                </NavLink>
                <NavLink
                  to="/simulator"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Sliders size={16} /> Simulator
                </NavLink>
                <NavLink
                  to="/resume"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <FileText size={16} /> Resume
                </NavLink>
                <NavLink
                  to="/feedback"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <MessageCircle size={16} /> Feedback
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
              <button type="button" className="btn btn-secondary" onClick={handleSignOut}>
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
