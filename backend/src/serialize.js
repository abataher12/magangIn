/* Mengubah baris database menjadi bentuk objek yang sama dengan yang dipakai frontend lama (MI.*) */
const { q } = require("./db");

const ms = function (v) { return v == null ? null : Number(v); };
const ts = function (col) { return "UNIX_TIMESTAMP(" + col + ")*1000"; };

async function loadJobs(includeHidden) {
  const jobs = await q(
    "SELECT j.id, j.title, c.name AS company, c.avatar, j.flex, j.mode, j.location, j.deadline, j.about, j.hidden, " +
    "j.work_days, j.work_start, j.work_end, j.stipend_min, j.stipend_max " +
    "FROM jobs j JOIN companies c ON c.id = j.company_id " + (includeHidden ? "" : "WHERE j.hidden = 0 ") + "ORDER BY j.id");
  if (!jobs.length) return [];
  const ids = jobs.map(function (j) { return j.id; });
  const majors = await q("SELECT job_id, major FROM job_majors WHERE job_id IN (?)", [ids]);
  const items = await q("SELECT job_id, kind, text FROM job_items WHERE job_id IN (?) ORDER BY position, id", [ids]);
  const by = {};
  jobs.forEach(function (j) { by[j.id] = { majors: [], responsibilities: [], requirements: [], benefits: [] }; });
  majors.forEach(function (m) { by[m.job_id].majors.push(m.major); });
  items.forEach(function (i) { by[i.job_id][i.kind === "responsibility" ? "responsibilities" : i.kind === "requirement" ? "requirements" : "benefits"].push(i.text); });
  return jobs.map(function (j) {
    const o = {
      id: j.id, title: j.title, company: j.company, avatar: j.avatar, flex: j.flex, mode: j.mode, location: j.location,
      deadline: j.deadline, about: j.about, majors: by[j.id].majors, responsibilities: by[j.id].responsibilities,
      requirements: by[j.id].requirements, benefits: by[j.id].benefits,
      stipendMin: j.stipend_min, stipendMax: j.stipend_max
    };
    if (j.hidden) o.hidden = true;
    if (j.work_days) { o.workDays = j.work_days.split(","); o.workStart = j.work_start; o.workEnd = j.work_end; }
    return o;
  });
}

async function loadApps(where, params) {
  const rows = await q(
    "SELECT a.id, a.user_id AS userId, a.job_id AS jobId, a.status, a.stage, a.recommendation, a.schedule_note AS schedule, " +
    "a.cv_file_id AS cvFileId, a.portfolio_file_id AS pfFileId, cv.original_name AS cv, pf.original_name AS portfolio, " +
    ts("a.created_at") + " AS createdAt, " + ts("a.updated_at") + " AS updatedAt " +
    "FROM applications a LEFT JOIN files cv ON cv.id = a.cv_file_id LEFT JOIN files pf ON pf.id = a.portfolio_file_id " +
    (where ? "WHERE " + where + " " : "") + "ORDER BY a.created_at, a.id", params || []);
  if (!rows.length) return [];
  const hist = await q("SELECT application_id, label, " + ts("ts") + " AS ts FROM application_history WHERE application_id IN (?) ORDER BY ts, id",
    [rows.map(function (r) { return r.id; })]);
  const h = {};
  hist.forEach(function (x) { (h[x.application_id] = h[x.application_id] || []).push({ label: x.label, ts: ms(x.ts) }); });
  return rows.map(function (r) {
    return { id: r.id, userId: r.userId, jobId: r.jobId, status: r.status, stage: r.stage, recommendation: r.recommendation,
      cv: r.cv || "-", portfolio: r.portfolio || "-", cvFileId: r.cvFileId, pfFileId: r.pfFileId, schedule: r.schedule,
      createdAt: ms(r.createdAt), updatedAt: ms(r.updatedAt), history: h[r.id] || [] };
  });
}

async function loadRecs(where, params) {
  const rows = await q(
    "SELECT r.id, r.user_id AS userId, r.job_id AS jobId, r.lecturer_id AS lecturerId, r.note, r.status, r.reply, " +
    "r.letter_file_id AS letterFileId, f.original_name AS letterName, l.name AS lecturerName, " +
    ts("r.created_at") + " AS createdAt, " + ts("r.responded_at") + " AS respondedAt " +
    "FROM recommendations r LEFT JOIN files f ON f.id = r.letter_file_id LEFT JOIN lecturers l ON l.id = r.lecturer_id " +
    (where ? "WHERE " + where + " " : "") + "ORDER BY r.created_at, r.id", params || []);
  return rows.map(function (r) {
    const o = { id: r.id, userId: r.userId, jobId: r.jobId, lecturerId: r.lecturerId, note: r.note, status: r.status,
      reply: r.reply, createdAt: ms(r.createdAt), respondedAt: ms(r.respondedAt), lecturerName: r.lecturerName || "" };
    if (r.letterFileId) o.letter = { fileId: r.letterFileId, name: r.letterName };
    return o;
  });
}

/* Profil pengguna (tanpa hash sandi) */
async function loadUsers(where, params) {
  const rows = await q(
    "SELECT u.id, u.name, u.email, u.phone, u.semester, u.university, u.major, u.twofa, u.photo_file_id AS photoFileId, " +
    "u.cv_file_id AS cvFileId, cv.original_name AS cvName, " + ts("u.created_at") + " AS createdAt " +
    "FROM users u LEFT JOIN files cv ON cv.id = u.cv_file_id " + (where ? "WHERE " + where + " " : "") + "ORDER BY u.id", params || []);
  if (!rows.length) return [];
  const sch = await q("SELECT user_id, day, time_range, name FROM user_schedules WHERE user_id IN (?) ORDER BY id", [rows.map(function (r) { return r.id; })]);
  const s = {};
  sch.forEach(function (x) { (s[x.user_id] = s[x.user_id] || []).push({ day: x.day, time: x.time_range, name: x.name }); });
  return rows.map(function (r) {
    const o = { id: r.id, name: r.name, email: r.email, phone: r.phone, semester: r.semester, university: r.university,
      major: r.major, twofa: !!r.twofa, schedule: s[r.id] || [], createdAt: ms(r.createdAt) };
    if (r.photoFileId) o.photo = "/api/files/" + r.photoFileId;
    if (r.cvFileId) o.cv = { fileId: r.cvFileId, name: r.cvName };
    return o;
  });
}

async function loadNotifs(userId) {
  const rows = await q("SELECT id, text, link, kind, is_read AS isRead, " + ts("created_at") + " AS ts FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 40", [userId]);
  return rows.map(function (n) { return { id: n.id, text: n.text, link: n.link, kind: n.kind, read: !!n.isRead, ts: ms(n.ts) }; });
}

async function notify(run, userId, text, link, kind) {
  await run("INSERT INTO notifications (user_id, text, link, kind) VALUES (?,?,?,?)", [userId, String(text).slice(0, 400), link || "", kind || "info"]);
}

module.exports = { loadJobs, loadApps, loadRecs, loadUsers, loadNotifs, notify };
