const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const express = require("express");
const rateLimit = require("express-rate-limit");
const { q, tx } = require("../db");
const cfg = require("../config");
const A = require("../middleware/auth");
const U = require("../util");
const mailer = require("../mailer");

const r = express.Router();
const COST = 12;
/* Hash palsu agar waktu respons login sama baik email ada maupun tidak (cegah user enumeration via timing) */
const DUMMY = bcrypt.hashSync("tidak-dipakai", COST);

const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { error: "Terlalu banyak percobaan, coba lagi nanti" } });
const forgotLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false, message: { error: "Terlalu banyak permintaan, coba lagi nanti" } });

const TABLE = { user: "users", admin: "admins", lecturer: "lecturers" };

r.post("/register", loginLimit, U.wrap(async function (req, res) {
  const name = U.str(req.body.name, "Nama", { required: true, max: 120 });
  const email = U.email(req.body.email);
  const pass = U.password(req.body.password);
  const hash = await bcrypt.hash(pass, COST);
  try {
    const out = await q("INSERT INTO users (name, email, password_hash) VALUES (?,?,?)", [name, email, hash]);
    A.issue(res, "user", out.insertId);
    res.status(201).json({ ok: true });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") throw new U.HttpError(409, "Email sudah terdaftar");
    throw e;
  }
}));

r.post("/login", loginLimit, U.wrap(async function (req, res) {
  const role = U.oneOf(req.body.role || "user", A.ROLES, "Peran");
  const email = U.email(req.body.email);
  const pass = String(req.body.password || "");
  const rows = await q("SELECT id, password_hash FROM " + TABLE[role] + " WHERE email = ?", [email]);
  const ok = await bcrypt.compare(pass, rows.length ? rows[0].password_hash : DUMMY);
  if (!rows.length || !ok) throw new U.HttpError(401, "Email atau kata sandi salah");
  A.issue(res, role, rows[0].id);
  res.json({ ok: true });
}));

r.post("/logout", function (req, res) {
  const role = req.body && req.body.role;
  if (A.ROLES.indexOf(role) >= 0) A.clear(res, role);
  res.json({ ok: true });
});

/* Ganti sandi (sudah login). Sandi lama wajib benar. */
r.post("/change-password", A.need("user"), U.wrap(async function (req, res) {
  const rows = await q("SELECT password_hash FROM users WHERE id = ?", [req.auth.id]);
  if (!rows.length || !(await bcrypt.compare(String(req.body.current || ""), rows[0].password_hash))) throw new U.HttpError(400, "Kata sandi saat ini salah");
  const next = U.password(req.body.password);
  await q("UPDATE users SET password_hash = ? WHERE id = ?", [await bcrypt.hash(next, COST), req.auth.id]);
  res.json({ ok: true });
}));

/* Lupa sandi: respons selalu sama, apa pun isi email (tidak membocorkan siapa yang terdaftar) */
r.post("/forgot", forgotLimit, U.wrap(async function (req, res) {
  const email = U.email(req.body.email);
  const rows = await q("SELECT id, name FROM users WHERE email = ?", [email]);
  if (rows.length) {
    const token = crypto.randomBytes(32).toString("hex");
    const hash = crypto.createHash("sha256").update(token).digest("hex");
    await q("UPDATE password_resets SET used_at = NOW() WHERE user_id = ? AND used_at IS NULL", [rows[0].id]);
    await q("INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?,?, DATE_ADD(NOW(), INTERVAL 30 MINUTE))", [rows[0].id, hash]);
    mailer.sendReset(email, rows[0].name, cfg.frontendUrl + "/pages/reset-password.html?token=" + token).catch(function (e) { console.error("[mail]", e.message); });
  }
  res.json({ ok: true, message: "Jika email terdaftar, tautan atur ulang telah dikirim." });
}));

r.post("/reset", forgotLimit, U.wrap(async function (req, res) {
  const token = String(req.body.token || "");
  if (!/^[a-f0-9]{64}$/.test(token)) throw U.bad("Tautan tidak valid atau kedaluwarsa");
  const pass = U.password(req.body.password);
  const hash = crypto.createHash("sha256").update(token).digest("hex");
  const newHash = await bcrypt.hash(pass, COST);
  await tx(async function (run) {
    const rows = await run("SELECT id, user_id FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW() FOR UPDATE", [hash]);
    if (!rows.length) throw U.bad("Tautan tidak valid atau kedaluwarsa");
    await run("UPDATE users SET password_hash = ? WHERE id = ?", [newHash, rows[0].user_id]);
    await run("UPDATE password_resets SET used_at = NOW() WHERE id = ?", [rows[0].id]);
  });
  res.json({ ok: true });
}));

module.exports = r;
