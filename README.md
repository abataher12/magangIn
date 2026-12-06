# MagangIn

Website platform magang (HTML5, CSS3, Vanilla JS, Bootstrap 5.3.3, ikon Lucide, font Poppins).
Buka `index.html` (otomatis ke `pages/home.html`). Perlu internet untuk CDN Bootstrap/Lucide/Google Fonts.

## Akun demo
Email `ahmad@gmail.com` · Kata sandi `12345678` (punya 3 lamaran contoh: Diproses, Diterima, Ditolak).
Bisa juga daftar akun baru, atau lewat tombol Google di halaman Daftar (simulasi).

## Panel Admin
Buka `admin/login.html` (atau tautan "Admin" di footer). Akun demo: `admin@magangin.id` / `admin123` (ubah di Pengaturan).
- Dashboard: statistik, grafik lamaran 7 hari, status lamaran, lowongan terpopuler, deadline terdekat
- Lowongan: tambah / ubah / duplikat / hapus, tayang-sembunyikan, cari & filter
- Lamaran: ubah status (mahasiswa mendapat notifikasi saat membuka situs), detail, hapus, ekspor CSV
- Pengguna: detail + riwayat lamaran, hapus, ekspor CSV
- Rekomendasi: kelola permintaan rekomendasi dosen
- Pengaturan: akun admin, cadangan/pulihkan JSON, reset data demo
Data lowongan hasil edit admin disimpan di localStorage dan menimpa `data/jobs.js`.

## Portal Dosen (`dosen/login.html`)
Akun demo: `rina@kampus.ac.id` (juga budi@, dewi@, anita@, hendra@kampus.ac.id) / `dosen123`.
Dosen melihat permintaan rekomendasi yang ditujukan kepadanya, menyetujui/menolak, memberi pesan, dan mengunggah surat PDF (maks. 700KB).
Hasilnya muncul di notifikasi (lonceng) dan halaman Status mahasiswa. Akun dosen dikelola admin (Admin > Dosen).

## Fitur versi 3
Kecocokan jadwal (Cocok/Bentrok, jam kerja per lowongan bisa diatur admin), pusat notifikasi (lonceng), timeline status
(Dikirim > Ditinjau > Wawancara > Hasil), profil lengkap (foto, CV tersimpan, jadwal kuliah, indikator kelengkapan),
pencarian global di navbar, aksi massal ubah tahap lamaran, grafik pelamar per jurusan, SEO dasar (meta & Open Graph).

## Struktur
- `pages/`  login, register, forgot-password, home, about, jobs, job-detail, apply, status, profile
- `css/`    base, components, auth, home, about, jobs, detail, apply, status, profile
- `js/`     storage (localStorage + auth), components, recommend, google-auth, + 1 file per halaman
- `data/`   jobs.js (12 lowongan), lecturers.js (daftar dosen)
- `admin/`  login, dashboard, lowongan, lamaran, pengguna, rekomendasi, pengaturan (css/admin.css, js/admin*.js)
- `assets/` img (logo, avatar, ikon dari PDF Figma)

## Fitur
Login/register/lupa sandi/Google · pencarian & filter lowongan (fleksibilitas, tipe, urut deadline, jurusan) + pagination ·
detail lowongan · minta rekomendasi dosen · form lamaran (upload CV/portofolio drag&drop, jadwal upload/Google Calendar/manual,
surat rekomendasi, konfirmasi) · status lamaran dengan tab & ringkasan · profil (data diri, ganti password, 2FA, riwayat, keluar).
Semua data tersimpan di localStorage (prefix `magangin:`). Hapus lewat DevTools > Application untuk reset.

## Tambahan (versi 2)
Simpan lowongan (ikon hati + filter "Tersimpan"), badge "Ditutup / X hari lagi", skeleton loading, "Lowongan Terbaru" di beranda,
tombol kembali ke atas, halaman 404, deadline demo bergulir otomatis (tidak pernah kedaluwarsa), tombol lamar dinonaktifkan jika ditutup.

## Catatan
- Teks typo dari desain dipertahankan: "Menampilakan", "keamanaan & Password", "Tidak punyai akun?", "Desaigner", "sinkroninasi".
  Edit di file terkait kalau mau dibetulkan.
- Lowongan 1-3 sesuai desain; lowongan 4-12 adalah data simulasi tambahan.

## Backend (versi 4)
Folder `backend/` berisi REST API Node.js + Express + MySQL (sandi bcrypt, sesi cookie httpOnly, unggah file, email reset sandi). Lihat `backend/README.md` dan ERD di `backend/docs/ERD.md`. Frontend belum tersambung ke API (masih memakai `js/storage.js`/localStorage) — lihat `point.md` Update 7.
