/* Halaman Lupa Kata Sandi */
(function () {
  var form = document.getElementById("forgotForm");
  var input = document.getElementById("forgotEmail");
  var err = document.getElementById("eEmail");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    err.textContent = "";
    var v = input.value.trim();
    if (!MI.util.isEmail(v)) { err.textContent = "Masukkan alamat email yang valid"; return; }

    var exists = MI.auth.users().some(function (u) { return u.email.toLowerCase() === v.toLowerCase(); });
    if (!exists) { err.textContent = "Email belum terdaftar"; return; }

    MI.ui.toast("Kode pengaturan ulang kata sandi telah dikirim ke " + MI.util.maskEmail(v), "success");
    form.querySelector("button").disabled = true;
    setTimeout(function () { window.location.href = "login.html"; }, 2200);
  });

  MI.ui.icons();
})();
