/* Simulasi alur "Masuk dengan Google" (pilih akun -> berhasil sinkron) */
(function () {
  var accounts = [
    { name: "Nasrul123456", email: "ahmad@gmail.com", avatar: "avatar-user.png" },
    { name: "Nasrul123456", email: "ahmad.nasrul@gmail.com", avatar: "avatar-user.png" },
    { name: "Nasrul123456", email: "nasrul.jamil@gmail.com", avatar: "avatar-user.png" }
  ];
  var G = '<svg viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';

  var html =
    '<div class="modal fade g-modal" id="googleModal" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content">' +
    '<div class="g-bar">' + G + '<span>Masuk dengan google</span><button type="button" data-bs-dismiss="modal" aria-label="Tutup"><i data-lucide="x"></i></button></div>' +
    '<div class="g-body" id="gBody"></div></div></div></div>';
  document.body.insertAdjacentHTML("beforeend", html);

  var body = document.getElementById("gBody");

  function renderPicker() {
    body.innerHTML =
      "<h2>Pilih Akun</h2>" +
      '<p class="g-sub">Untuk melanjutkan ke Qur’an Digital</p>' +
      accounts.map(function (a, i) {
        return '<button type="button" class="g-acc" data-i="' + i + '"><img src="../assets/img/' + a.avatar + '" alt="">' +
          "<span><strong>" + a.name + "</strong><small>" + MI.util.maskEmail(a.email).replace(/^(.{5}).*(@.*)$/, "$1********$2") + "</small></span></button>";
      }).join("") +
      '<button type="button" class="g-acc g-acc--add" id="gAdd"><span class="g-add-ico"><i data-lucide="circle-user-round"></i></span><span>Tambahkan akun lain</span></button>' +
      '<p class="g-privacy">Untuk melanjutkan, Google akan membagikan nama,alamat email,dan foto profil anda ke MagangIn. Sebelum menggunakan aplikasi ini, tinjau <a href="#" onclick="return false">kebijakan privasi</a> dan <a href="#" onclick="return false">persyaratan layanan</a>-nya</p>';
    MI.ui.icons(body);

    body.querySelectorAll(".g-acc[data-i]").forEach(function (b) {
      b.addEventListener("click", function () { choose(accounts[Number(b.dataset.i)]); });
    });
    document.getElementById("gAdd").addEventListener("click", function () {
      var email = window.prompt("Masukkan alamat email Google Anda:");
      if (!email) return;
      if (!MI.util.isEmail(email.trim())) { MI.ui.toast("Format email tidak valid", "error"); return; }
      choose({ name: email.split("@")[0], email: email.trim(), avatar: "avatar-user.png" });
    });
  }

  function choose(acc) {
    body.innerHTML =
      '<div class="g-success"><div class="g-success__check"><i data-lucide="check"></i></div>' +
      "<p>Yey, berhasil<br>sinkroninasi akunmu</p></div>";
    MI.ui.icons(body);
    MI.auth.loginWithAccount({ name: acc.name, email: acc.email });
    setTimeout(function () { window.location.href = "home.html"; }, 1500);
  }

  document.getElementById("btnGoogle").addEventListener("click", function () {
    renderPicker();
    MI.ui.modal("googleModal").show();
  });
})();
