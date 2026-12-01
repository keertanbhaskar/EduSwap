import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { isAuthenticated } from './utils/auth';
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
  return isAuthenticated() ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard"    element={<Guard><Dashboard /></Guard>} />
        <Route path="/users"        element={<Guard><Users /></Guard>} />
        <Route path="/sessions"     element={<Guard><Sessions /></Guard>} />
        <Route path="/requests"     element={<Guard><Requests /></Guard>} />
        <Route path="/certificates" element={<Guard><Certificates /></Guard>} />
        <Route path="/moderation"   element={<Guard><ModerationPage /></Guard>} />
        <Route path="/announcements"element={<Guard><Announcements /></Guard>} />
        <Route path="/activity"     element={<Guard><ActivityLog /></Guard>} />
        <Route path="/settings"     element={<Guard><Settings /></Guard>} />
        <Route path="/"             element={<Navigate to="/dashboard" replace />} />
        <Route path="*"             element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
