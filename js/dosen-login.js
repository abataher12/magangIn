/* Dosen: login */
(function () {
  if (MI.lect.current()) { window.location.replace("index.html"); return; }
  MI.ui.icons();
  var err = document.getElementById("aErr");
  document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var em = document.getElementById("aEmail").value, pw = document.getElementById("aPass").value;
    if (!em || !pw) { err.textContent = "Email dan kata sandi wajib diisi"; return; }
    if (!MI.lect.login(em, pw)) { err.textContent = "Email atau kata sandi salah"; return; }
    window.location.href = "index.html";
  });
})();
