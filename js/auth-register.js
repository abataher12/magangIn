
/* MagangIn - Registrasi Mahasiswa via Backend API */
(function () {
  if (MI.auth.isLoggedIn()) {
    window.location.replace("home.html");
    return;
  }

  var form = document.getElementById("registerForm");

  var f = {
    name: document.getElementById("regName"),
    email: document.getElementById("regEmail"),
    pass: document.getElementById("regPass"),
    pass2: document.getElementById("regPass2")
  };

  function setErr(input, errId, msg) {
    input.closest(".mi-field").classList.toggle("is-invalid", !!msg);
    document.getElementById(errId).textContent = msg || "";
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    setErr(f.name, "eName", "");
    setErr(f.email, "eEmail", "");
    setErr(f.pass, "ePass", "");
    setErr(f.pass2, "ePass2", "");

    var name = f.name.value.trim();
    var email = f.email.value.trim().toLowerCase();
    var password = f.pass.value;
    var password2 = f.pass2.value;

    var valid = true;

    if (name.length < 3) {
      setErr(f.name, "eName", "Nama minimal 3 karakter");
      valid = false;
    }

    if (!MI.util.isEmail(email)) {
      setErr(f.email, "eEmail", "Email tidak valid");
      valid = false;
    }

    if (password.length < 8) {
      setErr(f.pass, "ePass", "Kata sandi minimal 8 karakter");
      valid = false;
    }

    if (!password2 || password2 !== password) {
      setErr(f.pass2, "ePass2", "Konfirmasi kata sandi tidak sama");
      valid = false;
    }

    if (!valid) return;

    var button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Memproses...";

    try {
      // 1. Simpan akun ke database MySQL
      await MI.api.post("/api/auth/register", {
        name: name,
        email: email,
        password: password
      });

      // 2. Ambil data akun yang baru dibuat
      var data = await MI.api.get("/api/bootstrap?role=user");

      if (!data.me) {
        throw new Error("Registrasi berhasil, tetapi data akun gagal dimuat");
      }

      // 3. Sinkronisasi cache frontend
      MI.store.set("users", [data.me]);
      MI.store.set("session", data.me.id);
      MI.store.set("jobs", data.jobs || []);
      MI.store.set("applications", data.applications || []);
      MI.store.set("recommendations", data.recommendations || []);
      MI.store.set("saved:" + data.me.id, data.saved || []);
      MI.store.set("notifs:" + data.me.id, data.notifications || []);

      // 4. Berhasil
      MI.ui.toast(
        "Akun berhasil dibuat. Selamat datang di MagangIn!",
        "success"
      );

      setTimeout(function () {
        window.location.href = "home.html";
      }, 700);

    } catch (error) {
      var message = error.message || "Registrasi gagal";

      if (message.toLowerCase().includes("email")) {
        setErr(f.email, "eEmail", message);
      } else {
        MI.ui.toast(message, "error");
      }

    } finally {
      button.disabled = false;
      button.textContent = "Daftar";
    }
  });

  document.getElementById("btnFacebook").addEventListener("click", function () {
    MI.ui.toast(
      "Pendaftaran Facebook belum tersedia.",
      "info"
    );
  });

  MI.ui.bindPasswordToggles();
  MI.ui.icons();
})();
