import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { Navbar } from './components/Navbar.jsx';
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

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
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
            <Route path="*" element={<Navigate to="/signin" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
