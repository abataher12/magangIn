/* Admin: pengguna */
(function () {
  if (!MI.adm.init("users", "Pengguna", "Mahasiswa yang terdaftar di MagangIn")) return;
  var esc = MI.adm.esc, $ = function (id) { return document.getElementById(id); };
  var PER = 8, page = 1;
  function list() {
    var q = $("q").value.trim().toLowerCase();
    return MI.auth.users().filter(function (u) { return !q || (u.name + " " + u.email).toLowerCase().indexOf(q) >= 0; });
  }
  function nApps(u) { return MI.adm.apps().filter(function (a) { return a.userId === u.id; }).length; }
  function render() {
    var l = list(), pages = Math.max(1, Math.ceil(l.length / PER));
    if (page > pages) page = pages;
    $("rows").innerHTML = l.length ? l.slice((page - 1) * PER, page * PER).map(function (u) {
      return '<tr><td><div class="cell-user"><img src="../assets/img/avatar-user.png" alt=""><div><b>' + esc(u.name) + "</b><small>" + esc(u.email) + "</small></div></div></td>" +
        "<td>" + esc(u.university || "-") + "</td><td>" + esc(u.major || "-") + "</td><td>" + esc(u.semester || "-") + '</td><td><span class="badge-a b-blue">' + nApps(u) + " lamaran</span></td>" +
        '<td><div class="acts"><button class="ico-btn" data-view="' + u.id + '" title="Detail" aria-label="Detail"><i data-lucide="eye"></i></button><button class="ico-btn ico-btn--del" data-del="' + u.id + '" title="Hapus" aria-label="Hapus"><i data-lucide="trash-2"></i></button></div></td></tr>';
    }).join("") : '<tr><td colspan="6" class="empty-a">Belum ada pengguna.</td></tr>';
    MI.adm.pager($("pg"), l.length, page, PER, function (p) { page = p; render(); });
    MI.ui.icons();
  }
  $("q").addEventListener("input", function () { page = 1; render(); });
  $("rows").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var u = MI.auth.users().filter(function (x) { return x.id === (b.dataset.view || b.dataset.del); })[0]; if (!u) return;
    if (b.dataset.view) {
      var rows = [["Nama", u.name], ["Email", u.email], ["Telepon", u.phone || "-"], ["Kampus", u.university || "-"], ["Jurusan", u.major || "-"], ["Semester", u.semester || "-"], ["Verifikasi 2 langkah", u.twofa ? "Aktif" : "Tidak aktif"], ["Metode masuk", u.password ? "Email & kata sandi" : "Google"]];
      $("userKv").innerHTML = rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
      var as = MI.adm.apps().filter(function (a) { return a.userId === u.id; });
      $("userApps").innerHTML = as.length ? '<ul class="mini-list">' + as.map(function (a) {
        var j = MI.adm.jobOf(a.jobId);
        return '<li><img src="../assets/img/' + esc(j.avatar) + '" alt=""><div><b>' + esc(j.title) + "</b><small>" + esc(j.company) + " · " + MI.adm.fmtDate(a.createdAt) + '</small></div><span class="ml-auto">' + MI.adm.statusBadge(a.status) + "</span></li>";
      }).join("") + "</ul>" : '<p class="empty-a">Belum pernah melamar.</p>';
      bootstrap.Modal.getOrCreateInstance($("userModal")).show();
    } else {
      MI.adm.confirm("Hapus pengguna?", u.name + " beserta " + nApps(u) + " lamaran dan permintaan rekomendasinya akan dihapus permanen.", "Hapus", function () {
        MI.store.set("users", MI.auth.users().filter(function (x) { return x.id !== u.id; }));
        MI.store.set("applications", MI.adm.apps().filter(function (a) { return a.userId !== u.id; }));
        MI.store.set("recommendations", MI.store.get("recommendations", []).filter(function (r) { return r.userId !== u.id; }));
        if (MI.store.get("session", null) === u.id) MI.store.remove("session");
        MI.ui.toast("Pengguna dihapus", "success"); render();
      });
    }
  });
  $("btnCsv").addEventListener("click", function () {
    var rows = [["Nama", "Email", "Telepon", "Kampus", "Jurusan", "Semester", "Jumlah lamaran"]];
    list().forEach(function (u) { rows.push([u.name, u.email, u.phone, u.university, u.major, u.semester, nApps(u)]); });
    MI.adm.csv("pengguna-magangin.csv", rows);
  });
  render();
})();
