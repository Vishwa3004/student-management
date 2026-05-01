const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

// ── Validate required env vars at startup ──────────────────────────────────
const REQUIRED_ENV = ["MONGO_URI", "JWT_SECRET", "CLIENT_ORIGIN"];
const missing = REQUIRED_ENV.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`[startup] Missing env vars: ${missing.join(", ")}`);
  process.exit(1);
}

connectDB();

const app = express();

// ── Security headers ───────────────────────────────────────────────────────
app.use(helmet());

// ── Compression ───────────────────────────────────────────────────────────
app.use(compression());

// ── CORS ──────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ── Body parser (limit payload size) ──────────────────────────────────────
app.use(express.json({ limit: "10kb" }));

// ── HTTP request logging ───────────────────────────────────────────────────
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// ── Global rate limiter ────────────────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { msg: "Too many requests, please try again later." },
});
app.use("/api", globalLimiter);

// ── Auth-specific stricter limiter ────────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { msg: "Too many auth attempts, please try again later." },
});

// ── Routes ─────────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) =>
  res.json({ status: "ok", env: process.env.NODE_ENV, ts: new Date().toISOString() })
);
app.use("/api/auth",       authLimiter, require("./routes/authRoutes"));
app.use("/api/students",   require("./routes/studentRoutes"));
app.use("/api/attendance", require("./routes/attendanceRoutes"));
app.use("/api/grades",     require("./routes/gradeRoutes"));
app.use("/api/notices",    require("./routes/noticeRoutes"));
app.use("/api/profile",    require("./routes/profileRoutes"));

// ── 404 handler ────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ msg: "Route not found" }));

// ── Global error handler ───────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const isDev = process.env.NODE_ENV !== "production";
  console.error("[error]", err);
  res.status(err.status || 500).json({
    msg: isDev ? err.message : "Internal server error",
    ...(isDev && { stack: err.stack }),
  });
});

// ── Start server ───────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () =>
  console.log(`[server] Running on port ${PORT} (${process.env.NODE_ENV || "development"})`)
);

// ── Graceful shutdown ──────────────────────────────────────────────────────
const shutdown = (signal) => {
  console.log(`[server] ${signal} received — shutting down gracefully`);
  server.close(() => {
    console.log("[server] HTTP server closed");
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000); // force exit after 10s
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT",  () => shutdown("SIGINT"));
process.on("uncaughtException",  (err) => { console.error("[uncaughtException]", err); process.exit(1); });
process.on("unhandledRejection", (err) => { console.error("[unhandledRejection]", err); process.exit(1); });
