/* =========================================================
   MagangIn — storage.js
   Simulasi backend: localStorage (user, sesi, lamaran, rekomendasi)
   ========================================================= */
window.MI = window.MI || {};

(function () {
  var PREFIX = "magangin:";

  MI.store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem(PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    },
    remove: function (key) {
      try { localStorage.removeItem(PREFIX + key); } catch (e) { /* abaikan */ }
    }
  };

  /* ---------- Lowongan: data admin (localStorage) menimpa data bawaan ---------- */
  var savedJobs = MI.store.get("jobs", null);
  if (savedJobs) MI.jobs = savedJobs;
  MI.jobsDB = {
    all: function () { return MI.jobs; },
    save: function (list) { MI.jobs = list; MI.store.set("jobs", list); },
    nextId: function () { return MI.jobs.reduce(function (m, j) { return Math.max(m, j.id); }, 0) + 1; },
    reset: function () { MI.store.remove("jobs"); }
  };

  /* ---------- Dosen: data admin menimpa data bawaan ---------- */
  var savedLec = MI.store.get("lecturers", null);
  if (savedLec) MI.lecturers = savedLec;
  MI.lecDB = {
    save: function (list) { MI.lecturers = list; MI.store.set("lecturers", list); },
    nextId: function () { return MI.lecturers.reduce(function (m, l) { return Math.max(m, l.id); }, 0) + 1; }
  };

  /* ---------- Utilitas ---------- */
  MI.util = {
    maskEmail: function (email) {
      if (!email || email.indexOf("@") < 0) return email || "";
      var parts = email.split("@");
      return parts[0].slice(0, 5) + "*****@" + parts[1];
    },
    isEmail: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || ""); },
    formatDate: function (iso) {
      var p = (iso || "").split("-");
      return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : iso;
    },
    param: function (name) { return new URLSearchParams(window.location.search).get(name); },
    findJob: function (id) {
      id = Number(id);
      return MI.jobs.filter(function (j) { return j.id === id; })[0] || null;
    },
    img: function (name) { return "../assets/img/" + name; },
    /* Lowongan yang tampil ke publik (tidak disembunyikan admin) */
    visibleJobs: function () { return MI.jobs.filter(function (j) { return !j.hidden; }); },
    todayISO: function () {
      var d = new Date();
      return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    },
    /* Sisa hari menuju deadline: closed / soon / ok */
    deadlineInfo: function (job) {
      var end = new Date(job.deadline + "T23:59:59").getTime();
      var days = Math.ceil((end - Date.now()) / 86400000);
      if (days < 1 && end < Date.now()) return { closed: true, days: 0, tag: "Ditutup", cls: "closed" };
      if (days <= 7) return { closed: false, days: days, tag: days <= 1 ? "Berakhir hari ini" : days + " hari lagi", cls: "soon" };
      return { closed: false, days: days, tag: "", cls: "ok" };
    },
    timeAgo: function (ts) {
      var diff = Math.max(0, Date.now() - ts);
      var day = 86400000;
      if (diff < 3600000) return "Dikirim baru saja";
      if (diff < day) return "Dikirim " + Math.floor(diff / 3600000) + " jam lalu";
      if (diff < 7 * day) return "Dikirim " + Math.floor(diff / day) + " hari lalu";
      return "Dikirim " + Math.floor(diff / (7 * day)) + " minggu lalu";
    },
    escape: function (s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }
  };

  /* ---------- Seed data demo ---------- */
  function seed() {
    if (MI.store.get("seeded_v1", false)) return;
    var day = 86400000;
    MI.store.set("users", [{
      id: "u1", name: "Ahmad Nasrul Jamil", email: "ahmad@gmail.com", password: "12345678",
      phone: "+6281234567890", semester: "4", university: "Universitas Pamulang",
      major: "Teknik Informatika", twofa: false
    }]);
    MI.store.set("applications", [
      { id: "a1", userId: "u1", jobId: 3, status: "Diproses", createdAt: Date.now() - 7 * day, recommendation: "Tidak", cv: "CV Ahmad Nasrul Jamil.pdf", portfolio: "Portofolio Ahmad Nasrul Jamil.pdf", schedule: "Sudah disinkronkan" },
      { id: "a2", userId: "u1", jobId: 2, status: "Diterima", createdAt: Date.now() - 5 * day, recommendation: "Tidak", cv: "CV Ahmad Nasrul Jamil.pdf", portfolio: "Portofolio Ahmad Nasrul Jamil.pdf", schedule: "Sudah disinkronkan" },
      { id: "a3", userId: "u1", jobId: 1, status: "Ditolak", createdAt: Date.now() - 2 * day, recommendation: "Tidak", cv: "CV Ahmad Nasrul Jamil.pdf", portfolio: "Portofolio Ahmad Nasrul Jamil.pdf", schedule: "Sudah disinkronkan" }
    ]);
    MI.store.set("recommendations", []);
    MI.store.set("seeded_v1", true);
  }
  seed();

  /* ---------- Auth ---------- */
  MI.auth = {
    users: function () { return MI.store.get("users", []); },
    current: function () {
      var id = MI.store.get("session", null);
      if (!id) return null;
      return this.users().filter(function (u) { return u.id === id; })[0] || null;
    },
    isLoggedIn: function () { return !!this.current(); },
    login: function (email, password) {
      email = (email || "").trim().toLowerCase();
      var user = this.users().filter(function (u) {
        return u.email.toLowerCase() === email && u.password === password;
      })[0];
      if (!user) return null;
      MI.store.set("session", user.id);
      return user;
    },
    register: function (name, email, password) {
      var users = this.users();
      email = email.trim().toLowerCase();
      if (users.some(function (u) { return u.email.toLowerCase() === email; })) {
        return { error: "Email sudah terdaftar" };
      }
      var user = {
        id: "u" + Date.now(), name: name.trim(), email: email, password: password,
        phone: "", semester: "", university: "", major: "", twofa: false
      };
      users.push(user);
      MI.store.set("users", users);
      MI.store.set("session", user.id);
      return { user: user };
    },
    loginWithAccount: function (account) {
      var users = this.users();
      var user = users.filter(function (u) { return u.email.toLowerCase() === account.email.toLowerCase(); })[0];
      if (!user) {
        user = {
          id: "u" + Date.now(), name: account.name, email: account.email, password: "",
          phone: "", semester: "", university: "", major: "", twofa: false
        };
        users.push(user);
        MI.store.set("users", users);
      }
      MI.store.set("session", user.id);
      return user;
    },
    update: function (patch) {
      var cur = this.current();
      if (!cur) return null;
      var users = this.users().map(function (u) { return u.id === cur.id ? Object.assign({}, u, patch) : u; });
      MI.store.set("users", users);
      return this.current();
    },
    logout: function () { MI.store.remove("session"); },
    /* Halaman yang butuh login: arahkan ke login bila belum */
    require: function () {
      if (!this.isLoggedIn()) {
        var next = window.location.pathname.split("/").pop() + window.location.search;
        window.location.replace("login.html?next=" + encodeURIComponent(next));
        return false;
      }
      return true;
    }
  };

  /* ---------- Lamaran & rekomendasi ---------- */
  MI.apps = {
    mine: function () {
      var u = MI.auth.current();
      if (!u) return [];
      return MI.store.get("applications", []).filter(function (a) { return a.userId === u.id; })
        .sort(function (a, b) { return a.createdAt - b.createdAt; });
    },
    add: function (app) {
      var all = MI.store.get("applications", []);
      all.push(app);
      MI.store.set("applications", all);
    },
    hasApplied: function (jobId) {
      return this.mine().some(function (a) { return a.jobId === Number(jobId) && a.status === "Diproses"; });
    }
  };

  MI.recs = {
    add: function (req) {
      var all = MI.store.get("recommendations", []);
      all.push(req);
      MI.store.set("recommendations", all);
    },
    has: function (jobId) {
      var u = MI.auth.current();
      if (!u) return false;
      return MI.store.get("recommendations", []).some(function (r) { return r.userId === u.id && r.jobId === Number(jobId); });
    }
  };

  /* ---------- Lowongan tersimpan (bookmark) ---------- */
  MI.saved = {
    key: function () { var u = MI.auth.current(); return "saved:" + (u ? u.id : "guest"); },
    all: function () { return MI.store.get(this.key(), []); },
    has: function (id) { return this.all().indexOf(Number(id)) >= 0; },
    toggle: function (id) {
      id = Number(id);
      var list = this.all(), i = list.indexOf(id), on = i < 0;
      if (on) list.push(id); else list.splice(i, 1);
      MI.store.set(this.key(), list);
      return on;
    }
  };

  /* ---------- Notifikasi perubahan status (dipicu admin) ---------- */
  MI.notify = {
    pending: function () { return MI.apps.mine().filter(function (a) { return a.notify; }); },
    flush: function () {
      var u = MI.auth.current();
      if (!u) return [];
      var all = MI.store.get("applications", []), out = [];
      all.forEach(function (a) { if (a.userId === u.id && a.notify) { out.push(a); a.notify = false; } });
      if (out.length) MI.store.set("applications", all);
      return out;
    }
  };

  /* ---------- Pusat notifikasi (lonceng) ---------- */
  MI.notif = {
    key: function (uid) { return "notifs:" + uid; },
    push: function (userId, text, link, kind) {
      var k = this.key(userId), list = MI.store.get(k, []);
      list.unshift({ id: "n" + Date.now() + Math.floor(Math.random() * 99), text: text, link: link || "", kind: kind || "info", ts: Date.now(), read: false });
      MI.store.set(k, list.slice(0, 40));
    },
    list: function () { var u = MI.auth.current(); return u ? MI.store.get(this.key(u.id), []) : []; },
    unread: function () { return this.list().filter(function (n) { return !n.read; }).length; },
    markAll: function () {
      var u = MI.auth.current(); if (!u) return;
      MI.store.set(this.key(u.id), this.list().map(function (n) { n.read = true; return n; }));
    },
    clear: function () { var u = MI.auth.current(); if (u) MI.store.set(this.key(u.id), []); }
  };

  /* ---------- Jadwal kuliah & kecocokan dengan jam lowongan ---------- */
  var DAY_LIST = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  var WEEKDAYS = DAY_LIST.slice(0, 5), WEEKEND = DAY_LIST.slice(5);
  function mins(t) { var p = t.split(":"); return Number(p[0]) * 60 + Number(p[1] || 0); }
  MI.sched = {
    DAYS: DAY_LIST,
    mine: function () { var u = MI.auth.current(); return (u && u.schedule) || []; },
    /* Jam kerja lowongan; null = fleksibel (tanpa jam tetap) */
    hours: function (job) {
      if (job.workDays && job.workDays.length) return { days: job.workDays, start: job.workStart || "08:00", end: job.workEnd || "17:00" };
      return { "Part Time": { days: WEEKDAYS, start: "13:00", end: "17:00" }, "Weekend": { days: WEEKEND, start: "08:00", end: "16:00" },
        "Full Time": { days: WEEKDAYS, start: "08:00", end: "17:00" } }[job.flex] || null;
    },
    label: function (job) {
      var h = this.hours(job);
      if (!h) return "Jam fleksibel (diatur bersama mentor)";
      var d = h.days.length === 5 && h.days[0] === "Senin" && h.days[4] === "Jumat" ? "Senin–Jumat" : h.days.length === 2 && h.days[0] === "Sabtu" ? "Sabtu–Minggu" : h.days.join(", ");
      return d + ", " + h.start + "–" + h.end;
    },
    /* state: none (belum isi jadwal) | fit | clash */
    match: function (job) {
      var sc = this.mine();
      if (!sc.length) return { state: "none", clashes: [] };
      var h = this.hours(job);
      if (!h) return { state: "fit", clashes: [] };
      var a0 = mins(h.start), a1 = mins(h.end), out = [];
      sc.forEach(function (c) {
        if (h.days.indexOf(c.day) < 0) return;
        var t = String(c.time).split("-"); if (t.length < 2) return;
        if (mins(t[0]) < a1 && mins(t[1]) > a0) out.push(c.day + " " + c.time + (c.name ? " (" + c.name + ")" : ""));
      });
      return { state: out.length ? "clash" : "fit", clashes: out };
    }
  };

  /* ---------- Timeline status lamaran ---------- */
  MI.timeline = {
    STEPS: ["Dikirim", "Ditinjau", "Wawancara", "Hasil"],
    /* Kembalikan 4 langkah: {label, state: done|current|todo|good|bad, ts} */
    build: function (a) {
      var h = a.history || [], day = 86400000;
      var at = function (l) { var f = h.filter(function (x) { return x.label === l; })[0]; return f ? f.ts : null; };
      var stage = a.stage || (a.status === "Diproses" ? "Dikirim" : a.status);
      var idx = { Dikirim: 0, Ditinjau: 1, Wawancara: 2, Diterima: 3, Ditolak: 3 }[stage];
      if (idx == null) idx = 0;
      var res = a.status === "Diterima" ? "Diterima" : a.status === "Ditolak" ? "Ditolak" : "Hasil";
      var steps = [];
      this.STEPS.forEach(function (l, i) {
        var ts = i === 0 ? a.createdAt : i === 3 ? (at("Diterima") || at("Ditolak")) : at(l);
        if (!ts && i < idx && i < 3) ts = null;
        if (!ts && i === 3 && idx === 3) ts = a.updatedAt || a.createdAt + 2 * day;
        var state = i < idx ? "done" : i === idx ? (i === 3 ? (a.status === "Diterima" ? "good" : "bad") : "current") : "todo";
        if (i === 0 && idx === 0) state = "current";
        steps.push({ label: i === 3 ? res : l, state: state, ts: ts });
      });
      return steps;
    }
  };

  /* ---------- Dosen (simulasi) ---------- */
  MI.lect = {
    current: function () { var id = MI.store.get("lect_session", null); return id ? (MI.lecturers.filter(function (l) { return l.id === id; })[0] || null) : null; },
    login: function (email, pw) {
      email = (email || "").trim().toLowerCase();
      var l = MI.lecturers.filter(function (x) { return (x.email || "").toLowerCase() === email && x.password === pw; })[0];
      if (!l) return null; MI.store.set("lect_session", l.id); return l;
    },
    logout: function () { MI.store.remove("lect_session"); },
    require: function () { if (!this.current()) { window.location.replace("login.html"); return false; } return true; }
  };

  /* ---------- Berkas (foto/CV/surat) disimpan sebagai data URL ---------- */
  MI.files = {
    read: function (file, maxBytes, cb) {
      if (file.size > maxBytes) return cb(null);
      var r = new FileReader(); r.onload = function () { cb(r.result); }; r.onerror = function () { cb(null); }; r.readAsDataURL(file);
    },
    /* Perkecil gambar jadi persegi 256px (JPEG) */
    photo: function (file, cb) {
      var r = new FileReader();
      r.onload = function () {
        var img = new Image();
        img.onload = function () {
          var s = Math.min(img.width, img.height), c = document.createElement("canvas"); c.width = c.height = 256;
          c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 256, 256);
          cb(c.toDataURL("image/jpeg", 0.85));
        };
        img.onerror = function () { cb(null); }; img.src = r.result;
      };
      r.onerror = function () { cb(null); }; r.readAsDataURL(file);
    }
  };

  /* ---------- Kelengkapan profil ---------- */
  MI.profileScore = function (u) {
    var items = [["Nama", !!u.name], ["Telepon", !!u.phone], ["Semester", !!u.semester], ["Universitas", !!u.university], ["Jurusan", !!u.major],
      ["Foto profil", !!u.photo], ["CV tersimpan", !!(u.cv && u.cv.name)], ["Jadwal kuliah", !!(u.schedule && u.schedule.length)]];
    var done = items.filter(function (i) { return i[1]; }).length;
    return { pct: Math.round(done / items.length * 100), missing: items.filter(function (i) { return !i[1]; }).map(function (i) { return i[0]; }) };
  };

  /* ---------- Admin (simulasi, tanpa backend) ---------- */
  var ADMIN_DEFAULT = { email: "admin@magangin.id", password: "admin123", name: "Admin MagangIn" };
  MI.admin = {
    account: function () { return MI.store.get("admin", ADMIN_DEFAULT); },
    login: function (email, password) {
      var a = this.account();
      if ((email || "").trim().toLowerCase() === a.email.toLowerCase() && password === a.password) {
        MI.store.set("admin_session", true);
        return a;
      }
      return null;
    },
    isLoggedIn: function () { return MI.store.get("admin_session", false) === true; },
    logout: function () { MI.store.remove("admin_session"); },
    require: function () {
      if (!this.isLoggedIn()) { window.location.replace("login.html"); return false; }
      return true;
    },
    update: function (patch) { MI.store.set("admin", Object.assign({}, this.account(), patch)); }
  };
})();
