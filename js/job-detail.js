/* Detail Lowongan */
(function () {
  MI.ui.init();
  var job = MI.util.findJob(MI.util.param("id"));
  if (job && job.hidden) job = null;
  var root = document.getElementById("jobRoot");
  var ICONS = { "Fleksibel": "clock", "Part Time": "building-2", "Weekend": "calendar-days", "Full Time": "briefcase" };

  if (!job) {
    root.innerHTML = '<div class="container-mi" style="padding:80px 0;text-align:center"><h2>Lowongan tidak ditemukan</h2><a class="mi-btn" style="margin-top:20px" href="jobs.html">Kembali ke Daftar Lowongan</a></div>';
    return;
  }
  document.title = "MagangIn — " + job.title;
  var dl = MI.util.deadlineInfo(job);
  var li = function (arr) { return arr.map(function (t) { return "<li>" + MI.util.escape(t) + "</li>"; }).join(""); };

  root.innerHTML =
    '<section class="d-hero"><div class="container-mi">' +
    '<a class="back-link" href="jobs.html"><i data-lucide="arrow-left"></i>Kembali</a>' +
    '<div class="d-hero__row"><img src="' + MI.util.img(job.avatar) + '" alt=""><div><h1>' + MI.util.escape(job.title) + "</h1><p>" + MI.util.escape(job.company) + "</p></div></div></div></section>" +
    '<div class="d-info"><div><small>Fleksibilitas</small><span class="pill pill--' + job.flex.replace(" ", "") + '"><i data-lucide="' + ICONS[job.flex] + '"></i>' + job.flex + "</span></div>" +
    '<div><small>Lokasi</small><div class="d-info__v"><i data-lucide="map-pin"></i>' + MI.util.escape(job.location.split(" – ")[0]) + "</div></div>" +
    '<div><small>Deadline</small><div class="d-info__v"><i data-lucide="calendar-days"></i>Deadline: ' + MI.util.formatDate(job.deadline) + (dl.tag ? ' <span class="dl-tag dl-tag--' + dl.cls + '">' + dl.tag + "</span>" : "") + "</div></div></div>" +
    '<div class="d-match" id="dMatch"></div>' +
    '<div class="d-body"><div class="d-main"><h2>Tentang Posisi Ini</h2><p class="lead">' + MI.util.escape(job.about) + "</p>" +
    '<div class="d-sec d-sec--res"><h3><i data-lucide="check-check"></i>Tanggung Jawab</h3><ul>' + li(job.responsibilities) + "</ul></div>" +
    '<div class="d-sec d-sec--req"><h3><i data-lucide="users"></i>Persyaratan</h3><ul>' + li(job.requirements) + "</ul></div>" +
    '<div class="d-sec d-sec--ben"><h3><i data-lucide="gift"></i>Keuntungan</h3><ul>' + li(job.benefits) + "</ul></div></div>" +
    '<aside class="d-side"><h3>Tertarik dengan posisi ini ?</h3>' +
    '<button type="button" class="mi-btn" id="btnApply"' + (dl.closed ? " disabled" : "") + ">" + (dl.closed ? "Lowongan Ditutup" : "Lamar Sekarang") + "</button>" +
    '<button type="button" class="mi-btn mi-btn--outline" id="btnSave"><i data-lucide="heart"></i><span></span></button>' +
    '<button type="button" class="mi-btn mi-btn--rec" id="btnRec">Kirim ke Dosen untuk Rekomendasi</button>' +
    "<p>Tips: Dapatkan rekomendasi dari dosen pembimbing untuk meningkatkan peluang kamu diterima.</p></aside></div>";
  MI.ui.icons();

  function needLogin() {
    MI.ui.toast("Silakan masuk terlebih dahulu.", "info");
    setTimeout(function () { window.location.href = "login.html?next=" + encodeURIComponent("job-detail.html?id=" + job.id); }, 700);
  }
  document.getElementById("btnApply").addEventListener("click", function () {
    if (!MI.auth.isLoggedIn()) return needLogin();
    window.location.href = "apply.html?id=" + job.id;
  });
  var mt = MI.sched.match(job), mEl = document.getElementById("dMatch");
  mEl.innerHTML = '<i data-lucide="clock-3"></i><span><b>Jam kerja:</b> ' + MI.util.escape(MI.sched.label(job)) + "</span>" +
    (mt.state === "none" ? (MI.auth.isLoggedIn() ? '<a href="profile.html#schedule">Isi jadwal kuliah untuk cek kecocokan</a>' : "") :
      '<em class="match match--' + mt.state + '">' + (mt.state === "clash" ? "Bentrok: " + MI.util.escape(mt.clashes.join("; ")) : "Cocok dengan jadwal kuliahmu") + "</em>");
  MI.ui.icons(mEl);
  var saveBtn = document.getElementById("btnSave");
  function paintSave() {
    var on = MI.saved.has(job.id);
    saveBtn.classList.toggle("is-on", on);
    saveBtn.querySelector("span").textContent = on ? "Tersimpan" : "Simpan Lowongan";
  }
  paintSave();
  saveBtn.addEventListener("click", function () {
    var on = MI.saved.toggle(job.id);
    paintSave();
    MI.ui.toast(on ? "Lowongan disimpan" : "Lowongan dihapus dari simpanan", on ? "success" : "info");
  });
  document.getElementById("btnRec").addEventListener("click", function () {
    if (!MI.auth.isLoggedIn()) return needLogin();
    MI.rec.open(job);
  });
})();
