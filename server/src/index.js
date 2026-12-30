require("dotenv").config();

// Secrets come only from the environment (server/.env locally, dashboard vars when hosted).
const REQUIRED_ENV = [
  "MONGO_URI", "JWT_SECRET", "JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET",
  "LIVEKIT_URL", "LIVEKIT_API_KEY", "LIVEKIT_API_SECRET",
];
const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
if (missing.length) {
  throw new Error(`Missing environment variables: ${missing.join(", ")}`);
}
process.env.JWT_ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES || "15m";
process.env.JWT_REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES || "7d";
process.env.CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");
const rateLimit = require("express-rate-limit");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/error");
const initChatSocket = require("./sockets/chatSocket");
const { initRedis } = require("./utils/redis");

const authRoutes = require("./routes/authRoutes");
const authRoutesV2 = require("./routes/authRoutesV2"); // Enhanced auth with 2FA
const userRoutes = require("./routes/userRoutes");
const skillRoutes = require("./routes/skillRoutes");
const requestRoutes = require("./routes/requestRoutes");
const sessionRoutes = require("./routes/sessionRoutes");
const liveSessionRoutes = require("./routes/liveSessionRoutes");
const certificateRoutes = require("./routes/certificateRoutes");
const chatRoutes = require("./routes/chatRoutes");
const adminRoutes = require("./routes/adminRoutes");
// moderationRoutes loaded lazily to avoid startup crash on missing middleware
let moderationRoutes = null;
try {
  moderationRoutes = require("./routes/moderation");
} catch (e) {
  console.warn("[Server] Moderation routes unavailable:", e.message);
}

connectDB().then(() => {
  // Auto-seed default users on first startup (safe — skips if already exist)
  // Demo accounts have publicly known passwords, so seeding is opt-in for local use.
  if (process.env.SEED_DEMO_USERS === "true") {
    require("./scripts/createSuperAdmin").run().catch((e) =>
      console.warn("[Seed] Skipped:", e.message)
    );
  }
});
initRedis();

const app = express();
const server = http.createServer(app);

// In production only our own frontends may call the API, because the login cookie is cross-site.
const allowedOrigins = [process.env.CLIENT_URL, process.env.ADMIN_URL]
  .filter(Boolean)
  .map((url) => url.replace(/\/$/, ""));
const isAllowedOrigin = (origin) =>
  !origin || process.env.NODE_ENV !== "production" || allowedOrigins.includes(origin);

// Behind Render's proxy, so the rate limiter sees real client addresses
app.set("trust proxy", 1);

const io = new Server(server, {
  cors: { origin: allowedOrigins.length ? allowedOrigins : true, credentials: true },
  allowRequest: (req, done) => done(null, isAllowedOrigin(req.headers.origin)),
});

// CORS — absolute first middleware
app.use((req, res, next) => {
  if (!isAllowedOrigin(req.headers.origin)) { res.sendStatus(403); return; }
  res.setHeader("Access-Control-Allow-Origin", req.headers.origin || "*");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization,X-Requested-With,Accept");
  if (req.method === "OPTIONS") { res.sendStatus(204); return; }
  next();
});

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(morgan("dev"));

// Global rate limiter
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }));

// --- Routes ---
app.get("/api/health", (req, res) => res.json({ status: "ok", uptime: process.uptime() }));

// V2 Auth endpoints (with OTP, 2FA, OAuth) - preferred
app.use("/api/v2/auth", authRoutesV2);

// Legacy auth endpoints (maintained for compatibility)
app.use("/api/auth", authRoutes);

app.use("/api/users", userRoutes);
app.use("/api/tests", require("./routes/testRoutes"));
app.use("/api/skills", skillRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/live-sessions", liveSessionRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/admin", adminRoutes);
if (moderationRoutes) app.use("/api/moderation", moderationRoutes);

app.use(notFound);
app.use(errorHandler);

initChatSocket(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`[Server] EduSwap API running on port ${PORT}`));

module.exports = { app, server };
