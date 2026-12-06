/* Admin: kelola lamaran */
(function () {
  if (!MI.adm.init("apps", "Kelola Lamaran", "Tinjau lamaran dan ubah statusnya")) return;
  var esc = MI.adm.esc, $ = function (id) { return document.getElementById(id); };
  var PER = 8, page = 1, picked = {}, filter = "Semua", STATUSES = ["Semua", "Diproses", "Diterima", "Ditolak"];

  function all() { return MI.adm.apps().sort(function (a, b) { return b.createdAt - a.createdAt; }); }
  function view() {
    var q = $("q").value.trim().toLowerCase();
    return all().filter(function (a) {
      if (filter !== "Semua" && a.status !== filter) return false;
      if (!q) return true;
      return (MI.adm.userOf(a.userId).name + " " + MI.adm.userOf(a.userId).email + " " + MI.adm.jobOf(a.jobId).title + " " + MI.adm.jobOf(a.jobId).company).toLowerCase().indexOf(q) >= 0;
    });
  }
  function render() {
    var a0 = all();
    $("tabs").innerHTML = STATUSES.map(function (s) {
      var n = s === "Semua" ? a0.length : a0.filter(function (a) { return a.status === s; }).length;
      return '<button type="button" class="pill-a' + (s === filter ? " is-active" : "") + '" data-s="' + s + '">' + s + "<b>" + n + "</b></button>";
    }).join("");
    var list = view(), pages = Math.max(1, Math.ceil(list.length / PER));
    if (page > pages) page = pages;
    $("rows").innerHTML = list.length ? list.slice((page - 1) * PER, page * PER).map(function (a) {
      var u = MI.adm.userOf(a.userId), j = MI.adm.jobOf(a.jobId);
      var stage = a.stage || (a.status === "Diproses" ? "Dikirim" : a.status);
      var opts = ["Dikirim", "Ditinjau", "Wawancara", "Diterima", "Ditolak"].map(function (o) { return "<option" + (o === stage ? " selected" : "") + ">" + o + "</option>"; }).join("");
      return '<tr><td><input type="checkbox" data-pick="' + a.id + '"' + (picked[a.id] ? " checked" : "") + ' aria-label="Pilih lamaran" style="accent-color:var(--navy)"></td><td><div class="cell-user"><img src="../assets/img/avatar-user.png" alt=""><div><b>' + esc(u.name) + "</b><small>" + esc(u.email) + "</small></div></div></td>" +
        "<td><b>" + esc(j.title) + "</b><br><small style='color:var(--muted)'>" + esc(j.company) + "</small></td><td>" + MI.adm.fmtDate(a.createdAt) + "</td>" +
        '<td><span class="badge-a ' + (a.recommendation === "Ya" ? "b-green" : "b-grey") + '">' + esc(a.recommendation || "Tidak") + "</span></td>" +
        '<td><select class="status-sel s-' + a.status + '" data-st="' + a.id + '" aria-label="Ubah tahap">' + opts + "</select></td>" +
        '<td><div class="acts"><button class="ico-btn" data-view="' + a.id + '" title="Detail" aria-label="Detail"><i data-lucide="eye"></i></button><button class="ico-btn ico-btn--del" data-del="' + a.id + '" title="Hapus" aria-label="Hapus"><i data-lucide="trash-2"></i></button></div></td></tr>';
    }).join("") : '<tr><td colspan="7" class="empty-a">Tidak ada lamaran.</td></tr>';
    MI.adm.pager($("pg"), list.length, page, PER, function (p) { page = p; render(); });
    MI.ui.icons();
  }
  var MSG = { Dikirim: "dikirim ulang", Ditinjau: "sedang ditinjau perusahaan", Wawancara: "masuk tahap wawancara", Diterima: "DITERIMA 🎉", Ditolak: "belum dapat dilanjutkan" };
  function setStage(ids, val) {
    var arr = MI.adm.apps(), now = Date.now();
    arr.forEach(function (a) {
      if (ids.indexOf(a.id) < 0 || (a.stage || (a.status === "Diproses" ? "Dikirim" : a.status)) === val) return;
      a.stage = val; a.status = val === "Diterima" ? "Diterima" : val === "Ditolak" ? "Ditolak" : "Diproses"; a.updatedAt = now;
      a.history = (a.history || [{ label: "Dikirim", ts: a.createdAt }]).concat([{ label: val, ts: now }]);
      MI.notif.push(a.userId, "Lamaran " + MI.adm.jobOf(a.jobId).title + ": " + MSG[val] + ".", "status.html", val === "Diterima" ? "success" : val === "Ditolak" ? "error" : "info");
    });
    MI.store.set("applications", arr);
  }
  function bulkUi() {
    var n = Object.keys(picked).length, bar = $("bulkBar");
    bar.hidden = !n; bar.style.display = n ? "flex" : "none"; $("bulkN").textContent = n + " lamaran dipilih";
  }
  $("chkAll").addEventListener("change", function () {
    var on = this.checked; view().slice((page - 1) * PER, page * PER).forEach(function (a) { if (on) picked[a.id] = 1; else delete picked[a.id]; });
    render(); bulkUi();
  });
  $("bulkX").addEventListener("click", function () { picked = {}; render(); bulkUi(); });
  $("bulkGo").addEventListener("click", function () {
    var ids = Object.keys(picked), v = $("bulkSel").value;
    MI.adm.confirm("Ubah " + ids.length + " lamaran?", "Semua lamaran terpilih akan diubah ke tahap “" + v + "” dan mahasiswa diberi notifikasi.", "Terapkan", function () {
      setStage(ids, v); picked = {}; bulkUi(); MI.ui.toast(ids.length + " lamaran diperbarui.", "success"); render();
    });
  });
  $("tabs").addEventListener("click", function (e) { var b = e.target.closest("[data-s]"); if (b) { filter = b.dataset.s; page = 1; render(); } });
  $("q").addEventListener("input", function () { page = 1; render(); });

  $("rows").addEventListener("change", function (e) {
    var pk = e.target.closest("[data-pick]");
    if (pk) { if (pk.checked) picked[pk.dataset.pick] = 1; else delete picked[pk.dataset.pick]; bulkUi(); return; }
    var s = e.target.closest("[data-st]"); if (!s) return;
    setStage([s.dataset.st], s.value);
    MI.ui.toast("Tahap diubah ke " + s.value + ". Mahasiswa diberi notifikasi.", "success");
    render();
  });
  $("rows").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.view) {
      var a = MI.adm.apps().filter(function (x) { return x.id === b.dataset.view; })[0], u = MI.adm.userOf(a.userId), j = MI.adm.jobOf(a.jobId);
      var rows = [["Pelamar", u.name], ["Email", u.email], ["Telepon", u.phone || "-"], ["Kampus", u.university || "-"], ["Jurusan", u.major || "-"], ["Posisi", j.title + " — " + j.company],
        ["Dikirim", MI.adm.fmtDate(a.createdAt)], ["Tahap", a.stage || a.status], ["Status", a.status], ["CV", a.cv], ["Portofolio", a.portfolio || "-"], ["Jadwal", a.schedule || "-"], ["Surat rekomendasi", a.recommendation || "Tidak"]];
      $("appKv").innerHTML = rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
      bootstrap.Modal.getOrCreateInstance($("appModal")).show();
    } else if (b.dataset.del) {
      MI.adm.confirm("Hapus lamaran?", "Lamaran ini akan dihapus permanen.", "Hapus", function () {
        MI.store.set("applications", MI.adm.apps().filter(function (a) { return a.id !== b.dataset.del; }));
        MI.ui.toast("Lamaran dihapus", "success"); render();
      });
    }
  });
  $("btnCsv").addEventListener("click", function () {
    var rows = [["Pelamar", "Email", "Posisi", "Perusahaan", "Tanggal", "Rekomendasi", "Status"]];
    view().forEach(function (a) { var u = MI.adm.userOf(a.userId), j = MI.adm.jobOf(a.jobId); rows.push([u.name, u.email, j.title, j.company, new Date(a.createdAt).toISOString().slice(0, 10), a.recommendation, a.status]); });
    MI.adm.csv("lamaran-magangin.csv", rows);
  });
  render();
})();
