require("dotenv").config();

// Production fallbacks — these run on Render where .env is not committed
process.env.MONGO_URI = process.env.MONGO_URI || "mongodb+srv://4al23cs065_db_user:dm4iMQh7yWfjIaKE@cluster0.bjc2kee.mongodb.net/eduswap?retryWrites=true&w=majority";
process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2";
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "z9y8x7w6v5u4z9y8x7w6v5u4z9y8x7w6v5u4z9y8x7w6v5u4z9y8x7w6v5u4z9y8";
process.env.JWT_ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES || "15m";
process.env.JWT_REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES || "7d";
process.env.LIVEKIT_URL = process.env.LIVEKIT_URL || "wss://eduswap-o6rpqvih.livekit.cloud";
process.env.LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY || "API3Eky3w38RBt9";
process.env.LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET || "tDaeOfe2LSnqI8NQMFdx5dFPQsVFSFvhZU8rvMZnqsLA";
process.env.CLIENT_URL = process.env.CLIENT_URL || "https://edu-swap-wine.vercel.app";

// New Render URL (updated)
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

const corsOptions = {
  origin: true, // reflect request origin — allows all origins
  credentials: true,
};

const io = new Server(server, { cors: corsOptions });

// --- Security middleware ---
app.use(helmet({ crossOriginResourcePolicy: false, contentSecurityPolicy: false }));

// CORS — must be first, before any other middleware
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", req.headers.origin || "*");
  res.header("Access-Control-Allow-Credentials", "true");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type,Authorization,X-Requested-With");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});
app.use(cors(corsOptions));
// Handle preflight for ALL routes — must be before other middleware
app.options("*", cors(corsOptions));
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
