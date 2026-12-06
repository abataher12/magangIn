# MagangIn — catatan diskusi & status (point.md)

## Permintaan
Website MagangIn dari Figma + PDF "AHMAD_NASRUL_JAMIL_s_team_library.pdf" (frame desktop 1440px).
Stack: HTML5, CSS3, Vanilla JS, Bootstrap 5. Ikuti desain persis. Folder: pages, css, js, components, assets, data.
Tanpa backend: data simulasi + localStorage. Responsif desktop/tablet/mobile.

## Status: SELESAI (versi 1)
Semua halaman dibuat: login, register (+popup Google), lupa sandi, beranda, tentang, lowongan, detail,
modal rekomendasi dosen, form lamaran + modal konfirmasi, status, profil (3 tab).
Sudah dites headless: alur login/Google/search/filter/pagination/rekomendasi/lamaran/status/profil/logout tanpa error JS;
tidak ada overflow horizontal di 390px & 820px (jobs 820px baru diperbaiki).

## Token desain
Poppins. Navy #10367D, Sky #74B4DA, BG #EBEBEB, hijau #6BFE00, kuning #FFC247, pink #D95DB0, merah #FE2200.
Nav 90px, footer 432px, kartu lowongan 289x338, form lamaran lebar 1008.

## Keputusan
Ikon Lucide (CDN), Bootstrap 5.3.3 (CDN), data pakai .js agar jalan di file://, header/footer dirender JS.
Akun demo ahmad@gmail.com / 12345678. Urutan status lamaran: terlama dulu (sesuai desain).
"Lihat detail status" = modal bergaya modal konfirmasi. Facebook di Register = toast saja.
Typo desain dipertahankan (lihat README.md).

## Ide lanjutan
Bandingkan overlay per halaman dengan render PDF untuk penyempurnaan pixel; cek mobile lebih detail; tambah halaman dosen jika diperlukan.

## Update 2
- Skala layout: semua ukuran css diubah ke rem; di layar >=992px root font = lebar layar/90 (1440px = frame desain), jadi layout mengikuti lebar laptop/monitor, tidak mengecil ke tengah.
- Ditambah animasi halus: css/animations.css + js/animations.js (fade-up hero, reveal saat scroll, hover kartu/tombol, underline nav, pop pada centang sukses, modal zoom-in). Menghormati prefers-reduced-motion.

## Update 3
- Skala vw dihapus (zoom browser tidak berpengaruh). Sekarang root font tetap: 12px (992-1499), 13px, 14px (>=1800), 16px (>=2200). Container max 120rem.
- Animasi diperkuat: orb latar bergerak, teks hero berkilau, count-up angka, reveal arah kiri/kanan, tilt 3D kartu, kilau+ripple tombol, progress bar scroll, navbar mengecil saat scroll, transisi keluar halaman. Mati otomatis jika reduce-motion aktif.
- html/body overflow-x: clip agar animasi tidak bikin scroll samping.

## Update 4 (sesi lanjutan — audit + fitur + panel admin)
Permintaan: mahasiswa semester 5; hanya ingin percantik tampilan, tambah fitur kecil (animasi dll), dan buat panel admin. Minta audit kekurangan.

### Hasil audit (kekurangan yang ditemukan)
1. Semua deadline lowongan (Jun–Sep 2026) sudah lewat -> semua lowongan "mati". Diperbaiki: deadline bergulir (inDays) di data/jobs.js.
2. Data lowongan statis, tidak bisa dikelola -> kini lewat admin (MI.jobsDB di storage.js, kunci localStorage "jobs").
3. Tidak ada simpan/bookmark lowongan, badge deadline, 404, kembali-ke-atas, skeleton -> ditambahkan.
4. status.js memakai avatar sama untuk semua kartu -> kini pakai avatar lowongan; lowongan terhapus ditangani.
5. Beranda tidak menampilkan lowongan -> bagian "Lowongan Terbaru".
6. Tidak ada admin -> dibuat folder admin/.
Catatan keamanan: sandi masih plaintext di localStorage (hanya simulasi; backend nyata wajib hash + validasi server).

### Yang dibuat
- User: simpan lowongan, filter Tersimpan, dl-tag Ditutup/segera, apply diblok jika ditutup, notifikasi toast saat admin ubah status, pages/404.html
- Admin (admin/*.html, css/admin.css, js/admin*.js): login, dashboard, lowongan CRUD, lamaran (ubah status, CSV), pengguna, rekomendasi, pengaturan (backup/restore/reset)
- Login admin demo: admin@magangin.id / admin123 (storage key magangin:admin)
- Diuji headless (playwright): semua alur lolos, tanpa error JS, tanpa overflow di 390px.

### Ide berikutnya
Kelola dosen di admin, upload logo perusahaan, dark mode, pencarian global, grafik per jurusan, pagination status user, validasi file lebih ketat, ganti ke backend (Supabase/Firebase/Laravel) bila siap.

### Cara lanjut di akun lain
Unggah zip proyek + point.md ini, lalu minta: "baca point.md lalu lanjutkan dari Ide berikutnya".

## Update 5 (sesi lanjutan — ide tambahan dari pengguna)
Ide pengguna (urut dampak): 1 panel dosen, 2 kecocokan jadwal, 3 pusat notifikasi, 4 timeline status, 5 profil lengkap; pelengkap: dark mode, pencarian global, filter uang saku, admin kelola dosen/perusahaan, grafik per jurusan, aksi massal, SEO, Lighthouse.

### SELESAI
- Panel dosen: dosen/login.html + dosen/index.html (js/dosen*.js). Setujui/tolak + pesan + unggah surat PDF; kirim notifikasi ke mahasiswa. Sesi: key lect_session. Demo rina@kampus.ac.id / dosen123.
- Admin > Dosen (admin/lecturers.html): CRUD akun dosen (override data/lecturers.js via localStorage "lecturers").
- Jadwal: user.schedule [{day,time,name}] diisi di Profil > Jadwal Kuliah atau form lamaran (otomatis dimuat). MI.sched.match(job) -> none/fit/clash; jam kerja default per fleksibilitas (Part Time Sen-Jum 13-17, Weekend Sab-Min 08-16, Full Time Sen-Jum 08-17, Fleksibel = selalu cocok); bisa di-override admin (job.workDays/workStart/workEnd). Tag di kartu + banner jam kerja di detail.
- Notifikasi: MI.notif (key notifs:<userId>), lonceng + panel di navbar, menggantikan toast. Dipicu admin ubah tahap, dosen menanggapi, admin ubah status rekomendasi.
- Timeline status: app.stage + app.history; admin pilih tahap Dikirim/Ditinjau/Wawancara/Diterima/Ditolak; modal "Lihat detail status" menampilkan 4 langkah bertanggal. Status halaman juga memuat "Permintaan Rekomendasi Dosen" + unduh surat.
- Profil: foto (resize 256px), CV tersimpan (data URL <=700KB), jadwal, indikator kelengkapan; apply.js memakai CV & jadwal tersimpan.
- Admin: aksi massal ubah tahap, grafik pelamar per jurusan, field jam kerja di form lowongan.
- Pelengkap: pencarian global navbar (?q=), SEO meta + OG di semua halaman publik.
- Tes headless semua lolos tanpa error JS; tanpa overflow mobile 390px.

### SENGAJA DITUNDA
- Dark mode: CSS situs memakai warna hardcode (#fff dll) di banyak file; perlu refactor ke variabel dulu agar tidak berantakan.
- Filter uang saku: data uang saku masih teks di benefits; perlu field angka stipendMin/stipendMax di data + form admin.
- Admin kelola perusahaan: lowongan masih menyimpan nama perusahaan sebagai teks; butuh entitas perusahaan terpisah.
- Skor Lighthouse: belum diukur (butuh server + jaringan); cek manual lewat Chrome DevTools.

### Catatan teknis
- File besar (PDF/CV/foto) disimpan sebagai data URL di localStorage (batas ~5MB total per browser) -> dibatasi 700KB; backend nyata sebaiknya pakai storage file.
- Semua autentikasi (user/admin/dosen) hanya simulasi di browser, sandi plaintext.

### Ide berikutnya
Dark mode (setelah refactor variabel), filter uang saku, entitas perusahaan, chat singkat dosen-mahasiswa, ekspor PDF riwayat lamaran, backend nyata (Supabase/Firebase/Laravel).

## Update 6 (sesi lanjutan — naik level: backend + deploy)
Permintaan pengguna: ganti storage.js jadi lapisan API; sandi di-hash (bcrypt) + validasi di server; unggah file & email reset sandi sungguhan; deploy gratis (Netlify/Vercel/GitHub Pages) + tes otomatis Playwright untuk alur utama.

### Hasil analisis kode (sebelum mulai)
- Seluruh akses data lewat objek global MI di js/storage.js (±17 KB): MI.store, MI.auth, MI.apps, MI.recs, MI.saved, MI.notif, MI.jobsDB, MI.lecDB, MI.lect, MI.admin.
- Dipakai di ±19 file js; terbanyak profile.js (12), auth-login.js (5), admin-users.js (6).
- Masalah utama: semua pemanggilan MI.* bersifat SINKRON (return langsung), sedangkan API/backend bersifat ASINKRON. Jadi "halaman hampir tidak perlu diubah" hanya benar bila memakai strategi cache:
  muat data ke memori sekali di awal halaman (await MI.ready), baca tetap sinkron dari cache, tulis = update cache + kirim ke server (write-through). Cara ini menghindari penulisan ulang ±19 file.
- Sesi (session, admin_session, lect_session) harus pindah dari localStorage ke token/cookie server.
- Berkas (foto, CV, surat dosen) kini data URL di localStorage (maks 700KB) -> pindah ke storage file (Supabase Storage / uploads server).

### Rencana tahapan (urut)
1. Pilih backend: Supabase (tanpa server sendiri, bisa deploy statis) vs Node + MySQL / Laravel (butuh ERD, hosting server).
2. Rancang skema database/ERD: users, jobs, applications (+history), recommendations, lecturers, notifications, saved_jobs, schedules, files.
3. Lapisan API (api.js) menggantikan isi storage.js dengan antarmuka MI.* yang sama + MI.ready.
4. Auth: hash bcrypt di server, validasi server, sesi token; peran user/admin/dosen dipisah (RLS bila Supabase).
5. Unggah file ke storage; email reset sandi sungguhan.
6. Deploy gratis (Netlify/Vercel/GitHub Pages untuk frontend; backend sesuai pilihan).
7. Tes Playwright: login, cari & filter lowongan, lamar, status, admin ubah tahap, dosen menanggapi.

### Status
Keputusan pengguna: Node.js + MySQL (butuh ERD). Langkah 1-2 dan sebagian 3-5 SELESAI di sisi backend (lihat Update 7).

## Update 7 (backend Node.js + MySQL dibuat — folder backend/)
Keputusan: Node.js + Express + MySQL 8 (mysql2), bcryptjs (algoritma bcrypt, tanpa kompilasi native), JWT di cookie httpOnly, multer, nodemailer.

### SELESAI (sisi backend)
- backend/db/schema.sql: 15 tabel (users, admins, lecturers, companies, jobs, job_majors, job_items, applications, application_history, recommendations, saved_jobs, notifications, user_schedules, files, password_resets). ERD di backend/docs/ERD.md (+ erd.mmd, tempel ke mermaid.live untuk PNG).
- Entitas perusahaan (companies) dan field uang saku (stipend_min/max) sudah ada di skema -> menutup 2 item "sengaja ditunda" sebelumnya di level DB (UI/filter frontend belum).
- backend/src: server.js, config, db, util (validasi), serialize (bentuk data = bentuk lama MI.*), mailer (SMTP; tanpa SMTP tautan reset dicetak ke konsol), middleware auth (cookie per peran mi_user/mi_admin/mi_lecturer + penjaga CSRF header X-Requested-With: magangin) & upload (cek magic bytes).
- Rute: auth (register/login/logout/forgot/reset/change-password, rate limit), public (GET /api/bootstrap?role=), user, admin (CRUD lowongan/dosen, ubah tahap + notifikasi, aksi massal, hapus user, akun admin), lecturer (tanggapi rekomendasi + surat PDF), files (unduh dengan cek hak akses).
- db/init.js (buat DB+tabel) dan db/seed.js (baca data/jobs.js apa adanya; akun demo di-hash bcrypt; uang saku diparse untuk 3 lowongan pertama, sisanya NULL karena datanya memang belum ada angkanya).
- backend/README.md: cara menjalankan, tabel keamanan, daftar endpoint, panduan deploy.

### BELUM DIUJI (penting)
- Lingkungan sesi ini tidak punya MySQL dan tidak ada internet (npm install tidak bisa) -> backend baru lolos node --check (sintaks) dan uji parsing seed; BELUM dijalankan end-to-end. Di komputer sendiri: npm install, db:init, db:seed, dev, lalu cek tiap endpoint.

### Rencana langkah berikutnya (frontend belum disambungkan)
1. js/api.js menggantikan isi storage.js: MI.ready = fetch /api/bootstrap; MI.* tetap sinkron membaca cache; tulis = kirim ke API lalu update cache. Header X-Requested-With: magangin + credentials: include. Pilih role per area (user/admin/lecturer).
2. Yang pasti perlu diubah di halaman (karena kini asinkron / server): auth-login, auth-register, auth-forgot (respons seragam, jangan "Email belum terdaftar"), halaman BARU pages/reset-password.html, profile.js (ganti sandi via API, foto/CV multipart, tidak ada lagi u.password), apply.js (multipart + cv tersimpan), recommend.js, admin-*.js (CRUD via API), dosen.js (respond multipart), google-auth.js (masih simulasi; Google nyata butuh OAuth Client ID).
3. ID lamaran/rekomendasi kini angka (dulu string "a"+timestamp) -> cek semua yang memakai id sebagai string/atribut data.
4. Cadangan/pulihkan JSON & reset data demo di admin/settings tidak relevan lagi dengan backend (hapus atau ganti).
5. Deploy: lihat backend/README.md. Frontend di domain beda -> COOKIE_SAMESITE=none + COOKIE_SECURE=true + HTTPS.
6. Tes Playwright untuk alur utama (login, cari/filter, lamar, status, admin ubah tahap, dosen tanggapi) setelah frontend tersambung.

### Cara lanjut di akun lain
Unggah zip proyek (magangin_7.zip) + point.md, lalu minta: "baca point.md lalu lanjutkan dari Update 7, langkah berikutnya nomor 1 (js/api.js)".

## Update 8 (panduan menjalankan lokal + hosting)
- Pengguna memakai XAMPP (hanya MySQL/MariaDB + phpMyAdmin; API tetap Node.js di port 3000; Apache tidak dipakai).
- Kode ditambah opsi hosting: DB_SSL=true (database cloud wajib SSL) dan DB_EXISTS=true (db:init tidak menjalankan CREATE DATABASE; database dibuat lewat panel hosting). Lihat backend/.env.example.
- Rencana deploy paling sederhana: SATU layanan Node yang menyajikan API + frontend (satu domain, cookie aman, tanpa masalah CORS) + database MySQL cloud terpisah. Start command: cd backend && npm start.
- PERINGATAN hosting: (1) folder uploads di Render/Railway gratis tidak persisten -> file hilang saat redeploy; solusi: disk persisten berbayar, hosting cPanel Node.js, atau pindah ke object storage. (2) Frontend BELUM tersambung ke API; deploy sekarang hanya menayangkan backend + frontend lama (localStorage). Langkah wajib berikutnya: js/api.js (Update 7 langkah 1).
- Status: menunggu hasil uji lokal pengguna (npm install, db:init, db:seed, dev).
