require("dotenv").config();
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
  require("./scripts/createSuperAdmin").run().catch((e) =>
    console.warn("[Seed] Skipped:", e.message)
  );
});
initRedis();

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3001",
  "http://127.0.0.1:3001",
  "https://eduswap.vercel.app",         // common Vercel project name
  "https://eduswap-keertanbhaskar.vercel.app", // personal Vercel URL
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, health checks)
    if (!origin) return callback(null, true);
    if (
      allowedOrigins.includes(origin) ||
      /\.vercel\.app$/.test(new URL(origin).hostname) ||
      /\.netlify\.app$/.test(new URL(origin).hostname) ||
      /\.onrender\.com$/.test(new URL(origin).hostname)
    ) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
};

const io = new Server(server, {
  cors: corsOptions,
});

// --- Security middleware ---
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(xss());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Global rate limiter (per-route limiters add stricter caps, e.g. on /auth)
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));

// --- Routes ---
app.get("/api/health", (req, res) => res.json({ status: "ok", uptime: process.uptime() }));

// V2 Auth endpoints (with OTP, 2FA, OAuth) - preferred
app.use("/api/v2/auth", authRoutesV2);

// Legacy auth endpoints (maintained for compatibility)
app.use("/api/auth", authRoutes);

app.use("/api/users", userRoutes);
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
