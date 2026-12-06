/* Beranda */
MI.ui.init();

/* Lowongan terbaru (dari data live, termasuk yang ditambah admin) */
(function () {
  var host = document.getElementById("latestJobs");
  if (!host) return;
  var ICONS = { "Fleksibel": "clock", "Part Time": "building-2", "Weekend": "calendar-days", "Full Time": "briefcase" };
  var list = MI.util.visibleJobs().filter(function (j) { return !MI.util.deadlineInfo(j).closed; })
    .sort(function (a, b) { return b.id - a.id; }).slice(0, 3);
  host.innerHTML = list.map(function (j) {
    var dl = MI.util.deadlineInfo(j);
    var tag = dl.tag ? ' <span class="dl-tag dl-tag--' + dl.cls + '">' + dl.tag + "</span>" : "";
    return '<article class="job"><div class="job__head"><img src="' + MI.util.img(j.avatar) + '" alt="">' +
      "<div><h3>" + MI.util.escape(j.title) + "</h3><small>" + MI.util.escape(j.company) + "</small></div></div>" +
      '<span class="pill pill--' + j.flex.replace(" ", "") + '"><i data-lucide="' + ICONS[j.flex] + '"></i>' + j.flex + "</span>" +
      '<div class="job__row"><i data-lucide="map-pin"></i>' + MI.util.escape(j.location) + "</div>" +
      '<div class="job__row"><i data-lucide="calendar-days"></i>Deadline: ' + MI.util.formatDate(j.deadline) + tag + "</div>" +
      '<a class="mi-btn mi-btn--outline" href="job-detail.html?id=' + j.id + '">Lihat Detail</a></article>';
  }).join("");
  if (!list.length) host.closest("section").style.display = "none";
  MI.ui.icons(host);
})();
