const express = require("express");
const { q } = require("../db");
const A = require("../middleware/auth");
const S = require("../serialize");
const U = require("../util");

const r = express.Router();

/* Satu panggilan berisi semua data yang boleh dilihat peran ini -> frontend mengisi cache, pembacaan tetap sinkron.
   GET /api/bootstrap?role=user|admin|lecturer (tanpa login = data publik saja) */
r.get("/bootstrap", U.wrap(async function (req, res) {
  const out = { jobs: [], lecturers: [], me: null };
  const lecs = await q("SELECT id, name FROM lecturers ORDER BY id");

  const role = req.query.role;
  const auth = A.ROLES.indexOf(role) >= 0 ? A.read(req, role) : null;

  if (auth && auth.role === "admin") {
    const a = await q("SELECT id, name, email FROM admins WHERE id = ?", [auth.id]);
    if (a.length) {
      out.me = { role: "admin", id: a[0].id, name: a[0].name, email: a[0].email };
      out.jobs = await S.loadJobs(true);
      out.lecturers = await q("SELECT id, name, email FROM lecturers ORDER BY id");
      out.users = await S.loadUsers();
      out.applications = await S.loadApps();
      out.recommendations = await S.loadRecs();
      return res.json(out);
    }
  }
  if (auth && auth.role === "lecturer") {
    const l = await q("SELECT id, name, email FROM lecturers WHERE id = ?", [auth.id]);
    if (l.length) {
      out.me = { role: "lecturer", id: l[0].id, name: l[0].name, email: l[0].email };
      out.jobs = await S.loadJobs(false);
      out.lecturers = lecs;
      out.recommendations = await S.loadRecs("r.lecturer_id = ?", [auth.id]);
      // data mahasiswa minimal untuk menampilkan nama pemohon
      out.users = (await S.loadUsers("u.id IN (SELECT user_id FROM recommendations WHERE lecturer_id = ?)", [auth.id]))
        .map(function (u) { return { id: u.id, name: u.name, email: u.email, university: u.university, major: u.major }; });
      return res.json(out);
    }
  }
  if (auth && auth.role === "user") {
    const me = await S.loadUsers("u.id = ?", [auth.id]);
    if (me.length) {
      out.me = Object.assign({ role: "user" }, me[0]);
      out.jobs = await S.loadJobs(false);
      out.lecturers = lecs;
      out.applications = await S.loadApps("a.user_id = ?", [auth.id]);
      out.recommendations = await S.loadRecs("r.user_id = ?", [auth.id]);
      out.saved = (await q("SELECT job_id FROM saved_jobs WHERE user_id = ?", [auth.id])).map(function (x) { return x.job_id; });
      out.notifications = await S.loadNotifs(auth.id);
      return res.json(out);
    }
  }
  out.jobs = await S.loadJobs(false);
  out.lecturers = lecs;
  res.json(out);
}));

module.exports = r;
