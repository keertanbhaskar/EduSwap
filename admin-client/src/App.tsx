import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { clearAuth, getToken, setAuth } from './utils/auth';
import api from './api/axios';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Sessions from './pages/Sessions';
import Requests from './pages/Requests';
import Certificates from './pages/Certificates';
import Settings from './pages/Settings';
import ModerationPage from './pages/ModerationPage';
import Announcements from './pages/Announcements';
import ActivityLog from './pages/ActivityLog';

function Guard({ children }: { children: React.ReactNode }) {
  return getToken() ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  const [verified, setVerified] = useState(false);

  // On every cold start: validate the stored token against the server.
  // If the server rejects it (expired / revoked) clear storage and redirect to login.
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setVerified(true);
      return;
    }

    api.get('/api/admin/dashboard/stats')
      .then(() => {
        // Token is valid — keep session
        setVerified(true);
      })
      .catch(() => {
        // Invalid or expired token — force re-login
        clearAuth();
        setVerified(true);
      });
  }, []);

  // Show nothing while we verify so there's no flash of admin content
  if (!verified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sage/5 via-offwhite to-tomato/5 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-sage/30 border-t-sage" />
      </div>
    );
  }

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/login"         element={<Login />} />
        <Route path="/dashboard"     element={<Guard><Dashboard /></Guard>} />
        <Route path="/users"         element={<Guard><Users /></Guard>} />
        <Route path="/sessions"      element={<Guard><Sessions /></Guard>} />
        <Route path="/requests"      element={<Guard><Requests /></Guard>} />
        <Route path="/certificates"  element={<Guard><Certificates /></Guard>} />
        <Route path="/moderation"    element={<Guard><ModerationPage /></Guard>} />
        <Route path="/announcements" element={<Guard><Announcements /></Guard>} />
        <Route path="/activity"      element={<Guard><ActivityLog /></Guard>} />
        <Route path="/settings"      element={<Guard><Settings /></Guard>} />
        <Route path="/"              element={<Navigate to="/dashboard" replace />} />
        <Route path="*"              element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
