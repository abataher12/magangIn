/* =========================================================
   MagangIn Admin — admin.js (kerangka bersama: sidebar, topbar, helper)
   ========================================================= */
window.MI = window.MI || {};
(function () {
  MI.adm = {};
  var NAV = [
    ["dashboard", "Dashboard", "layout-dashboard", "index.html"],
    ["jobs", "Lowongan", "briefcase", "jobs.html"],
    ["apps", "Lamaran", "file-text", "applications.html"],
    ["users", "Pengguna", "users", "users.html"],
    ["recs", "Rekomendasi", "graduation-cap", "recommendations.html"],
    ["lects", "Dosen", "user-round-check", "lecturers.html"],
    ["settings", "Pengaturan", "settings", "settings.html"]
  ];
  var esc = MI.util.escape;
  MI.adm.esc = esc;

  MI.adm.badgeCounts = function () {
    var apps = MI.store.get("applications", []).filter(function (a) { return a.status === "Diproses"; }).length;
    var recs = MI.store.get("recommendations", []).filter(function (r) { return (r.status || "Menunggu") === "Menunggu"; }).length;
    return { apps: apps, recs: recs };
  };

  MI.adm.init = function (page, title, subtitle) {
    if (!MI.admin.require()) return false;
    var acc = MI.admin.account(), counts = MI.adm.badgeCounts();
    var links = NAV.map(function (n) {
      var c = counts[n[0]];
      return '<a class="adm-link' + (n[0] === page ? " is-active" : "") + '" href="' + n[3] + '"><i data-lucide="' + n[2] + '"></i>' + n[1] +
        (c ? '<span class="adm-count">' + c + "</span>" : "") + "</a>";
    }).join("");
    document.getElementById("admSide").innerHTML =
      '<div class="adm-brand"><img src="../assets/img/logo.png" alt=""><div>MagangIn<small>Admin Panel</small></div></div>' +
      '<nav class="adm-nav"><div class="adm-nav__label">Menu utama</div>' + links + "</nav>" +
      '<div class="adm-side__foot"><a class="adm-link" href="../pages/home.html" target="_blank" rel="noopener"><i data-lucide="external-link"></i>Lihat situs</a>' +
      '<a class="adm-link" href="#" id="admLogout"><i data-lucide="log-out"></i>Keluar</a></div>';
    document.getElementById("admTop").innerHTML =
      '<button class="adm-burger" id="admBurger" type="button" aria-label="Buka menu"><i data-lucide="menu"></i></button>' +
      "<div><h1>" + esc(title) + "</h1><p>" + esc(subtitle || "") + "</p></div>" +
      '<div class="adm-user"><i>' + esc((acc.name || "A").charAt(0)) + "</i><span>" + esc(acc.name || "Admin") + "</span></div>";
    var scrim = document.createElement("div"); scrim.className = "adm-scrim"; document.body.appendChild(scrim);
    var side = document.getElementById("admSide");
    function toggle(on) { side.classList.toggle("is-open", on); scrim.classList.toggle("is-on", on); }
    document.getElementById("admBurger").addEventListener("click", function () { toggle(true); });
    scrim.addEventListener("click", function () { toggle(false); });
    document.getElementById("admLogout").addEventListener("click", function (e) {
      e.preventDefault(); MI.admin.logout(); window.location.href = "login.html";
    });
    document.title = "MagangIn Admin — " + title;
    MI.ui.icons();
    return true;
  };

  /* Konfirmasi (pengganti confirm()) */
  MI.adm.confirm = function (title, text, okLabel, cb) {
    var el = document.getElementById("admConfirm");
    if (!el) {
      document.body.insertAdjacentHTML("beforeend",
        '<div class="modal fade" id="admConfirm" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-dialog-centered modal-sm"><div class="modal-content">' +
        '<div class="modal-header"><h5 class="modal-title" id="admCT"></h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button></div>' +
        '<div class="modal-body" id="admCX"></div><div class="modal-footer"><button type="button" class="btn-a btn-a--ghost" data-bs-dismiss="modal">Batal</button><button type="button" class="btn-a btn-a--danger" id="admCOk"></button></div></div></div></div>');
      el = document.getElementById("admConfirm");
    }
    document.getElementById("admCT").textContent = title;
    document.getElementById("admCX").textContent = text;
    var ok = document.getElementById("admCOk");
    ok.textContent = okLabel || "Hapus";
    var fresh = ok.cloneNode(true); ok.parentNode.replaceChild(fresh, ok);
    var m = bootstrap.Modal.getOrCreateInstance(el);
    fresh.addEventListener("click", function () { m.hide(); cb(); });
    m.show();
  };

  /* Pagination sederhana */
  MI.adm.pager = function (host, total, page, per, onPage) {
    var pages = Math.max(1, Math.ceil(total / per));
    if (total <= per) { host.innerHTML = total ? '<span>' + total + " data</span>" : ""; return; }
    var from = (page - 1) * per + 1, to = Math.min(total, page * per), h = "<span>" + from + "–" + to + " dari " + total + "</span><div>";
    h += '<button type="button" data-p="' + (page - 1) + '"' + (page === 1 ? " disabled" : "") + ' aria-label="Sebelumnya">‹</button>';
    for (var i = 1; i <= pages; i++) h += '<button type="button" data-p="' + i + '" class="' + (i === page ? "is-active" : "") + '">' + i + "</button>";
    h += '<button type="button" data-p="' + (page + 1) + '"' + (page === pages ? " disabled" : "") + ' aria-label="Berikutnya">›</button></div>';
    host.innerHTML = h;
    host.onclick = function (e) { var b = e.target.closest("button"); if (b && !b.disabled) onPage(Number(b.dataset.p)); };
  };

  MI.adm.countUp = function (el, target) {
    var t0 = null, dur = 900;
    function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  };

  MI.adm.fmtDate = function (ts) {
    return new Date(ts).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  };

  MI.adm.download = function (filename, text, mime) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: mime || "text/plain;charset=utf-8" }));
    a.download = filename; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  MI.adm.csv = function (filename, rows) {
    var text = "﻿" + rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\r\n");
    MI.adm.download(filename, text, "text/csv;charset=utf-8");
  };

  /* Data gabungan */
  MI.adm.apps = function () { return MI.store.get("applications", []); };
  MI.adm.userOf = function (id) { return MI.auth.users().filter(function (u) { return u.id === id; })[0] || { name: "(pengguna dihapus)", email: "-" }; };
  MI.adm.jobOf = function (id) { return MI.util.findJob(id) || { title: "(lowongan dihapus)", company: "-", avatar: "avatar-uiux.png" }; };
  MI.adm.lecturerOf = function (id) { return MI.lecturers.filter(function (l) { return l.id === id; })[0] || { name: "-" }; };
  MI.adm.statusBadge = function (s) { return '<span class="badge-a ' + ({ Diproses: "b-yellow", Diterima: "b-green", Ditolak: "b-red", Menunggu: "b-yellow", Disetujui: "b-green" }[s] || "b-grey") + '">' + esc(s) + "</span>"; };
})();
