/* Dosen: tinjau & tanggapi permintaan rekomendasi */
(function () {
  if (!MI.lect.require()) return;
  var me = MI.lect.current(), esc = MI.util.escape, $ = function (id) { return document.getElementById(id); };
  var NAV = '<div class="adm-brand"><img src="../assets/img/logo.png" alt=""><div>MagangIn<small>Portal Dosen</small></div></div>' +
    '<nav class="adm-nav"><div class="adm-nav__label">Menu</div><a class="adm-link is-active" href="index.html"><i data-lucide="inbox"></i>Permintaan</a></nav>' +
    '<div class="adm-side__foot"><a class="adm-link" href="../pages/home.html" target="_blank" rel="noopener"><i data-lucide="external-link"></i>Lihat situs</a><a class="adm-link" href="#" id="lOut"><i data-lucide="log-out"></i>Keluar</a></div>';
  $("admSide").innerHTML = NAV;
  $("admTop").innerHTML = '<button class="adm-burger" id="admBurger" type="button" aria-label="Buka menu"><i data-lucide="menu"></i></button><div><h1>Permintaan Rekomendasi</h1><p>Mahasiswa yang meminta surat rekomendasi darimu</p></div>' +
    '<div class="adm-user"><i>' + esc(me.name.replace(/^(Dr\.|Prof\.|Ir\.)\s*/, "").charAt(0)) + "</i><span>" + esc(me.name) + "</span></div>";
  var scrim = document.createElement("div"); scrim.className = "adm-scrim"; document.body.appendChild(scrim);
  function tog(on) { $("admSide").classList.toggle("is-open", on); scrim.classList.toggle("is-on", on); }
  $("admBurger").addEventListener("click", function () { tog(true); }); scrim.addEventListener("click", function () { tog(false); });
  $("lOut").addEventListener("click", function (e) { e.preventDefault(); MI.lect.logout(); window.location.href = "login.html"; });

  var PER = 8, page = 1, filter = "Semua", ST = ["Semua", "Menunggu", "Disetujui", "Ditolak"], cur = null;
  function st(r) { return r.status || "Menunggu"; }
  function mine() { return MI.store.get("recommendations", []).filter(function (r) { return r.lecturerId === me.id; }).sort(function (a, b) { return b.createdAt - a.createdAt; }); }

  function render() {
    var a0 = mine(), cnt = function (s) { return a0.filter(function (r) { return st(r) === s; }).length; };
    $("stats").innerHTML = [["Menunggu", "t-yellow", "clock"], ["Disetujui", "t-green", "check-check"], ["Ditolak", "t-pink", "x-circle"]].map(function (c) {
      return '<div class="stat-a"><div class="stat-a__ico ' + c[1] + '"><i data-lucide="' + c[2] + '"></i></div><div><strong>' + cnt(c[0]) + "</strong><span>" + c[0] + "</span></div></div>";
    }).join("");
    $("tabs").innerHTML = ST.map(function (s) { return '<button type="button" class="pill-a' + (s === filter ? " is-active" : "") + '" data-s="' + s + '">' + s + "<b>" + (s === "Semua" ? a0.length : cnt(s)) + "</b></button>"; }).join("");
    var l = a0.filter(function (r) { return filter === "Semua" || st(r) === filter; }), pages = Math.max(1, Math.ceil(l.length / PER));
    if (page > pages) page = pages;
    $("rows").innerHTML = l.length ? l.slice((page - 1) * PER, page * PER).map(function (r) {
      var u = MI.adm.userOf(r.userId), j = MI.adm.jobOf(r.jobId);
      return "<tr><td><b>" + esc(u.name) + "</b><br><small style='color:var(--muted)'>" + esc(u.major || u.email) + "</small></td><td><b>" + esc(j.title) + "</b><br><small style='color:var(--muted)'>" + esc(j.company) + "</small></td>" +
        "<td style='max-width:240px'>" + esc(r.note || "-") + "</td><td>" + MI.adm.fmtDate(r.createdAt) + "</td><td>" + MI.adm.statusBadge(st(r)) + (r.letter && r.letter.name ? '<br><small style="color:var(--muted)">📎 ' + esc(r.letter.name) + "</small>" : "") + "</td>" +
        '<td><div class="acts"><button class="btn-a btn-a--sm" data-r="' + r.id + '">' + (st(r) === "Menunggu" ? "Tanggapi" : "Ubah") + "</button></div></td></tr>";
    }).join("") : '<tr><td colspan="6" class="empty-a">Belum ada permintaan di kategori ini.</td></tr>';
    MI.adm.pager($("pg"), l.length, page, PER, function (p) { page = p; render(); });
    MI.ui.icons();
  }
  $("tabs").addEventListener("click", function (e) { var b = e.target.closest("[data-s]"); if (b) { filter = b.dataset.s; page = 1; render(); } });
  $("rows").addEventListener("click", function (e) {
    var b = e.target.closest("[data-r]"); if (!b) return;
    cur = MI.store.get("recommendations", []).filter(function (r) { return r.id === b.dataset.r; })[0];
    var u = MI.adm.userOf(cur.userId), j = MI.adm.jobOf(cur.jobId);
    $("respKv").innerHTML = [["Mahasiswa", u.name], ["Kampus / jurusan", (u.university || "-") + " / " + (u.major || "-")], ["Semester", u.semester || "-"], ["Lowongan", j.title + " — " + j.company], ["Catatan", cur.note || "-"]].map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
    document.querySelector('input[name="dec"][value="' + (st(cur) === "Ditolak" ? "Ditolak" : "Disetujui") + '"]').checked = true;
    $("rNote").value = cur.reply || ""; $("rFile").value = ""; $("rErr").textContent = ""; toggleLetter();
    bootstrap.Modal.getOrCreateInstance($("respModal")).show();
  });
  function toggleLetter() { $("letterGrp").style.display = document.querySelector('input[name="dec"]:checked').value === "Disetujui" ? "" : "none"; }
  document.querySelectorAll('input[name="dec"]').forEach(function (r) { r.addEventListener("change", toggleLetter); });

  $("respForm").addEventListener("submit", function (e) {
    e.preventDefault(); $("rErr").textContent = "";
    var dec = document.querySelector('input[name="dec"]:checked').value, f = $("rFile").files[0];
    function done(letter) {
      var arr = MI.store.get("recommendations", []);
      arr.forEach(function (r) {
        if (r.id !== cur.id) return;
        r.status = dec; r.reply = $("rNote").value.trim(); r.respondedAt = Date.now(); r.lecturerName = me.name;
        if (dec === "Ditolak") delete r.letter; else if (letter) r.letter = letter;
      });
      MI.store.set("recommendations", arr);
      var j = MI.adm.jobOf(cur.jobId);
      MI.notif.push(cur.userId, me.name + (dec === "Disetujui" ? " menyetujui" : " menolak") + " permintaan rekomendasimu untuk " + j.title + "." + (dec === "Disetujui" && (letter || cur.letter) ? " Surat rekomendasi sudah tersedia." : ""), "status.html", dec === "Disetujui" ? "success" : "error");
      bootstrap.Modal.getOrCreateInstance($("respModal")).hide();
      MI.ui.toast("Tanggapan terkirim ke mahasiswa.", "success"); render();
    }
    if (dec === "Disetujui" && f) {
      if (!/\.pdf$/i.test(f.name)) { $("rErr").textContent = "File harus PDF."; return; }
      MI.files.read(f, 700000, function (d) {
        if (!d) { $("rErr").textContent = "Ukuran PDF melebihi 700KB."; return; }
        done({ name: f.name, data: d });
      });
    } else done(null);
  });
  MI.ui.icons(); render();
})();
