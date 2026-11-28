import { Routes, Route } from "react-router-dom";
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
import GenerateCertificate from "./pages/GenerateCertificate";
import VerifyCertificate from "./pages/VerifyCertificate";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify" element={<VerifyCertificate />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/certificates" element={<Certificates />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/live-sessions" element={<LiveSessions />} />
            <Route path="/live-session/:sessionId" element={<LiveSessionRoom />} />
            <Route path="/course-diary" element={<CourseDiary />} />
            <Route path="/generate-certificate" element={<GenerateCertificate />} />
          </Route>
        </Routes>
      </main>
    </div>
  );
}
