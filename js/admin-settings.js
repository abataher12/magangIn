/* Admin: pengaturan, cadangan, reset */
(function () {
  if (!MI.adm.init("settings", "Pengaturan", "Akun admin dan pengelolaan data")) return;
  var $ = function (id) { return document.getElementById(id); }, PREFIX = "magangin:";
  var acc = MI.admin.account();
  $("sName").value = acc.name || ""; $("sEmail").value = acc.email;

  $("accForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("sName").value.trim(), email = $("sEmail").value.trim(), pass = $("sPass").value;
    if (!name) { $("sErr").textContent = "Nama wajib diisi"; return; }
    if (!MI.util.isEmail(email)) { $("sErr").textContent = "Format email tidak valid"; return; }
    if (pass && pass.length < 6) { $("sErr").textContent = "Kata sandi minimal 6 karakter"; return; }
    $("sErr").textContent = "";
    var patch = { name: name, email: email }; if (pass) patch.password = pass;
    MI.admin.update(patch); $("sPass").value = "";
    MI.ui.toast("Akun admin diperbarui", "success");
    document.querySelector(".adm-user span").textContent = name;
  });

  function keys() { var k = []; for (var i = 0; i < localStorage.length; i++) { var n = localStorage.key(i); if (n && n.indexOf(PREFIX) === 0) k.push(n); } return k; }
  function info() { var b = keys().reduce(function (s, k) { return s + (localStorage.getItem(k) || "").length; }, 0); $("sizeInfo").textContent = keys().length + " kunci data · ±" + (b / 1024).toFixed(1) + " KB tersimpan di browser ini."; }
  info();

  $("btnBackup").addEventListener("click", function () {
    var out = {}; keys().forEach(function (k) { if (k !== PREFIX + "admin_session" && k !== PREFIX + "session" && k !== PREFIX + "lect_session") out[k] = localStorage.getItem(k); });
    MI.adm.download("cadangan-magangin-" + MI.util.todayISO() + ".json", JSON.stringify({ app: "magangin", version: 1, data: out }, null, 2), "application/json");
    MI.ui.toast("Cadangan diunduh", "success");
  });
  $("btnRestore").addEventListener("click", function () { $("fileRestore").click(); });
  $("fileRestore").addEventListener("change", function () {
    var f = this.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var j = JSON.parse(r.result);
        if (j.app !== "magangin" || !j.data) throw 0;
        MI.adm.confirm("Pulihkan cadangan?", "Data saat ini akan ditimpa oleh isi file cadangan.", "Pulihkan", function () {
          Object.keys(j.data).forEach(function (k) { if (k.indexOf(PREFIX) === 0) localStorage.setItem(k, j.data[k]); });
          MI.ui.toast("Data dipulihkan", "success"); setTimeout(function () { location.reload(); }, 800);
        });
      } catch (err) { MI.ui.toast("File cadangan tidak valid", "error"); }
    };
    r.readAsText(f); this.value = "";
  });
  $("btnJobsReset").addEventListener("click", function () {
    MI.adm.confirm("Kembalikan lowongan bawaan?", "Semua perubahan lowongan oleh admin akan hilang dan diganti data bawaan.", "Kembalikan", function () {
      MI.jobsDB.reset(); MI.ui.toast("Lowongan dikembalikan", "success"); setTimeout(function () { location.reload(); }, 800);
    });
  });
  $("btnWipe").addEventListener("click", function () {
    MI.adm.confirm("Reset seluruh data?", "Pengguna, lamaran, rekomendasi, dan lowongan hasil edit akan dihapus lalu dikembalikan ke data demo.", "Reset", function () {
      keys().forEach(function (k) { localStorage.removeItem(k); });
      window.location.href = "login.html";
    });
  });
})();
