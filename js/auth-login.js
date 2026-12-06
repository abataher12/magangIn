
/* MagangIn - Login Mahasiswa via Backend API */
(function () {
  var form = document.getElementById("loginForm");
  var email = document.getElementById("loginEmail");
  var pass = document.getElementById("loginPass");
  var remember = document.getElementById("rememberMe");

  var saved = MI.store.get("rememberEmail", "");
  if (saved) {
    email.value = saved;
    remember.checked = true;
  }

  function setErr(fieldId, errId, msg) {
    document.getElementById(fieldId)
      .classList.toggle("is-invalid", !!msg);

    document.getElementById(errId).textContent = msg || "";
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    setErr("fEmail", "eEmail", "");
    setErr("fPass", "ePass", "");

    var emailValue = email.value.trim().toLowerCase();
    var passwordValue = pass.value;

    if (!emailValue) {
      setErr("fEmail", "eEmail", "Email wajib diisi");
      return;
    }

    if (!MI.util.isEmail(emailValue)) {
      setErr("fEmail", "eEmail", "Format email tidak valid");
      return;
    }

    if (!passwordValue) {
      setErr("fPass", "ePass", "Kata sandi wajib diisi");
      return;
    }

    var button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Memproses...";

    try {
      // 1. Login melalui backend
      await MI.api.post("/api/auth/login", {
        email: emailValue,
        password: passwordValue,
        role: "user"
      });

      // 2. Ambil data mahasiswa dari database
      var data = await MI.api.get("/api/bootstrap?role=user");

      if (!data.me) {
        throw new Error("Data akun tidak ditemukan");
      }

      // 3. Sinkronisasi data ke cache frontend lama
      MI.store.set("users", [data.me]);
      MI.store.set("session", data.me.id);

      MI.store.set("jobs", data.jobs || []);
      MI.store.set("applications", data.applications || []);
      MI.store.set("recommendations", data.recommendations || []);
      MI.store.set("saved:" + data.me.id, data.saved || []);
      MI.store.set("notifs:" + data.me.id, data.notifications || []);

      // 4. Simpan email jika fitur ingat saya dipilih
      if (remember.checked) {
        MI.store.set("rememberEmail", emailValue);
      } else {
        MI.store.remove("rememberEmail");
      }

      // 5. Arahkan ke halaman berikutnya
      MI.ui.toast("Berhasil masuk. Selamat datang, " +
        data.me.name.split(" ")[0] + "!", "success");

      var next = MI.util.param("next");
      var safe = next && /^[a-z\-]+\.html(\?.*)?$/i.test(next)
        ? next
        : "home.html";

      window.location.href = safe;

    } catch (error) {
      var message = error.message || "Gagal masuk";

      setErr("fPass", "ePass", message);
      MI.ui.toast(message, "error");

    } finally {
      button.disabled = false;
      button.textContent = "Masuk";
    }
  });

  MI.ui.bindPasswordToggles();
  MI.ui.icons();
})();
