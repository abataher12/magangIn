/* Isi data demo (lowongan dari data/jobs.js + akun demo dengan sandi di-hash)
   npm run db:seed            -> hanya jika masih kosong
   node db/seed.js --reset    -> kosongkan semua tabel lalu isi ulang (HANYA development) */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const bcrypt = require("bcryptjs");
const cfg = require("../src/config");
const { pool } = require("../src/db");

if (cfg.isProd && process.env.SEED_ALLOW !== "true") { console.error("Seed dinonaktifkan di production (set SEED_ALLOW=true jika benar-benar perlu)."); process.exit(1); }

/* Baca data/jobs.js apa adanya (file itu mengisi window.MI.jobs) */
function loadJobs() {
  const sb = {}; sb.window = sb; vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "..", "data", "jobs.js"), "utf8"), sb);
  return sb.MI.jobs;
}
/* "Uang saku kompetitif Rp 1.5 – 3 juta/bulan" -> [1500000, 3000000] */
function stipend(benefits) {
  for (const b of benefits) {
    const m = /Rp\s*([\d.,]+)\s*[–-]\s*([\d.,]+)\s*juta/i.exec(b);
    if (m) { const f = function (x) { return Math.round(parseFloat(x.replace(",", ".")) * 1e6); }; return [f(m[1]), f(m[2])]; }
  }
  return [null, null];
}

(async function () {
  const conn = await pool.getConnection();
  const q = async function (s, p) { const r = await conn.query(s, p || []); return r[0]; };
  try {
    if (process.argv.includes("--reset")) {
      await q("SET FOREIGN_KEY_CHECKS = 0");
      for (const t of ["password_resets", "notifications", "saved_jobs", "recommendations", "application_history", "applications", "job_items", "job_majors", "jobs", "companies", "user_schedules", "users", "lecturers", "admins", "files"]) await q("TRUNCATE TABLE " + t);
      await q("SET FOREIGN_KEY_CHECKS = 1");
    } else if ((await q("SELECT COUNT(*) AS n FROM admins"))[0].n > 0) {
      console.log("Data sudah ada. Pakai --reset untuk mengisi ulang."); return;
    }
    const H = function (p) { return bcrypt.hash(p, 12); };

    await q("INSERT INTO admins (name, email, password_hash) VALUES (?,?,?)", ["Admin MagangIn", "admin@magangin.id", await H("admin123")]);
    const lecs = [["Dr. Rina Wijayanti, S.Kom., M.T.", "rina@kampus.ac.id"], ["Dr. Budi Santoso, M.Kom.", "budi@kampus.ac.id"], ["Ir. Dewi Lestari, M.Sc.", "dewi@kampus.ac.id"], ["Dr. Anita Wijaya, S.T., M.Kom.", "anita@kampus.ac.id"], ["Prof. Hendra Kurniawan, Ph.D.", "hendra@kampus.ac.id"]];
    const lhash = await H("dosen123");
    for (const l of lecs) await q("INSERT INTO lecturers (name, email, password_hash) VALUES (?,?,?)", [l[0], l[1], lhash]);

    const jobs = loadJobs();
    for (const j of jobs) {
      await q("INSERT INTO companies (name, avatar) VALUES (?,?) ON DUPLICATE KEY UPDATE avatar = VALUES(avatar)", [j.company, j.avatar]);
      const cid = (await q("SELECT id FROM companies WHERE name = ?", [j.company]))[0].id;
      const sp = stipend(j.benefits);
      const ins = await q("INSERT INTO jobs (id, company_id, title, flex, mode, location, deadline, about, stipend_min, stipend_max) VALUES (?,?,?,?,?,?,?,?,?,?)",
        [j.id, cid, j.title, j.flex, j.mode, j.location, j.deadline, j.about, sp[0], sp[1]]);
      for (const m of j.majors) await q("INSERT IGNORE INTO job_majors (job_id, major) VALUES (?,?)", [j.id, m]);
      const groups = [["responsibility", j.responsibilities], ["requirement", j.requirements], ["benefit", j.benefits]];
      for (const g of groups) for (let i = 0; i < g[1].length; i++) await q("INSERT INTO job_items (job_id, kind, position, text) VALUES (?,?,?,?)", [j.id, g[0], i, g[1][i]]);
    }

    const u = await q("INSERT INTO users (name, email, password_hash, phone, semester, university, major) VALUES (?,?,?,?,?,?,?)",
      ["Ahmad Nasrul Jamil", "ahmad@gmail.com", await H("12345678"), "+6281234567890", "4", "Universitas Pamulang", "Teknik Informatika"]);
    const demo = [[3, "Diproses", "Ditinjau", 7], [2, "Diterima", "Diterima", 5], [1, "Ditolak", "Ditolak", 2]];
    for (const d of demo) {
      const a = await q("INSERT INTO applications (user_id, job_id, status, stage, schedule_note, created_at) VALUES (?,?,?,?,?, DATE_SUB(NOW(), INTERVAL ? DAY))",
        [u.insertId, d[0], d[1], d[2], "Sudah disinkronkan", d[3]]);
      await q("INSERT INTO application_history (application_id, label, ts) VALUES (?, 'Dikirim', DATE_SUB(NOW(), INTERVAL ? DAY))", [a.insertId, d[3]]);
      if (d[2] !== "Dikirim") await q("INSERT INTO application_history (application_id, label, ts) VALUES (?,?, DATE_SUB(NOW(), INTERVAL ? DAY))", [a.insertId, d[2], Math.max(0, d[3] - 1)]);
    }
    console.log("Seed selesai: 1 admin, 5 dosen, " + jobs.length + " lowongan, 1 mahasiswa demo.");
  } finally { conn.release(); await pool.end(); }
})().catch(function (e) { console.error(e); process.exit(1); });
