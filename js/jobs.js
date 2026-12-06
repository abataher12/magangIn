/* Daftar Lowongan: pencarian, filter, urutkan, pagination */
(function () {
  var PER_PAGE = 6;
  var ICONS = { "Fleksibel": "clock", "Part Time": "building-2", "Weekend": "calendar-days", "Full Time": "briefcase" };
  var state = { q: "", flex: "", mode: "", sort: "", major: "Teknik Informatika", page: 1, savedOnly: false };

  var grid = document.getElementById("jobsGrid");
  var pager = document.getElementById("pager");
  var countEl = document.getElementById("jobsCount");
  var select = document.getElementById("majorSelect");

  select.innerHTML = MI.majors.map(function (m) {
    return '<option value="' + m + '"' + (m === state.major ? " selected" : "") + ">" + m + "</option>";
  }).join("");

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = MI.util.visibleJobs().filter(function (j) {
      if (state.savedOnly && !MI.saved.has(j.id)) return false;
      if (q && (j.title + " " + j.company).toLowerCase().indexOf(q) < 0) return false;
      if (state.flex && j.flex !== state.flex) return false;
      if (state.mode && j.mode !== state.mode) return false;
      if (state.major && j.majors.indexOf(state.major) < 0) return false;
      return true;
    });
    if (state.sort) {
      list = list.slice().sort(function (a, b) {
        return state.sort === "asc" ? a.deadline.localeCompare(b.deadline) : b.deadline.localeCompare(a.deadline);
      });
    }
    return list;
  }

  function card(j) {
    var dl = MI.util.deadlineInfo(j);
    var tag = dl.tag ? ' <span class="dl-tag dl-tag--' + dl.cls + '">' + dl.tag + "</span>" : "";
    var saved = MI.saved.has(j.id);
    var mt = MI.sched.match(j);
    var matchTag = mt.state === "none" ? "" : '<span class="match match--' + mt.state + '" title="' + MI.util.escape(mt.state === "clash" ? "Bentrok: " + mt.clashes.join("; ") : "Tidak bentrok dengan jadwal kuliahmu") + '"><i data-lucide="' + (mt.state === "clash" ? "triangle-alert" : "calendar-check") + '"></i>' + (mt.state === "clash" ? "Bentrok" : "Cocok") + "</span>";
    return '<article class="job' + (dl.closed ? " job--closed" : "") + '">' +
      '<button type="button" class="job__save' + (saved ? " is-on" : "") + '" data-save="' + j.id + '" aria-pressed="' + saved + '" aria-label="Simpan lowongan"><i data-lucide="heart"></i></button>' +
      '<div class="job__head"><img src="' + MI.util.img(j.avatar) + '" alt="">' +
      "<div><h3>" + MI.util.escape(j.title) + "</h3><small>" + MI.util.escape(j.company) + "</small></div></div>" +
      '<span class="pill pill--' + j.flex.replace(" ", "") + '"><i data-lucide="' + ICONS[j.flex] + '"></i>' + j.flex + "</span>" + matchTag +
      '<div class="job__row"><i data-lucide="map-pin"></i>' + MI.util.escape(j.location) + "</div>" +
      '<div class="job__row"><i data-lucide="calendar-days"></i>Deadline: ' + MI.util.formatDate(j.deadline) + tag + "</div>" +
      '<a class="mi-btn mi-btn--outline" href="job-detail.html?id=' + j.id + '">Lihat Detail</a></article>';
  }

  function render() {
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (state.page > pages) state.page = pages;
    var slice = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);

    var savedBtn = document.getElementById("savedToggle");
    savedBtn.classList.toggle("is-on", state.savedOnly);
    savedBtn.querySelector("span").textContent = "Tersimpan (" + MI.saved.all().length + ")";
    var isFiltered = state.q || state.flex || state.mode || state.savedOnly;
    countEl.textContent = isFiltered || state.major !== "Teknik Informatika"
      ? "Menampilkan " + list.length + " lowongan"
      : "Menampilakan semua lowongan";

    grid.innerHTML = slice.length ? slice.map(card).join("") : '<p class="jobs-empty">' + (state.savedOnly ? "Belum ada lowongan yang kamu simpan. Tekan ikon hati pada kartu lowongan." : "Tidak ada lowongan yang cocok dengan filter.") + "</p>";

    var html = '<button type="button" data-p="prev" aria-label="Sebelumnya"' + (state.page === 1 ? " disabled" : "") + '><i data-lucide="chevron-left"></i></button>';
    for (var i = 1; i <= pages; i++) html += '<button type="button" data-p="' + i + '" class="' + (i === state.page ? "is-active" : "") + '">' + i + "</button>";
    html += '<button type="button" data-p="next" aria-label="Berikutnya"' + (state.page === pages ? " disabled" : "") + '><i data-lucide="chevron-right"></i></button>';
    pager.innerHTML = list.length ? html : "";
    MI.ui.icons();
  }

  pager.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || b.disabled) return;
    var p = b.dataset.p;
    state.page = p === "prev" ? state.page - 1 : p === "next" ? state.page + 1 : Number(p);
    render();
    window.scrollTo({ top: 300, behavior: "smooth" });
  });

  grid.addEventListener("click", async function (e) {
    var b = e.target.closest("[data-save]");
    if (!b) return;

    var jobId = b.dataset.save;
    b.disabled = true;

    try {
        var on;

        if (MI.auth.isLoggedIn()) {
            var result = await MI.api.post("/api/saved/" + jobId, {});
            on = result.saved;

            var list = MI.saved.all();
            var id = Number(jobId);

            if (on && !list.includes(id)) {
                list.push(id);
            } else if (!on) {
                list = list.filter(function (x) {
                    return Number(x) !== id;
                });
            }

            MI.store.set(MI.saved.key(), list);
        } else {
            on = MI.saved.toggle(jobId);
        }

        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", on);

        MI.ui.toast(
            on ? "Lowongan disimpan" : "Lowongan dihapus dari simpanan",
            on ? "success" : "info"
        );

        if (state.savedOnly && !on) {
            render();
        } else {
            document.getElementById("savedToggle")
                .querySelector("span").textContent =
                "Tersimpan (" + MI.saved.all().length + ")";
        }

    } catch (error) {
        MI.ui.toast(error.message || "Gagal menyimpan lowongan.", "error");
    } finally {
        b.disabled = false;
    }
});
  document.getElementById("savedToggle").addEventListener("click", function () { state.savedOnly = !state.savedOnly; state.page = 1; render(); });

  document.getElementById("searchInput").addEventListener("input", function (e) { state.q = e.target.value; state.page = 1; render(); });
  select.addEventListener("change", function () { state.major = select.value; state.page = 1; render(); });

  /* Radio: klik lagi untuk batal pilih */
  document.querySelectorAll(".filter input[type=radio]").forEach(function (r) {
    r.addEventListener("click", function () {
      var name = r.name;
      if (r.dataset.was === "1") { r.checked = false; r.dataset.was = ""; state[name] = ""; }
      else {
        document.querySelectorAll('.filter input[name="' + name + '"]').forEach(function (o) { o.dataset.was = ""; });
        r.dataset.was = "1"; state[name] = r.value;
      }
      state.page = 1; render();
    });
  });

  MI.ui.init();
  var q0 = MI.util.param("q");
  if (q0) { state.q = q0; document.getElementById("searchInput").value = q0; state.major = ""; select.insertAdjacentHTML("afterbegin", '<option value="">Semua jurusan</option>'); select.value = ""; }
  if (MI.auth.isLoggedIn() && !MI.sched.mine().length) document.getElementById("jobsCount").insertAdjacentHTML("afterend", '<a class="sched-hint" href="profile.html#schedule"><i data-lucide="calendar-plus"></i>Isi jadwal kuliah untuk melihat tanda Cocok / Bentrok</a>');
  grid.innerHTML = new Array(6 + 1).join('<div class="job job--skeleton" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');
  MI.api.get("/api/bootstrap")
  .then(function (data) {
    if (!data || !Array.isArray(data.jobs)) {
      throw new Error("Data lowongan tidak ditemukan");
    }

    MI.jobsDB.save(data.jobs);
    render();

    console.log("Lowongan berhasil dimuat dari MySQL:", data.jobs.length);
  })
  .catch(function (error) {
    console.error("Gagal mengambil lowongan dari MySQL:", error);

    render();

    MI.ui.toast(
      "Gagal mengambil data dari server. Data lokal ditampilkan.",
      "error"
    );
  });
})();
