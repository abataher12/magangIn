/* Admin: permintaan rekomendasi dosen */
(function () {
  if (!MI.adm.init("recs", "Rekomendasi Dosen", "Permintaan surat rekomendasi dari mahasiswa")) return;
  var esc = MI.adm.esc, $ = function (id) { return document.getElementById(id); };
  var PER = 8, page = 1, filter = "Semua", ST = ["Semua", "Menunggu", "Disetujui", "Ditolak"];
  function all() { return MI.store.get("recommendations", []).sort(function (a, b) { return b.createdAt - a.createdAt; }); }
  function st(r) { return r.status || "Menunggu"; }
  function render() {
    var a0 = all();
    $("tabs").innerHTML = ST.map(function (s) {
      var n = s === "Semua" ? a0.length : a0.filter(function (r) { return st(r) === s; }).length;
      return '<button type="button" class="pill-a' + (s === filter ? " is-active" : "") + '" data-s="' + s + '">' + s + "<b>" + n + "</b></button>";
    }).join("");
    var l = a0.filter(function (r) { return filter === "Semua" || st(r) === filter; }), pages = Math.max(1, Math.ceil(l.length / PER));
    if (page > pages) page = pages;
    $("rows").innerHTML = l.length ? l.slice((page - 1) * PER, page * PER).map(function (r) {
      var u = MI.adm.userOf(r.userId), j = MI.adm.jobOf(r.jobId);
      return '<tr><td><b>' + esc(u.name) + "</b><br><small style='color:var(--muted)'>" + esc(u.email) + "</small></td><td><b>" + esc(j.title) + "</b><br><small style='color:var(--muted)'>" + esc(j.company) + "</small></td>" +
        "<td>" + esc(MI.adm.lecturerOf(r.lecturerId).name) + "</td><td style='max-width:220px'>" + esc(r.note || "-") + "</td><td>" + MI.adm.fmtDate(r.createdAt) + "</td>" +
        '<td><select class="status-sel s-' + st(r) + '" data-st="' + r.id + '" aria-label="Ubah status"><option' + (st(r) === "Menunggu" ? " selected" : "") + '>Menunggu</option><option' + (st(r) === "Disetujui" ? " selected" : "") + '>Disetujui</option><option' + (st(r) === "Ditolak" ? " selected" : "") + ">Ditolak</option></select></td>" +
        '<td><div class="acts"><button class="ico-btn ico-btn--del" data-del="' + r.id + '" title="Hapus" aria-label="Hapus"><i data-lucide="trash-2"></i></button></div></td></tr>';
    }).join("") : '<tr><td colspan="7" class="empty-a">Belum ada permintaan rekomendasi.</td></tr>';
    MI.adm.pager($("pg"), l.length, page, PER, function (p) { page = p; render(); });
    MI.ui.icons();
  }
  $("tabs").addEventListener("click", function (e) { var b = e.target.closest("[data-s]"); if (b) { filter = b.dataset.s; page = 1; render(); } });
  $("rows").addEventListener("change", function (e) {
    var s = e.target.closest("[data-st]"); if (!s) return;
    var arr = MI.store.get("recommendations", []);
    arr.forEach(function (r) { if (r.id === s.dataset.st) r.status = s.value; });
    MI.store.set("recommendations", arr);
    var rr = arr.filter(function (r) { return r.id === s.dataset.st; })[0];
    if (rr && s.value !== "Menunggu") MI.notif.push(rr.userId, "Permintaan rekomendasi untuk " + MI.adm.jobOf(rr.jobId).title + " kini: " + s.value + ".", "status.html", s.value === "Disetujui" ? "success" : "error");
    MI.ui.toast("Status rekomendasi: " + s.value, "success"); render();
  });
  $("rows").addEventListener("click", function (e) {
    var b = e.target.closest("[data-del]"); if (!b) return;
    MI.adm.confirm("Hapus permintaan?", "Permintaan rekomendasi ini akan dihapus.", "Hapus", function () {
      MI.store.set("recommendations", MI.store.get("recommendations", []).filter(function (r) { return r.id !== b.dataset.del; }));
      MI.ui.toast("Permintaan dihapus", "success"); render();
    });
  });
  render();
})();
