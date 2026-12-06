/* Admin: kelola dosen */
(function () {
  if (!MI.adm.init("lects", "Kelola Dosen", "Akun dosen pembimbing yang bisa memberi rekomendasi")) return;
  var esc = MI.adm.esc, $ = function (id) { return document.getElementById(id); }, editing = null;
  function recs(l) { return MI.store.get("recommendations", []).filter(function (r) { return r.lecturerId === l.id; }); }
  function render() {
    var q = $("q").value.trim().toLowerCase();
    var list = MI.lecturers.filter(function (l) { return !q || (l.name + " " + (l.email || "")).toLowerCase().indexOf(q) >= 0; });
    $("rows").innerHTML = list.length ? list.map(function (l) {
      var r = recs(l), w = r.filter(function (x) { return (x.status || "Menunggu") === "Menunggu"; }).length;
      return '<tr><td><div class="cell-user"><img src="../assets/img/avatar-user.png" alt=""><div><b>' + esc(l.name) + "</b></div></div></td><td>" + esc(l.email || "-") + "</td><td>" + r.length + '</td><td><span class="badge-a ' + (w ? "b-yellow" : "b-grey") + '">' + w + " menunggu</span></td>" +
        '<td><div class="acts"><button class="ico-btn" data-edit="' + l.id + '" aria-label="Ubah" title="Ubah"><i data-lucide="pencil"></i></button><button class="ico-btn ico-btn--del" data-del="' + l.id + '" aria-label="Hapus" title="Hapus"><i data-lucide="trash-2"></i></button></div></td></tr>';
    }).join("") : '<tr><td colspan="5" class="empty-a">Tidak ada dosen.</td></tr>';
    MI.ui.icons();
  }
  $("q").addEventListener("input", render);
  function open(l) { editing = l ? l.id : null; $("lecT").textContent = l ? "Ubah Dosen" : "Tambah Dosen"; $("lName").value = l ? l.name : ""; $("lEmail").value = l ? l.email || "" : ""; $("lPass").value = l ? l.password || "" : ""; $("lErr").textContent = ""; bootstrap.Modal.getOrCreateInstance($("lecModal")).show(); }
  $("btnNew").addEventListener("click", function () { open(null); });
  $("rows").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var id = Number(b.dataset.edit || b.dataset.del), l = MI.lecturers.filter(function (x) { return x.id === id; })[0];
    if (b.dataset.edit) open(l);
    else MI.adm.confirm("Hapus dosen?", l.name + " akan dihapus. Permintaan rekomendasi yang sudah ada tetap tersimpan.", "Hapus", function () {
      MI.lecDB.save(MI.lecturers.filter(function (x) { return x.id !== id; })); MI.ui.toast("Dosen dihapus", "success"); render();
    });
  });
  $("lecForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var n = $("lName").value.trim(), em = $("lEmail").value.trim().toLowerCase(), pw = $("lPass").value;
    if (!n || !MI.util.isEmail(em) || pw.length < 6) { $("lErr").textContent = "Isi nama, email valid, dan kata sandi minimal 6 karakter."; return; }
    if (MI.lecturers.some(function (l) { return l.id !== editing && (l.email || "").toLowerCase() === em; })) { $("lErr").textContent = "Email sudah dipakai dosen lain."; return; }
    var d = { name: n, email: em, password: pw };
    MI.lecDB.save(editing ? MI.lecturers.map(function (l) { return l.id === editing ? Object.assign({ id: l.id }, d) : l; }) : MI.lecturers.concat([Object.assign({ id: MI.lecDB.nextId() }, d)]));
    bootstrap.Modal.getOrCreateInstance($("lecModal")).hide(); MI.ui.toast("Data dosen disimpan", "success"); render();
  });
  render();
})();
