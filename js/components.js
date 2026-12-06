/* =========================================================
   MagangIn — components.js
   Navbar, footer, toast & helper UI yang dipakai semua halaman
   ========================================================= */
window.MI = window.MI || {};

(function () {
  MI.ui = {};

  /* Render ikon Lucide (panggil ulang setelah render dinamis) */
  MI.ui.icons = function (root) {
    if (window.lucide) { window.lucide.createIcons(root ? { root: root } : undefined); }
  };

  /* ---------- Toast ---------- */
  MI.ui.toast = function (message, type) {
    var wrap = document.getElementById("miToastWrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "miToastWrap";
      wrap.className = "mi-toast-wrap";
      document.body.appendChild(wrap);
    }
    var el = document.createElement("div");
    el.className = "mi-toast mi-toast--" + (type || "info");
    el.setAttribute("role", "status");
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(function () {
      el.style.transition = "opacity .3s";
      el.style.opacity = "0";
      setTimeout(function () { el.remove(); }, 300);
    }, 3200);
  };

  /* ---------- Header ---------- */
  MI.ui.renderHeader = function (active) {
    var host = document.getElementById("mi-header");
    if (!host) return;
    var user = MI.auth.current();
    var links = [
      ["home", "Beranda", "home.html"],
      ["jobs", "Lowongan", "jobs.html"],
      ["about", "Tentang", "about.html"]
    ];
    if (user) links.push(["status", "Status", "status.html"]);

    var linkHtml = links.map(function (l) {
      return '<li><a class="mi-link' + (active === l[0] ? " active" : "") + '" href="' + l[2] + '">' + l[1] + "</a></li>";
    }).join("");

    var unread = user ? MI.notif.unread() : 0;
    var right = user
      ? '<div class="mi-bell"><button type="button" class="mi-bell__btn" id="miBell" aria-label="Notifikasi" aria-expanded="false"><i data-lucide="bell"></i>' + (unread ? '<b class="mi-bell__dot">' + (unread > 9 ? "9+" : unread) + "</b>" : "") + '</button><div class="mi-bell__panel" id="miBellPanel" hidden></div></div>' +
        '<a class="mi-user' + (active === "profile" ? " active" : "") + '" href="profile.html" aria-label="Profil saya">' + (user.photo ? '<img src="' + user.photo + '" alt="">' : '<i data-lucide="user"></i>') + "</a>"
      : '<div class="mi-nav__actions"><a class="mi-btn-nav mi-btn-nav--outline" href="login.html">Masuk</a><a class="mi-btn-nav" href="register.html">Daftar</a></div>';

    host.innerHTML =
      '<header class="mi-header"><nav class="navbar navbar-expand-lg mi-nav"><div class="mi-nav__inner">' +
      '<a class="mi-brand" href="home.html"><img src="../assets/img/logo.png" alt="Logo MagangIn"><span>MagangIn</span></a>' +
      '<button class="mi-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#miNav" aria-controls="miNav" aria-expanded="false" aria-label="Buka menu"><i data-lucide="menu"></i></button>' +
      '<div class="collapse navbar-collapse mi-nav__collapse" id="miNav">' +
      '<ul class="mi-nav__links">' + linkHtml + '<li><form class="mi-nsearch" id="miNSearch" role="search"><input type="search" id="miNQ" placeholder="Cari lowongan" aria-label="Cari lowongan" autocomplete="off"><button type="submit" aria-label="Cari"><i data-lucide="search"></i></button></form></li></ul>' + right +
      "</div></div></nav></header>";
  };

  /* ---------- Footer ---------- */
  MI.ui.renderFooter = function () {
    var host = document.getElementById("mi-footer");
    if (!host) return;
    host.innerHTML =
      '<footer class="mi-footer"><div class="mi-footer__inner">' +
      '<div class="mi-footer__grid">' +
      '<div><div class="mi-footer__brand"><img src="../assets/img/logo.png" alt="Logo MagangIn"><span>MagangIn</span></div>' +
      '<p class="mi-footer__desc">Platform magang fleksibel yang menghubungkan mahasiswa dengan perusahaan sesuai jadwal kuliah.</p></div>' +
      '<div><h4>Navigasi</h4><ul class="mi-footer__nav">' +
      '<li><a href="home.html">Beranda</a></li><li><a href="jobs.html">Daftar Lowongan</a></li><li><a href="about.html">Tentang Kami</a></li></ul></div>' +
      '<div><h4>Kontak</h4><ul class="mi-footer__contact">' +
      '<li><i data-lucide="mail"></i>hello@magangin.id</li>' +
      '<li><i data-lucide="phone"></i>+62 812 3456 7890</li>' +
      '<li><i data-lucide="map-pin"></i>Jakarta, Indonesia</li></ul></div>' +
      "</div>" +
      '<div class="mi-footer__spacer"></div>' +
      '<div class="mi-footer__bottom"><span>© 2026 MagangIn. Hak cipta dilindungi.</span><span>Dibuat dengan hati untuk mahasiswa Indonesia · <a href="../dosen/login.html" class="mi-footer__admin">Dosen</a> · <a href="../admin/login.html" class="mi-footer__admin">Admin</a></span></div>' +
      "</div></footer>";
  };

  /* ---------- Toggle tampilkan/sembunyikan password ---------- */
  MI.ui.bindPasswordToggles = function (root) {
    (root || document).querySelectorAll("[data-toggle-pass]").forEach(function (btn) {
      if (btn.dataset.bound) return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", function () {
        var input = document.getElementById(btn.getAttribute("data-toggle-pass"));
        if (!input) return;
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.innerHTML = '<i data-lucide="' + (show ? "eye-off" : "eye") + '"></i>';
        MI.ui.icons(btn);
      });
    });
  };

  /* ---------- Inisialisasi halaman ---------- */
  MI.ui.init = function () {
    var active = document.body.getAttribute("data-page");
    MI.ui.renderHeader(active);
    MI.ui.renderFooter();
    MI.ui.bindPasswordToggles();
    MI.ui.icons();
    MI.ui.bindHeader();
  };

  /* Lonceng notifikasi + pencarian global */
  MI.ui.bindHeader = function () {
    var form = document.getElementById("miNSearch");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = document.getElementById("miNQ").value.trim();
      if (!q) { document.getElementById("miNQ").focus(); return; }
      window.location.href = "jobs.html" + (q ? "?q=" + encodeURIComponent(q) : "");
    });
    var btn = document.getElementById("miBell"), panel = document.getElementById("miBellPanel");
    if (!btn) return;
    var ICO = { success: "circle-check", error: "circle-x", info: "info", rec: "graduation-cap" };
    function paint() {
      var list = MI.notif.list();
      panel.innerHTML = '<div class="mi-bell__head"><b>Notifikasi</b>' + (list.length ? '<button type="button" id="miBellClear">Hapus semua</button>' : "") + "</div>" +
        (list.length ? '<ul class="mi-bell__list">' + list.slice(0, 12).map(function (n) {
          return '<li class="' + (n.read ? "" : "is-new") + '"><a href="' + MI.util.escape(n.link || "status.html") + '"><i data-lucide="' + (ICO[n.kind] || "info") + '" class="k-' + n.kind + '"></i><span>' + MI.util.escape(n.text) + "<small>" + MI.util.timeAgo(n.ts).replace("Dikirim ", "") + "</small></span></a></li>";
        }).join("") + "</ul>" : '<p class="mi-bell__empty">Belum ada notifikasi.</p>');
      MI.ui.icons(panel);
      var c = document.getElementById("miBellClear");
      if (c) c.addEventListener("click", function () { MI.notif.clear(); var d = btn.querySelector(".mi-bell__dot"); if (d) d.remove(); paint(); });
    }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = panel.hidden;
      panel.hidden = !open; btn.setAttribute("aria-expanded", open);
      if (open) { paint(); MI.notif.markAll(); var d = btn.querySelector(".mi-bell__dot"); if (d) d.remove(); }
    });
    document.addEventListener("click", function (e) { if (!panel.hidden && !panel.contains(e.target)) { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") panel.hidden = true; });
  };

  /* Tampilkan modal Bootstrap dengan aman */
  MI.ui.modal = function (id) {
    return bootstrap.Modal.getOrCreateInstance(document.getElementById(id));
  };
})();
