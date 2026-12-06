const express = require("express");
const bcrypt = require("bcryptjs");
const { q, tx } = require("../db");
const A = require("../middleware/auth");
const S = require("../serialize");
const U = require("../util");

const r = express.Router();
r.use(A.need("admin"));

const FLEX = ["Fleksibel", "Part Time", "Full Time", "Weekend"];
const MODE = ["Remote", "Hybrid", "Onsite"];
const STAGES = ["Dikirim", "Ditinjau", "Wawancara", "Diterima", "Ditolak"];
const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const AVATARS = ["avatar-uiux.png", "avatar-frontend.png", "avatar-data.png"];
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const statusOf = function (stage) { return stage === "Diterima" ? "Diterima" : stage === "Ditolak" ? "Ditolak" : "Diproses"; };

function list(v, name, max) {
  const a = Array.isArray(v) ? v : [];
  if (a.length > 30) throw U.bad(name + " terlalu banyak");
  return a.map(function (x) { return U.str(x, name, { max: max || 400 }); }).filter(Boolean);
}

/* Validasi isi lowongan dari form admin */
function jobInput(b) {
  const o = {
    title: U.str(b.title, "Judul", { required: true, max: 160 }),
    company: U.str(b.company, "Perusahaan", { required: true, max: 160 }),
    avatar: AVATARS.indexOf(b.avatar) >= 0 ? b.avatar : AVATARS[0],
    flex: U.oneOf(b.flex, FLEX, "Fleksibilitas"),
    mode: U.oneOf(b.mode, MODE, "Mode kerja"),
    location: U.str(b.location, "Lokasi", { required: true, max: 160 }),
    deadline: U.str(b.deadline, "Deadline", { required: true, max: 10 }),
    about: U.str(b.about, "Deskripsi", { required: true, max: 4000 }),
    hidden: b.hidden ? 1 : 0,
    majors: list(b.majors, "Jurusan", 120), responsibilities: list(b.responsibilities, "Tanggung jawab"),
    requirements: list(b.requirements, "Persyaratan"), benefits: list(b.benefits, "Benefit"),
    workDays: null, workStart: null, workEnd: null,
    stipendMin: b.stipendMin == null || b.stipendMin === "" ? null : Math.max(0, parseInt(b.stipendMin, 10) || 0),
    stipendMax: b.stipendMax == null || b.stipendMax === "" ? null : Math.max(0, parseInt(b.stipendMax, 10) || 0)
  };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.deadline)) throw U.bad("Format deadline harus YYYY-MM-DD");
  if (Array.isArray(b.workDays) && b.workDays.length) {
    o.workDays = b.workDays.map(function (d) { return U.oneOf(d, DAYS, "Hari kerja"); }).join(",");
    o.workStart = HHMM.test(b.workStart) ? b.workStart : "08:00";
    o.workEnd = HHMM.test(b.workEnd) ? b.workEnd : "17:00";
  }
  return o;
}

async function writeJob(run, jobId, o) {
  await run("DELETE FROM job_majors WHERE job_id = ?", [jobId]);
  await run("DELETE FROM job_items WHERE job_id = ?", [jobId]);
  if (o.majors.length) await run("INSERT IGNORE INTO job_majors (job_id, major) VALUES ?", [o.majors.map(function (m) { return [jobId, m]; })]);
  const items = [];
  [["responsibility", o.responsibilities], ["requirement", o.requirements], ["benefit", o.benefits]].forEach(function (g) {
    g[1].forEach(function (t, i) { items.push([jobId, g[0], i, t]); });
  });
  if (items.length) await run("INSERT INTO job_items (job_id, kind, position, text) VALUES ?", [items]);
}
async function companyId(run, name, avatar) {
  await run("INSERT INTO companies (name, avatar) VALUES (?,?) ON DUPLICATE KEY UPDATE avatar = VALUES(avatar)", [name, avatar]);
  return (await run("SELECT id FROM companies WHERE name = ?", [name]))[0].id;
}

/* ---------- Lowongan ---------- */
r.post("/jobs", U.wrap(async function (req, res) {
  const o = jobInput(req.body);
  const id = await tx(async function (run) {
    const cid = await companyId(run, o.company, o.avatar);
    const ins = await run("INSERT INTO jobs (company_id, title, flex, mode, location, deadline, about, hidden, work_days, work_start, work_end, stipend_min, stipend_max) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
      [cid, o.title, o.flex, o.mode, o.location, o.deadline, o.about, o.hidden, o.workDays, o.workStart, o.workEnd, o.stipendMin, o.stipendMax]);
    await writeJob(run, ins.insertId, o);
    return ins.insertId;
  });
  res.status(201).json({ ok: true, id: id });
}));

r.put("/jobs/:id", U.wrap(async function (req, res) {
  const id = U.id(req.params.id, "Lowongan"), o = jobInput(req.body);
  await tx(async function (run) {
    if (!(await run("SELECT 1 FROM jobs WHERE id = ?", [id])).length) throw new U.HttpError(404, "Lowongan tidak ditemukan");
    const cid = await companyId(run, o.company, o.avatar);
    await run("UPDATE jobs SET company_id=?, title=?, flex=?, mode=?, location=?, deadline=?, about=?, hidden=?, work_days=?, work_start=?, work_end=?, stipend_min=?, stipend_max=? WHERE id=?",
      [cid, o.title, o.flex, o.mode, o.location, o.deadline, o.about, o.hidden, o.workDays, o.workStart, o.workEnd, o.stipendMin, o.stipendMax, id]);
    await writeJob(run, id, o);
  });
  res.json({ ok: true });
}));

r.patch("/jobs/:id/hidden", U.wrap(async function (req, res) {
  await q("UPDATE jobs SET hidden = ? WHERE id = ?", [req.body.hidden ? 1 : 0, U.id(req.params.id, "Lowongan")]);
  res.json({ ok: true });
}));
r.delete("/jobs/:id", U.wrap(async function (req, res) {
  await q("DELETE FROM jobs WHERE id = ?", [U.id(req.params.id, "Lowongan")]); res.json({ ok: true });
}));

/* ---------- Lamaran ---------- */
async function setStage(run, appId, stage) {
  const rows = await run("SELECT a.id, a.user_id, a.stage, j.title FROM applications a LEFT JOIN jobs j ON j.id = a.job_id WHERE a.id = ?", [appId]);
  if (!rows.length || rows[0].stage === stage) return false;
  await run("UPDATE applications SET stage = ?, status = ? WHERE id = ?", [stage, statusOf(stage), appId]);
  await run("INSERT INTO application_history (application_id, label) VALUES (?,?)", [appId, stage]);
  const kind = stage === "Diterima" ? "success" : stage === "Ditolak" ? "error" : "info";
  await S.notify(run, rows[0].user_id, "Lamaran " + (rows[0].title || "kamu") + " kini berstatus: " + stage + ".", "status.html", kind);
  return true;
}
r.patch("/applications/:id", U.wrap(async function (req, res) {
  const stage = U.oneOf(req.body.stage, STAGES, "Tahap"), id = U.id(req.params.id, "Lamaran");
  await tx(function (run) { return setStage(run, id, stage); });
  res.json({ ok: true });
}));
r.post("/applications/bulk", U.wrap(async function (req, res) {
  const stage = U.oneOf(req.body.stage, STAGES, "Tahap");
  const ids = (Array.isArray(req.body.ids) ? req.body.ids : []).slice(0, 200).map(function (x) { return U.id(x, "Lamaran"); });
  let n = 0;
  await tx(async function (run) { for (const id of ids) { if (await setStage(run, id, stage)) n++; } });
  res.json({ ok: true, changed: n });
}));
r.delete("/applications/:id", U.wrap(async function (req, res) {
  await q("DELETE FROM applications WHERE id = ?", [U.id(req.params.id, "Lamaran")]); res.json({ ok: true });
}));

/* ---------- Pengguna ---------- */
r.delete("/users/:id", U.wrap(async function (req, res) {
  await q("DELETE FROM users WHERE id = ?", [U.id(req.params.id, "Pengguna")]); res.json({ ok: true });
}));

/* ---------- Rekomendasi ---------- */
r.patch("/recommendations/:id", U.wrap(async function (req, res) {
  const status = U.oneOf(req.body.status, ["Menunggu", "Disetujui", "Ditolak"], "Status"), id = U.id(req.params.id, "Rekomendasi");
  await tx(async function (run) {
    const rows = await run("SELECT r.user_id, j.title FROM recommendations r LEFT JOIN jobs j ON j.id = r.job_id WHERE r.id = ?", [id]);
    if (!rows.length) throw new U.HttpError(404, "Permintaan tidak ditemukan");
    await run("UPDATE recommendations SET status = ? WHERE id = ?", [status, id]);
    await S.notify(run, rows[0].user_id, "Permintaan rekomendasi untuk " + (rows[0].title || "lowongan") + " kini: " + status + ".", "status.html", status === "Disetujui" ? "success" : status === "Ditolak" ? "error" : "info");
  });
  res.json({ ok: true });
}));

/* ---------- Dosen ---------- */
r.post("/lecturers", U.wrap(async function (req, res) {
  const name = U.str(req.body.name, "Nama", { required: true, max: 160 }), email = U.email(req.body.email), pass = U.password(req.body.password);
  try {
    const ins = await q("INSERT INTO lecturers (name, email, password_hash) VALUES (?,?,?)", [name, email, await bcrypt.hash(pass, 12)]);
    res.status(201).json({ ok: true, id: ins.insertId });
  } catch (e) { if (e.code === "ER_DUP_ENTRY") throw new U.HttpError(409, "Email sudah dipakai"); throw e; }
}));
r.put("/lecturers/:id", U.wrap(async function (req, res) {
  const id = U.id(req.params.id, "Dosen"), name = U.str(req.body.name, "Nama", { required: true, max: 160 }), email = U.email(req.body.email);
  try {
    await q("UPDATE lecturers SET name = ?, email = ? WHERE id = ?", [name, email, id]);
    if (req.body.password) await q("UPDATE lecturers SET password_hash = ? WHERE id = ?", [await bcrypt.hash(U.password(req.body.password), 12), id]);
    res.json({ ok: true });
  } catch (e) { if (e.code === "ER_DUP_ENTRY") throw new U.HttpError(409, "Email sudah dipakai"); throw e; }
}));
r.delete("/lecturers/:id", U.wrap(async function (req, res) {
  await q("DELETE FROM lecturers WHERE id = ?", [U.id(req.params.id, "Dosen")]); res.json({ ok: true });
}));

/* ---------- Akun admin ---------- */
r.patch("/account", U.wrap(async function (req, res) {
  const name = U.str(req.body.name, "Nama", { required: true, max: 120 }), email = U.email(req.body.email);
  const rows = await q("SELECT password_hash FROM admins WHERE id = ?", [req.auth.id]);
  if (!rows.length || !(await bcrypt.compare(String(req.body.current || ""), rows[0].password_hash))) throw U.bad("Kata sandi saat ini salah");
  await q("UPDATE admins SET name = ?, email = ? WHERE id = ?", [name, email, req.auth.id]);
  if (req.body.password) await q("UPDATE admins SET password_hash = ? WHERE id = ?", [await bcrypt.hash(U.password(req.body.password), 12), req.auth.id]);
  res.json({ ok: true });
}));

module.exports = r;
