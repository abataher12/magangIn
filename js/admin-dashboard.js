/* Admin: dashboard */
(function () {
  if (!MI.adm.init("dashboard", "Dashboard", "Ringkasan aktivitas MagangIn")) return;
  var esc = MI.adm.esc, apps = MI.adm.apps(), users = MI.auth.users(), jobs = MI.jobs;
  var recs = MI.store.get("recommendations", []);
  var live = jobs.filter(function (j) { return !j.hidden && !MI.util.deadlineInfo(j).closed; }).length;
  var proses = apps.filter(function (a) { return a.status === "Diproses"; }).length;
  var wait = recs.filter(function (r) { return (r.status || "Menunggu") === "Menunggu"; }).length;

  var cards = [
    ["briefcase", "t-blue", jobs.length, "Total Lowongan", live + " sedang tayang"],
    ["file-text", "t-yellow", apps.length, "Total Lamaran", proses + " menunggu ditinjau"],
    ["users", "t-green", users.length, "Pengguna Terdaftar", "mahasiswa"],
    ["graduation-cap", "t-pink", recs.length, "Permintaan Rekomendasi", wait + " menunggu dosen"]
  ];
  document.getElementById("stats").innerHTML = cards.map(function (c) {
    return '<div class="stat-a"><div class="stat-a__ico ' + c[1] + '"><i data-lucide="' + c[0] + '"></i></div><div><strong data-n="' + c[2] + '">0</strong><span>' + c[3] + "</span><small>" + c[4] + "</small></div></div>";
  }).join("");
  document.querySelectorAll("[data-n]").forEach(function (el) { MI.adm.countUp(el, Number(el.dataset.n)); });

  /* 7 hari */
  var days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"], buckets = [], now = new Date();
  for (var i = 6; i >= 0; i--) {
    var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    buckets.push({ label: days[d.getDay()], start: d.getTime(), n: 0 });
  }
  apps.forEach(function (a) {
    buckets.forEach(function (b) { if (a.createdAt >= b.start && a.createdAt < b.start + 86400000) b.n++; });
  });
  var max = Math.max.apply(null, buckets.map(function (b) { return b.n; }).concat([1]));
  var bars = document.getElementById("bars7");
  bars.innerHTML = buckets.map(function (b) { return '<div><b>' + b.n + '</b><i data-h="' + Math.round(b.n / max * 100) + '" title="' + b.n + ' lamaran"></i><span>' + b.label + "</span></div>"; }).join("");
  requestAnimationFrame(function () { setTimeout(function () { bars.querySelectorAll("i").forEach(function (i) { i.style.height = Math.max(Number(i.dataset.h) * 0.78, 3) + "%"; }); }, 80); });

  /* donut */
  var st = [["Diproses", "#f59e0b"], ["Diterima", "#22c55e"], ["Ditolak", "#ef4444"]], total = apps.length, off = 0, segs = "";
  st.forEach(function (s) {
    var n = apps.filter(function (a) { return a.status === s[0]; }).length, p = total ? n / total * 100 : 0;
    segs += '<circle cx="21" cy="21" r="15.9155" stroke="' + s[1] + '" stroke-dasharray="0 100" data-d="' + p + ' ' + (100 - p) + '" stroke-dashoffset="' + (-off) + '"/>';
    off += p; s.push(n);
  });
  document.getElementById("donut").innerHTML =
    '<div class="donut" role="img" aria-label="Komposisi status lamaran"><svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="15.9155" stroke="#edf1f7"/>' + segs + '</svg><div class="donut__c"><b>' + total + "</b><small>lamaran</small></div></div>" +
    '<ul class="legend">' + st.map(function (s) { return '<li><i style="background:' + s[1] + '"></i>' + s[0] + "<b>" + s[2] + "</b></li>"; }).join("") + "</ul>";
  setTimeout(function () { document.querySelectorAll(".donut circle[data-d]").forEach(function (c) { c.setAttribute("stroke-dasharray", c.dataset.d); }); }, 100);

  /* terpopuler */
  var cnt = {};
  apps.forEach(function (a) { cnt[a.jobId] = (cnt[a.jobId] || 0) + 1; });
  var top = Object.keys(cnt).map(function (k) { return { j: MI.adm.jobOf(Number(k)), n: cnt[k] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 5);
  var tmax = top.length ? top[0].n : 1;
  document.getElementById("topJobs").innerHTML = top.length ? top.map(function (t) {
    return '<div class="hbar"><div class="hbar__t"><span>' + esc(t.j.title) + "</span><b>" + t.n + '</b></div><div class="hbar__b"><i data-w="' + Math.round(t.n / tmax * 100) + '"></i></div></div>';
  }).join("") : '<p class="empty-a">Belum ada lamaran.</p>';
  setTimeout(function () { document.querySelectorAll(".hbar__b i").forEach(function (i) { i.style.width = i.dataset.w + "%"; }); }, 100);

  /* per jurusan */
  var mj = {};
  apps.forEach(function (a) { var m = (MI.adm.userOf(a.userId).major || "Belum diisi").trim(); mj[m] = (mj[m] || 0) + 1; });
  var ml = Object.keys(mj).map(function (k) { return [k, mj[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6), mm = ml.length ? ml[0][1] : 1;
  document.getElementById("byMajor").innerHTML = ml.length ? ml.map(function (m) {
    return '<div class="hbar"><div class="hbar__t"><span>' + esc(m[0]) + "</span><b>" + m[1] + '</b></div><div class="hbar__b"><i data-w="' + Math.round(m[1] / mm * 100) + '"></i></div></div>';
  }).join("") : '<p class="empty-a">Belum ada data.</p>';
  setTimeout(function () { document.querySelectorAll("#byMajor .hbar__b i").forEach(function (i) { i.style.width = i.dataset.w + "%"; }); }, 120);

  /* terbaru */
  var recent = apps.slice().sort(function (a, b) { return b.createdAt - a.createdAt; }).slice(0, 5);
  document.getElementById("recentApps").innerHTML = recent.length ? recent.map(function (a) {
    var j = MI.adm.jobOf(a.jobId), u = MI.adm.userOf(a.userId);
    return '<li><img src="../assets/img/' + esc(j.avatar) + '" alt=""><div><b>' + esc(u.name) + "</b><small>" + esc(j.title) + " · " + MI.adm.fmtDate(a.createdAt) + "</small></div><span class=\"ml-auto\">" + MI.adm.statusBadge(a.status) + "</span></li>";
  }).join("") : '<li class="empty-a">Belum ada lamaran.</li>';

  /* segera berakhir */
  var soon = jobs.filter(function (j) { var d = MI.util.deadlineInfo(j); return !j.hidden && !d.closed && d.days <= 7; });
  document.getElementById("closing").innerHTML = soon.length ? soon.map(function (j) {
    var d = MI.util.deadlineInfo(j);
    return '<li><img src="../assets/img/' + esc(j.avatar) + '" alt=""><div><b>' + esc(j.title) + "</b><small>" + esc(j.company) + '</small></div><span class="badge-a b-yellow ml-auto">' + d.tag + "</span></li>";
  }).join("") : '<li class="empty-a">Tidak ada lowongan yang segera berakhir.</li>';
  MI.ui.icons();
})();
