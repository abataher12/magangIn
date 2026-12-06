/* Admin: login */
(function () {
  if (MI.admin.isLoggedIn()) { window.location.replace("index.html"); return; }
  MI.ui.icons();
  var form = document.getElementById("loginForm"), err = document.getElementById("aErr");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var em = document.getElementById("aEmail").value, pw = document.getElementById("aPass").value;
    if (!em || !pw) { err.textContent = "Email dan kata sandi wajib diisi"; return; }
    if (!MI.admin.login(em, pw)) { err.textContent = "Email atau kata sandi salah"; return; }
    err.textContent = "";
    window.location.href = "index.html";
  });
})();
