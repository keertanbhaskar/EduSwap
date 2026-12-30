import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAppDispatch } from "./store/hooks";
import { setCredentials, logout } from "./store/authSlice";
import api from "./api/axios";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Marketplace from "./pages/Marketplace";
import Requests from "./pages/Requests";
import Profile from "./pages/Profile";
import Certificates from "./pages/Certificates";
import Chat from "./pages/Chat";
import LiveSessions from "./pages/LiveSessions";
import LiveSessionRoom from "./pages/LiveSessionRoom";
import CourseDiary from "./pages/CourseDiary";
import VerifyCertificate from "./pages/VerifyCertificate";
import SkillTest from "./pages/SkillTest";
import VerifyEmail from "./pages/VerifyEmail";

export default function App() {
  const dispatch = useAppDispatch();
  // Wait for the cookie check before routing, so refreshing a meeting link does not bounce to /login.
  const [restoring, setRestoring] = useState(true);

  // On every cold start try to restore the session from the httpOnly cookie.
  // If /auth/refresh succeeds we get a fresh accessToken + user; if it fails
  // (no cookie / expired) we just leave auth state as null — user stays on
  // public pages until they log in manually.
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.post("/auth/refresh");
        if (data.accessToken) {
          // Fetch current user profile with the new token
          const meRes = await api.get("/auth/me", {
            headers: { Authorization: `Bearer ${data.accessToken}` },
          });
          dispatch(setCredentials({ user: meRes.data.user, accessToken: data.accessToken }));
        }
      } catch {
        // No valid session — stays logged out silently
        dispatch(logout());
      } finally {
        setRestoring(false);
      }
    })();
  }, [dispatch]);

  if (restoring) {
    return <div className="min-h-screen flex items-center justify-center">Loading…</div>;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify" element={<VerifyCertificate />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/skill-test" element={<SkillTest />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/certificates" element={<Certificates />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/live-sessions" element={<LiveSessions />} />
            <Route path="/live-session/:sessionId" element={<LiveSessionRoom />} />
            <Route path="/course-diary" element={<CourseDiary />} />
            <Route path="/generate-certificate" element={<Navigate to="/certificates" replace />} />
          </Route>
        </Routes>
      </main>
    </div>
  );
}
