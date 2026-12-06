require("dotenv").config();
const env = process.env;
const isProd = env.NODE_ENV === "production";

if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) {
  if (isProd) { console.error("JWT_SECRET wajib diisi (minimal 32 karakter)"); process.exit(1); }
  console.warn("[config] JWT_SECRET belum aman — hanya boleh untuk development");
}

module.exports = {
  isProd,
  port: Number(env.PORT) || 3000,
  db: {
    host: env.DB_HOST || "localhost",
    port: Number(env.DB_PORT) || 3306,
    user: env.DB_USER || "root",
    password: env.DB_PASSWORD || "",
    database: env.DB_NAME || "magangin",
    ssl: env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
    exists: env.DB_EXISTS === "true"   // true = database sudah dibuat di hosting, init tidak menjalankan CREATE DATABASE
  },
  jwtSecret: env.JWT_SECRET || "dev-secret-jangan-dipakai-di-produksi-0000",
  corsOrigins: (env.CORS_ORIGINS || "http://localhost:3000").split(",").map(function (s) { return s.trim(); }).filter(Boolean),
  frontendUrl: (env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, ""),
  cookieSameSite: env.COOKIE_SAMESITE || "lax",
  cookieSecure: env.COOKIE_SECURE === "true",
  uploadDir: env.UPLOAD_DIR || "./uploads",
  smtp: { host: env.SMTP_HOST || "", port: Number(env.SMTP_PORT) || 587, user: env.SMTP_USER || "", pass: env.SMTP_PASS || "", from: env.MAIL_FROM || "MagangIn <no-reply@magangin.id>" }
};
