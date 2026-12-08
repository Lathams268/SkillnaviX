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
    return <Navigate to={user.selectedSubjectId ? '/roadmap' : '/subjects'} replace />;
  }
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
            <Route path="*" element={<Navigate to="/signin" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
