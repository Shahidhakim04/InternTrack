import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/useAuth';
import ApplicationEditor from './pages/ApplicationEditor';
import Applications from './pages/Applications';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Register from './pages/Register';

function RequireAuth({ children }) {
  const { isAuthenticated, isLoading, authError, refreshSession } = useAuth();
  if (isLoading) {
    return <main className="page-content" aria-live="polite">Checking your session…</main>;
  }
  if (authError) {
    return (
      <main className="page-content">
        <p role="alert">{authError}</p>
        <button className="button button-primary" type="button" onClick={refreshSession}>Try again</button>
      </main>
    );
  }
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
      <Route path="/applications" element={<RequireAuth><Applications /></RequireAuth>} />
      <Route path="/applications/new" element={<RequireAuth><ApplicationEditor /></RequireAuth>} />
      <Route path="/applications/:applicationId/edit" element={<RequireAuth><ApplicationEditor /></RequireAuth>} />
      <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
