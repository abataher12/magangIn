/* Admin: kelola lowongan (CRUD) */
(function () {
  if (!MI.adm.init("jobs", "Kelola Lowongan", "Tambah, ubah, sembunyikan, atau hapus lowongan")) return;
  var esc = MI.adm.esc, $ = function (id) { return document.getElementById(id); };
  var PER = 8, page = 1, editing = null;
  var AVATARS = ["avatar-uiux.png", "avatar-frontend.png", "avatar-data.png", "avatar-user.png"];

  $("avPick").innerHTML = AVATARS.map(function (a, i) {
    return '<label><input type="radio" name="av" value="' + a + '"' + (i === 0 ? " checked" : "") + '><img src="../assets/img/' + a + '" alt="Avatar ' + (i + 1) + '"></label>';
  }).join("");
  $("majorBox").innerHTML = MI.majors.map(function (m) { return '<label class="chk"><input type="checkbox" value="' + esc(m) + '">' + esc(m) + "</label>"; }).join("");

  $("dayBox").innerHTML = MI.sched.DAYS.map(function (d) { return '<label class="chk"><input type="checkbox" value="' + d + '">' + d + "</label>"; }).join("");
  function applyCount(id) { return MI.adm.apps().filter(function (a) { return a.jobId === id; }).length; }
  function filtered() {
    var q = $("q").value.trim().toLowerCase(), fl = $("fFlex").value, st = $("fState").value;
    return MI.jobs.filter(function (j) {
      if (q && (j.title + " " + j.company).toLowerCase().indexOf(q) < 0) return false;
      if (fl && j.flex !== fl) return false;
      var closed = MI.util.deadlineInfo(j).closed;
      if (st === "live" && (j.hidden || closed)) return false;
      if (st === "hidden" && !j.hidden) return false;
      if (st === "closed" && !closed) return false;
      return true;
    }).sort(function (a, b) { return b.id - a.id; });
  }
  function render() {
    var list = filtered(), pages = Math.max(1, Math.ceil(list.length / PER));
    if (page > pages) page = pages;
    var slice = list.slice((page - 1) * PER, page * PER);
    $("rows").innerHTML = slice.length ? slice.map(function (j) {
      var d = MI.util.deadlineInfo(j);
      var dl = MI.util.formatDate(j.deadline) + (d.closed ? ' <span class="badge-a b-red">Ditutup</span>' : d.tag ? ' <span class="badge-a b-yellow">' + d.tag + "</span>" : "");
      return '<tr><td><div class="cell-user"><img src="../assets/img/' + esc(j.avatar) + '" alt=""><div><b>' + esc(j.title) + "</b><small>" + esc(j.company) + "</small></div></div></td>" +
        '<td><span class="badge-a b-blue">' + esc(j.flex) + "</span></td><td>" + esc(j.mode) + "</td><td>" + dl + "</td><td>" + applyCount(j.id) + " pelamar</td>" +
        '<td><label class="sw" title="Tayang di situs"><input type="checkbox" data-live="' + j.id + '"' + (j.hidden ? "" : " checked") + ' aria-label="Tayangkan ' + esc(j.title) + '"><span></span></label></td>' +
        '<td><div class="acts"><a class="ico-btn" href="../pages/job-detail.html?id=' + j.id + '" target="_blank" rel="noopener" title="Lihat di situs" aria-label="Lihat"><i data-lucide="eye"></i></a>' +
        '<button class="ico-btn" data-edit="' + j.id + '" title="Ubah" aria-label="Ubah"><i data-lucide="pencil"></i></button>' +
        '<button class="ico-btn" data-dup="' + j.id + '" title="Duplikat" aria-label="Duplikat"><i data-lucide="copy"></i></button>' +
        '<button class="ico-btn ico-btn--del" data-del="' + j.id + '" title="Hapus" aria-label="Hapus"><i data-lucide="trash-2"></i></button></div></td></tr>';
    }).join("") : '<tr><td colspan="7" class="empty-a">Tidak ada lowongan yang cocok.</td></tr>';
    MI.adm.pager($("pg"), list.length, page, PER, function (p) { page = p; render(); });
    MI.ui.icons();
  }
  ["q", "fFlex", "fState"].forEach(function (id) { $(id).addEventListener("input", function () { page = 1; render(); }); });

  function lines(id) { return $(id).value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean); }
  function clearErr() { document.querySelectorAll("[data-err]").forEach(function (e) { e.textContent = ""; }); document.querySelectorAll(".is-bad").forEach(function (e) { e.classList.remove("is-bad"); }); }
  function fill(j) {
    clearErr();
    $("fTitle").value = j ? j.title : ""; $("fCompany").value = j ? j.company : "";
    document.querySelectorAll('input[name="av"]').forEach(function (r) { r.checked = r.value === (j ? j.avatar : AVATARS[0]); });
    if (j && !document.querySelector('input[name="av"]:checked')) document.querySelector('input[name="av"]').checked = true;
    $("fFlexF").value = j ? j.flex : "Fleksibel"; $("fMode").value = j ? j.mode : "Remote";
    $("fLoc").value = j ? j.location : "Remote";
    $("fDead").value = j ? j.deadline : "";
    document.querySelectorAll("#dayBox input").forEach(function (c) { c.checked = !!(j && j.workDays && j.workDays.indexOf(c.value) >= 0); });
    $("fWs").value = (j && j.workStart) || ""; $("fWe").value = (j && j.workEnd) || "";
    document.querySelectorAll("#majorBox input").forEach(function (c) { c.checked = j ? j.majors.indexOf(c.value) >= 0 : false; });
    $("fAbout").value = j ? j.about : "";
    $("fRes").value = j ? j.responsibilities.join("\n") : ""; $("fReq").value = j ? j.requirements.join("\n") : ""; $("fBen").value = j ? j.benefits.join("\n") : "";
    $("fLive").checked = j ? !j.hidden : true;
  }
  function openForm(j, title) { editing = j && title === "Ubah Lowongan" ? j.id : null; $("jobModalT").textContent = title; fill(j); bootstrap.Modal.getOrCreateInstance($("jobModal")).show(); }

  $("jobForm").addEventListener("input", function (e) {
    e.target.classList.remove("is-bad");
    var m = e.target.parentNode.querySelector("[data-err]"); if (m) m.textContent = "";
  });
  $("btnNew").addEventListener("click", function () { openForm(null, "Tambah Lowongan"); });
  $("fMode").addEventListener("change", function () {
    var loc = $("fLoc").value, m = $("fMode").value;
    if (!loc || /^(Remote|Hybrid|Onsite)(\s–\s.*)?$/.test(loc)) $("fLoc").value = m === "Remote" ? "Remote" : m + " – " + (loc.split(" – ")[1] || "Jakarta");
  });

  $("rows").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var id = Number(b.dataset.edit || b.dataset.dup || b.dataset.del);
    var j = MI.util.findJob(id); if (!j) return;
    if (b.dataset.edit) openForm(j, "Ubah Lowongan");
    else if (b.dataset.dup) openForm(Object.assign({}, j, { title: j.title + " (salinan)" }), "Duplikat Lowongan");
    else if (b.dataset.del) {
      var n = applyCount(id);
      MI.adm.confirm("Hapus lowongan?", "“" + j.title + "” akan dihapus permanen." + (n ? " " + n + " lamaran terkait tetap tersimpan." : ""), "Hapus", function () {
        MI.jobsDB.save(MI.jobs.filter(function (x) { return x.id !== id; }));
        MI.ui.toast("Lowongan dihapus", "success"); render();
      });
    }
  });
  $("rows").addEventListener("change", function (e) {
    var t = e.target.closest("[data-live]"); if (!t) return;
    var id = Number(t.dataset.live);
    MI.jobsDB.save(MI.jobs.map(function (j) { if (j.id === id) { j = Object.assign({}, j); if (t.checked) delete j.hidden; else j.hidden = true; } return j; }));
    MI.ui.toast(t.checked ? "Lowongan ditayangkan" : "Lowongan disembunyikan", "info");
  });

  $("jobForm").addEventListener("submit", function (e) {
    e.preventDefault(); clearErr();
    var bad = false;
    function need(id, key, msg) { if (!$(id).value.trim()) { document.querySelector('[data-err="' + key + '"]').textContent = msg; $(id).classList.add("is-bad"); bad = true; } }
    need("fTitle", "title", "Nama posisi wajib diisi"); need("fCompany", "company", "Perusahaan wajib diisi");
    need("fDead", "deadline", "Deadline wajib diisi"); need("fAbout", "about", "Deskripsi wajib diisi");
    if (bad) return;
    var majors = Array.prototype.map.call(document.querySelectorAll("#majorBox input:checked"), function (c) { return c.value; });
    var data = {
      title: $("fTitle").value.trim(), company: $("fCompany").value.trim(), avatar: document.querySelector('input[name="av"]:checked').value,
      flex: $("fFlexF").value, mode: $("fMode").value, location: $("fLoc").value.trim() || $("fMode").value,
      deadline: $("fDead").value, majors: majors.length ? majors : MI.majors.slice(0, 1),
      about: $("fAbout").value.trim(), responsibilities: lines("fRes"), requirements: lines("fReq"), benefits: lines("fBen")
    };
    var wd = Array.prototype.map.call(document.querySelectorAll("#dayBox input:checked"), function (c) { return c.value; });
    if (wd.length) { data.workDays = wd; data.workStart = $("fWs").value || "08:00"; data.workEnd = $("fWe").value || "17:00"; }
    if (!$("fLive").checked) data.hidden = true;
    var list;
    if (editing) list = MI.jobs.map(function (j) { return j.id === editing ? Object.assign({ id: j.id }, data) : j; });
    else list = MI.jobs.concat([Object.assign({ id: MI.jobsDB.nextId() }, data)]);
    MI.jobsDB.save(list);
    bootstrap.Modal.getOrCreateInstance($("jobModal")).hide();
    MI.ui.toast(editing ? "Lowongan diperbarui" : "Lowongan ditambahkan", "success");
    page = 1; render();
  });
  render();
})();
