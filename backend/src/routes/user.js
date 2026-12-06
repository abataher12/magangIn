const express = require("express");
const { q, tx } = require("../db");
const A = require("../middleware/auth");
const up = require("../middleware/upload");
const S = require("../serialize");
const U = require("../util");

const r = express.Router();
/* Guard hanya untuk path milik router ini (router dipasang di /api, jangan blokir endpoint lain) */
r.use(["/me", "/saved", "/notifications", "/applications", "/recommendations"], A.need("user"));

const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const TIME = /^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/;

/* Ubah profil (hanya kolom yang diizinkan) */
r.patch("/me", U.wrap(async function (req, res) {
  const b = req.body, set = [], val = [];
  const add = function (col, v) { set.push(col + " = ?"); val.push(v); };
  if ("name" in b) add("name", U.str(b.name, "Nama", { required: true, max: 120 }));
  if ("phone" in b) add("phone", U.str(b.phone, "Telepon", { max: 30 }));
  if ("semester" in b) add("semester", U.str(b.semester, "Semester", { max: 4 }));
  if ("university" in b) add("university", U.str(b.university, "Universitas", { max: 120 }));
  if ("major" in b) add("major", U.str(b.major, "Jurusan", { max: 120 }));
  if ("twofa" in b) add("twofa", b.twofa ? 1 : 0);
  if (set.length) await q("UPDATE users SET " + set.join(", ") + " WHERE id = ?", val.concat([req.auth.id]));
  res.json({ ok: true });
}));

/* Ganti seluruh jadwal kuliah */
r.put("/me/schedule", U.wrap(async function (req, res) {
  const list = Array.isArray(req.body.schedule) ? req.body.schedule.slice(0, 60) : [];
  const rows = list.map(function (c) {
    return [req.auth.id, U.oneOf(c.day, DAYS, "Hari"), U.oneOf(String(c.time), [String(c.time)].filter(function (t) { return TIME.test(t); }), "Jam"), U.str(c.name, "Nama kuliah", { max: 120 })];
  });
  await tx(async function (run) {
    await run("DELETE FROM user_schedules WHERE user_id = ?", [req.auth.id]);
    if (rows.length) await run("INSERT INTO user_schedules (user_id, day, time_range, name) VALUES ?", [rows]);
  });
  res.json({ ok: true });
}));

/* Foto profil & CV tersimpan */
r.post("/me/photo", up.parser(["file"]), U.wrap(async function (req, res) {
  const f = req.files && req.files.file && req.files.file[0];
  if (!f) throw U.bad("Pilih gambar");
  const saved = await up.saveFile(f, { type: "user", id: req.auth.id }, "photo", "image");
  await q("UPDATE users SET photo_file_id = ? WHERE id = ?", [saved.id, req.auth.id]);
  res.json({ ok: true, photo: "/api/files/" + saved.id });
}));
r.post("/me/cv", up.parser(["file"]), U.wrap(async function (req, res) {
  const f = req.files && req.files.file && req.files.file[0];
  if (!f) throw U.bad("Pilih berkas PDF");
  const saved = await up.saveFile(f, { type: "user", id: req.auth.id }, "cv", "pdf");
  await q("UPDATE users SET cv_file_id = ? WHERE id = ?", [saved.id, req.auth.id]);
  res.json({ ok: true, cv: { fileId: saved.id, name: saved.name } });
}));

/* Simpan / batal simpan lowongan */
r.post("/saved/:jobId", U.wrap(async function (req, res) {
  const jobId = U.id(req.params.jobId, "Lowongan");
  const has = await q("SELECT 1 FROM saved_jobs WHERE user_id = ? AND job_id = ?", [req.auth.id, jobId]);
  if (has.length) { await q("DELETE FROM saved_jobs WHERE user_id = ? AND job_id = ?", [req.auth.id, jobId]); return res.json({ saved: false }); }
  const job = await q("SELECT id FROM jobs WHERE id = ? AND hidden = 0", [jobId]);
  if (!job.length) throw new U.HttpError(404, "Lowongan tidak ditemukan");
  await q("INSERT INTO saved_jobs (user_id, job_id) VALUES (?,?)", [req.auth.id, jobId]);
  res.json({ saved: true });
}));

/* Notifikasi */
r.post("/notifications/read-all", U.wrap(async function (req, res) {
  await q("UPDATE notifications SET is_read = 1 WHERE user_id = ?", [req.auth.id]); res.json({ ok: true });
}));
r.delete("/notifications", U.wrap(async function (req, res) {
  await q("DELETE FROM notifications WHERE user_id = ?", [req.auth.id]); res.json({ ok: true });
}));

/* Kirim lamaran (multipart: jobId, recommendation, schedule, useSavedCv, file cv, portfolio) */
r.post("/applications", up.parser(["cv", "portfolio"]), U.wrap(async function (req, res) {
  const jobId = U.id(req.body.jobId, "Lowongan");
  const recommendation = U.oneOf(req.body.recommendation || "Tidak", ["Ya", "Tidak"], "Pilihan rekomendasi");
  const schedule = U.str(req.body.schedule, "Jadwal", { max: 160 });
  const jobs = await q("SELECT id, title, deadline FROM jobs WHERE id = ? AND hidden = 0", [jobId]);
  if (!jobs.length) throw new U.HttpError(404, "Lowongan tidak ditemukan");
  if (new Date(jobs[0].deadline + "T23:59:59") < new Date()) throw U.bad("Pendaftaran lowongan ini sudah ditutup");
  const dup = await q("SELECT 1 FROM applications WHERE user_id = ? AND job_id = ? AND status = 'Diproses'", [req.auth.id, jobId]);
  if (dup.length) throw new U.HttpError(409, "Kamu sudah melamar lowongan ini");

  const owner = { type: "user", id: req.auth.id };
  const files = req.files || {};
  let cvId = null, pfId = null;
  if (files.cv && files.cv[0]) cvId = (await up.saveFile(files.cv[0], owner, "cv", "pdf")).id;
  else {
    const me = await q("SELECT cv_file_id FROM users WHERE id = ?", [req.auth.id]);
    cvId = me.length ? me[0].cv_file_id : null;
  }
  if (!cvId) throw U.bad("CV wajib diunggah");
  if (files.portfolio && files.portfolio[0]) pfId = (await up.saveFile(files.portfolio[0], owner, "portfolio", "pdf")).id;

  const id = await tx(async function (run) {
    const ins = await run("INSERT INTO applications (user_id, job_id, recommendation, cv_file_id, portfolio_file_id, schedule_note) VALUES (?,?,?,?,?,?)",
      [req.auth.id, jobId, recommendation, cvId, pfId, schedule]);
    await run("INSERT INTO application_history (application_id, label) VALUES (?, 'Dikirim')", [ins.insertId]);
    return ins.insertId;
  });
  res.status(201).json({ ok: true, id: id });
}));

/* Minta rekomendasi dosen */
r.post("/recommendations", U.wrap(async function (req, res) {
  const jobId = U.id(req.body.jobId, "Lowongan"), lecId = U.id(req.body.lecturerId, "Dosen");
  const note = U.str(req.body.note, "Catatan", { max: 500 });
  if (!(await q("SELECT 1 FROM jobs WHERE id = ? AND hidden = 0", [jobId])).length) throw new U.HttpError(404, "Lowongan tidak ditemukan");
  if (!(await q("SELECT 1 FROM lecturers WHERE id = ?", [lecId])).length) throw new U.HttpError(404, "Dosen tidak ditemukan");
  if ((await q("SELECT 1 FROM recommendations WHERE user_id = ? AND job_id = ?", [req.auth.id, jobId])).length) throw new U.HttpError(409, "Kamu sudah meminta rekomendasi untuk lowongan ini");
  const ins = await q("INSERT INTO recommendations (user_id, job_id, lecturer_id, note) VALUES (?,?,?,?)", [req.auth.id, jobId, lecId, note]);
  res.status(201).json({ ok: true, id: ins.insertId });
}));

module.exports = r;
