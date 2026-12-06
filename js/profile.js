/* Profil */
(function () {
  if (!MI.auth.require()) return;
  MI.ui.init();
  var $ = function (id) { return document.getElementById(id); };
  var user = MI.auth.current();

  function fill() {
    user = MI.auth.current();
    $("pName").textContent = user.name;
    $("pEmail").textContent = MI.util.maskEmail(user.email);
    $("fName").value = user.name; $("fEmail").value = user.email; $("fPhone").value = user.phone || "";
    $("fSem").value = user.semester || ""; $("fUni").value = user.university || ""; $("fMajor").value = user.major || "";
    setTwofa(!!user.twofa);
    $("pPhoto").src = user.photo || "../assets/img/avatar-user.png";
    var sc = MI.profileScore(user);
    $("pPct").textContent = sc.pct + "%"; $("pBar").style.width = sc.pct + "%";
    $("pMissing").textContent = sc.missing.length ? "Lengkapi: " + sc.missing.join(", ") : "Profil lengkap — bagus!";
    renderCv();
  }


  
function renderCv() {
  var cv = user.cv;

  if (cv && cv.name && cv.fileId) {
    $("cvBox").innerHTML =
      '<i data-lucide="file-check-2"></i>' +
      '<div><b>' + MI.util.escape(cv.name) + '</b>' +
      '<small>CV tersimpan di server MagangIn</small></div>' +
      '<a class="cv-dl" href="/api/files/' +
      encodeURIComponent(cv.fileId) +
      '?download=1" target="_blank">Unduh</a>';
  } else {
    $("cvBox").innerHTML =
      '<p class="p-note" style="margin:0">Belum ada CV tersimpan.</p>';
  }

  MI.ui.icons($("cvBox"));
}



  function setTwofa(on) {
    $("twofa").setAttribute("aria-checked", on ? "true" : "false");
    $("twofaState").textContent = on ? "Aktif — akun kamu lebih aman" : "Nonaktif";
  }

  /* Tab */
  var tabs = { data: "tab-data", schedule: "tab-schedule", docs: "tab-docs", security: "tab-security", history: "tab-history" };
  function show(name) {
    Object.keys(tabs).forEach(function (k) { $(tabs[k]).classList.toggle("d-none", k !== name); });
    document.querySelectorAll("#pMenu button[data-tab]").forEach(function (b) { b.classList.toggle("is-active", b.dataset.tab === name); });
  }
  $("pMenu").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.tab === "logout") {
      MI.auth.logout(); MI.ui.toast("Kamu telah keluar.", "info");
      setTimeout(function () { window.location.href = "login.html"; }, 500);
      return;
    }
    show(b.dataset.tab); history.replaceState(null, "", "#" + b.dataset.tab);
  });
  var hash = location.hash.replace("#", "");
  if (tabs[hash]) show(hash);

  /* Simpan data diri */
 
/* Simpan data diri ke database MySQL */
$("fEmail").readOnly = true;

$("tab-data").addEventListener("submit", async function (e) {
  e.preventDefault();

  var err = $("eProf");
  err.textContent = "";

  var name = $("fName").value.trim();
  var phone = $("fPhone").value.trim();
  var semester = $("fSem").value;
  var university = $("fUni").value.trim();
  var major = $("fMajor").value.trim();

  if (name.length < 3) {
    err.textContent = "Nama minimal 3 karakter.";
    return;
  }

  if (semester && (Number(semester) < 1 || Number(semester) > 14)) {
    err.textContent = "Semester harus antara 1 sampai 14.";
    return;
  }

  var button = $("tab-data").querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = "Menyimpan...";

  try {
    // Simpan perubahan ke database MySQL
    await MI.api.patch("/api/me", {
      name: name,
      phone: phone,
      semester: semester,
      university: university,
      major: major
    });

    // Ambil ulang profil terbaru dari backend
    var data = await MI.api.get("/api/bootstrap?role=user");

    if (!data.me) {
      throw new Error("Data profil gagal dimuat.");
    }

    // Perbarui cache frontend
    MI.store.set("users", [data.me]);
    MI.store.set("session", data.me.id);

    user = data.me;
    fill();

    MI.ui.toast("Profil berhasil disimpan ke database.", "success");

  } catch (error) {
    err.textContent = error.message || "Gagal menyimpan profil.";
    MI.ui.toast(err.textContent, "error");

  } finally {
    button.disabled = false;
    button.innerHTML = '<i data-lucide="save"></i>Simpan Perubahan';
    MI.ui.icons();
  }
});


  /* Ganti password */
  $("passForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("ePass"); err.textContent = "";
    var oldP = $("oldPass").value, n1 = $("newPass").value, n2 = $("newPass2").value;
    if (user.password && oldP !== user.password) { err.textContent = "Password lama salah."; return; }
    if (n1.length < 8) { err.textContent = "Password baru minimal 8 karakter."; return; }
    if (n1 !== n2) { err.textContent = "Konfirmasi password tidak sama."; return; }
    MI.auth.update({ password: n1 });
    $("passForm").reset(); MI.ui.toast("Password berhasil diperbarui.", "success");
  });

  /* 2FA */
  $("twofa").addEventListener("click", function () {
    var on = $("twofa").getAttribute("aria-checked") !== "true";
    MI.auth.update({ twofa: on }); setTwofa(on);
    MI.ui.toast(on ? "Verifikasi 2 langkah diaktifkan." : "Verifikasi 2 langkah dinonaktifkan.", "success");
  });

  /* Foto profil */
  
/* Foto profil - Upload ke backend */
$("photoInput").addEventListener("change", async function () {
  var f = this.files[0];
  this.value = "";

  if (!f) return;

  var allowed = ["image/jpeg", "image/png", "image/webp"];

  if (!allowed.includes(f.type)) {
    MI.ui.toast("Format foto harus JPG, PNG, atau WebP.", "error");
    return;
  }

  if (f.size > 5 * 1024 * 1024) {
    MI.ui.toast("Ukuran foto maksimal 5 MB.", "error");
    return;
  }

  try {
    var result = await MI.api.upload("/api/me/photo", f);

    if (!result.photo) {
      throw new Error("Foto gagal disimpan.");
    }

    // Perbarui tampilan foto
    user.photo = result.photo + "?t=" + Date.now();

    MI.store.set("users", [user]);

    $("pPhoto").src = user.photo;

    MI.ui.toast("Foto profil berhasil disimpan.", "success");

  } catch (error) {
    MI.ui.toast(error.message || "Gagal mengunggah foto.", "error");
  }
});


  /* CV tersimpan */
  
/* CV - Upload ke backend MySQL */
$("cvPick").addEventListener("click", function () {
  $("cvInput").click();
});

$("cvInput").addEventListener("change", async function () {
  var f = this.files[0];
  this.value = "";

  if (!f) return;

  if (!/\.pdf$/i.test(f.name) || f.type !== "application/pdf") {
    MI.ui.toast("CV harus menggunakan format PDF.", "error");
    return;
  }

  if (f.size > 2 * 1024 * 1024) {
    MI.ui.toast("Ukuran CV maksimal 2 MB.", "error");
    return;
  }

  var button = $("cvPick");
  button.disabled = true;
  button.textContent = "Mengunggah...";

  try {
    var result = await MI.api.upload("/api/me/cv", f);

    if (!result.cv || !result.cv.fileId) {
      throw new Error("Referensi CV tidak ditemukan.");
    }

    // Ambil profil terbaru dari backend
    var data = await MI.api.get("/api/bootstrap?role=user");

    if (!data.me) {
      throw new Error("Data profil gagal dimuat.");
    }

    user = data.me;

    MI.store.set("users", [user]);
    MI.store.set("session", user.id);

    fill();

    MI.ui.toast("CV berhasil disimpan ke server.", "success");

  } catch (error) {
    MI.ui.toast(error.message || "Gagal mengunggah CV.", "error");

  } finally {
    button.disabled = false;
    button.innerHTML = '<i data-lucide="upload"></i>Unggah CV';
    MI.ui.icons();
  }
});


  /* Jadwal kuliah */
  var TIMES = ["07:00-08:00", "08:00-10:00", "10:00-12:00", "13:00-15:00", "15:00-17:00", "17:00-19:00", "19:00-21:00"];
  function schRow(c) {
    c = c || {};
    var d = document.createElement("div"); d.className = "manual__row";
    d.innerHTML = '<select class="manual__day" aria-label="Hari">' + MI.sched.DAYS.map(function (x) { return "<option" + (x === c.day ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select>" +
      '<select class="manual__time" aria-label="Jam">' + TIMES.map(function (x) { return "<option" + (x === c.time ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select>" +
      '<input class="manual__name" type="text" placeholder="Nama mata kuliah" aria-label="Nama mata kuliah" value="' + MI.util.escape(c.name || "") + '">' +
      '<button type="button" class="manual__del" aria-label="Hapus baris"><i data-lucide="x"></i></button>';
    d.querySelector(".manual__del").addEventListener("click", function () { d.remove(); });
    $("schRows").appendChild(d); MI.ui.icons(d);
  }
  (user.schedule && user.schedule.length ? user.schedule : [null]).forEach(schRow);
  $("schAdd").addEventListener("click", function () { schRow(); });
 
/* Simpan jadwal kuliah ke database MySQL */
$("schSave").addEventListener("click", async function () {
  var list = Array.prototype.map.call(
    $("schRows").querySelectorAll(".manual__row"),
    function (r) {
      return {
        day: r.querySelector(".manual__day").value,
        time: r.querySelector(".manual__time").value,
        name: r.querySelector(".manual__name").value.trim()
      };
    }
  ).filter(function (c) {
    return c.name;
  });

  var button = $("schSave");
  button.disabled = true;

  try {
    // Simpan jadwal ke MySQL
    await MI.api.put("/api/me/schedule", {
      schedule: list
    });

    // Ambil kembali data terbaru
    var data = await MI.api.get("/api/bootstrap?role=user");

    if (!data.me) {
      throw new Error("Data profil tidak ditemukan.");
    }

    // Perbarui cache frontend
    MI.store.set("users", [data.me]);
    MI.store.set("session", data.me.id);

    user = data.me;
    fill();

    MI.ui.toast(
      list.length
        ? "Jadwal berhasil disimpan (" + list.length + " mata kuliah)."
        : "Jadwal berhasil dikosongkan.",
      "success"
    );

  } catch (error) {
    MI.ui.toast(
      error.message || "Gagal menyimpan jadwal.",
      "error"
    );

  } finally {
    button.disabled = false;
  }
});

  fill();
})();
