import { useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { CourseSidebar } from './components/CourseSidebar.jsx';
import { SignUpPage } from './pages/SignUpPage.jsx';
import { OtpPage } from './pages/OtpPage.jsx';
import { SignInPage } from './pages/SignInPage.jsx';
import { SubjectPage } from './pages/SubjectPage.jsx';
import { RoadmapPage } from './pages/RoadmapPage.jsx';
import { LearnPage } from './pages/LearnPage.jsx';
import { TestPage } from './pages/TestPage.jsx';
import { ResultPage } from './pages/ResultPage.jsx';
import { AptitudePage } from './pages/AptitudePage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { SkillGapPage } from './pages/SkillGapPage.jsx';
import { StudyPlanPage } from './pages/StudyPlanPage.jsx';
import { ProgressPage } from './pages/ProgressPage.jsx';
import { NotificationsPage } from './pages/NotificationsPage.jsx';
import { MentorPage } from './pages/MentorPage.jsx';
import { InterviewHubPage } from './pages/InterviewHubPage.jsx';
import { MockInterviewPage } from './pages/MockInterviewPage.jsx';
import { InterviewFeedbackPage } from './pages/InterviewFeedbackPage.jsx';
import { FailureReviewPage } from './pages/FailureReviewPage.jsx';
import { JobsPage } from './pages/JobsPage.jsx';
import { DoubtChatPage } from './pages/DoubtChatPage.jsx';
import { TpoDashboardPage } from './pages/TpoDashboardPage.jsx';
import { CoursesPage } from './pages/CoursesPage.jsx';
import { SimulatorPage } from './pages/SimulatorPage.jsx';
import { ResumeAnalyzerPage } from './pages/ResumeAnalyzerPage.jsx';
import { CompanyPortalPage } from './pages/CompanyPortalPage.jsx';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage.jsx';
import { FeedbackPage } from './pages/FeedbackPage.jsx';
import { AnalyticsPage } from './pages/AnalyticsPage.jsx';
import { NotesReviewPage } from './pages/NotesReviewPage.jsx';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="container">
        <div className="card">Restoring session...</div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/signin" replace />;
  }
  return children;
}

function GuestOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) {
    if (user.role === 'mentor') {
      return <Navigate to="/mentor" replace />;
    }
    if (user.role === 'tpo') {
      return <Navigate to="/tpo" replace />;
    }
    if (user.role === 'company') {
      return <Navigate to="/company" replace />;
    }
    return <Navigate to={user.selectedSubjectId ? '/dashboard' : '/subjects'} replace />;
  }
  return children;
}

function MentorOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/signin" replace />;
  if (user.role !== 'mentor') return <Navigate to="/dashboard" replace />;
  return children;
}

function TpoOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/signin" replace />;
  if (user.role !== 'tpo' && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

function CompanyOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/signin" replace />;
  if (user.role !== 'company' && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

function ReviewerOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/signin" replace />;
  if (!['mentor', 'tpo', 'admin'].includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

const AUTH_ONLY_ROUTES = new Set(['/signup', '/otp', '/signin']);

function AppFooter() {
  const location = useLocation();
  if (AUTH_ONLY_ROUTES.has(location.pathname)) return null;
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border)',
        background: 'var(--surface)',
        padding: '0.9rem 1.25rem',
        fontSize: '0.84rem',
        color: 'var(--text-muted)'
      }}
    >
      <div
        style={{
          maxWidth: '1120px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}
      >
        <span>SkillnaviX · Engineering Study &amp; Career Navigation</span>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/privacy">Privacy Policy &amp; Consent</Link>
          <Link to="/feedback">Pilot Feedback</Link>
        </div>
      </div>
    </footer>
  );
}

function AppShell({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAuthScreen = AUTH_ONLY_ROUTES.has(location.pathname);
  const isTestScreen = location.pathname.startsWith('/test/');
  const showStudentSidebar = Boolean(user && user.role === 'student' && !isAuthScreen && !isTestScreen);

  if (!showStudentSidebar) {
    return (
      <div className="app-shell">
        <Navbar />
        {children}
        <AppFooter />
      </div>
    );
  }

  return (
    <div className="sx-workspace-shell">
      <CourseSidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="sx-workspace-main">
        <Navbar showSidebarToggle onOpenSidebar={() => setSidebarOpen(true)} />
        <main className="sx-workspace-content">{children}</main>
        <AppFooter />
      </div>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<Navigate to="/signin" replace />} />
            <Route
              path="/signup"
              element={
                <GuestOnlyRoute>
                  <SignUpPage />
                </GuestOnlyRoute>
              }
            />
            <Route path="/otp" element={<OtpPage />} />
            <Route
              path="/signin"
              element={
                <GuestOnlyRoute>
                  <SignInPage />
                </GuestOnlyRoute>
              }
            />

            <Route
              path="/subjects"
              element={
                <ProtectedRoute>
                  <SubjectPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/roadmap"
              element={
                <ProtectedRoute>
                  <RoadmapPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learn/:chapterId"
              element={
                <ProtectedRoute>
                  <LearnPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/test/:attemptId"
              element={
                <ProtectedRoute>
                  <TestPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/result/:attemptId"
              element={
                <ProtectedRoute>
                  <ResultPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/aptitude"
              element={
                <ProtectedRoute>
                  <AptitudePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/skill-gap"
              element={
                <ProtectedRoute>
                  <SkillGapPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/study-plan"
              element={
                <ProtectedRoute>
                  <StudyPlanPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/progress"
              element={
                <ProtectedRoute>
                  <ProgressPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/alerts"
              element={
                <ProtectedRoute>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/jobs"
              element={
                <ProtectedRoute>
                  <JobsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doubt-chat"
              element={
                <ProtectedRoute>
                  <DoubtChatPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tpo"
              element={
                <TpoOnlyRoute>
                  <TpoDashboardPage />
                </TpoOnlyRoute>
              }
            />
            <Route
              path="/courses"
              element={
                <ProtectedRoute>
                  <CoursesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/simulator"
              element={
                <ProtectedRoute>
                  <SimulatorPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/resume"
              element={
                <ProtectedRoute>
                  <ResumeAnalyzerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/company"
              element={
                <CompanyOnlyRoute>
                  <CompanyPortalPage />
                </CompanyOnlyRoute>
              }
            />
            <Route
              path="/mentor"
              element={
                <MentorOnlyRoute>
                  <MentorPage />
                </MentorOnlyRoute>
              }
            />
            <Route
              path="/interviews"
              element={
                <ProtectedRoute>
                  <InterviewHubPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/interviews/failures"
              element={
                <ProtectedRoute>
                  <FailureReviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/interviews/:interviewId"
              element={
                <ProtectedRoute>
                  <MockInterviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/interviews/:interviewId/feedback"
              element={
                <ProtectedRoute>
                  <InterviewFeedbackPage />
                </ProtectedRoute>
              }
            />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route
              path="/feedback"
              element={
                <ProtectedRoute>
                  <FeedbackPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/analytics"
              element={
                <TpoOnlyRoute>
                  <AnalyticsPage />
                </TpoOnlyRoute>
              }
            />
            <Route
              path="/notes-review"
              element={
                <ReviewerOnlyRoute>
                  <NotesReviewPage />
                </ReviewerOnlyRoute>
              }
            />
            <Route path="*" element={<Navigate to="/signin" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
