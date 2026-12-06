# MagangIn Backend (Node.js + Express + MySQL)

REST API pengganti `localStorage`. Frontend di folder induk tetap HTML/CSS/JS vanilla.

## Menjalankan (development)
```bash
cd backend
npm install
cp .env.example .env        # isi DB_PASSWORD dan JWT_SECRET (acak, >= 32 karakter)
npm run db:init             # buat database + tabel
npm run db:seed             # isi data demo (sandi di-hash bcrypt)
npm run dev                 # http://localhost:3000  (juga menyajikan frontend)
```
Akun demo (hanya development): `ahmad@gmail.com / 12345678`, `admin@magangin.id / admin123`, `rina@kampus.ac.id / dosen123`.
**Ganti/hapus akun demo sebelum deploy sungguhan.**

## Keamanan yang sudah diterapkan
| Hal | Cara |
|---|---|
| Sandi | bcrypt (bcryptjs, cost 12), min 8 / maks 72 karakter, divalidasi di server |
| Sesi | JWT di cookie `httpOnly` (satu cookie per peran: `mi_user`, `mi_admin`, `mi_lecturer`), 7 hari |
| CSRF | semua POST/PUT/PATCH/DELETE wajib header `X-Requested-With: magangin` + CORS dibatasi `CORS_ORIGINS` |
| Brute force | rate limit login (20/15 mnt), lupa/reset sandi (5/jam) |
| User enumeration | login & lupa sandi memberi respons sama untuk email ada/tidak; waktu bcrypt disamakan |
| SQL injection | semua query berparameter (`?`) |
| Unggahan | cek isi file (magic bytes), bukan hanya mime; nama acak di disk; batas ukuran; diunduh lewat `/api/files/:id` dengan cek hak akses |
| Reset sandi | token acak 32 byte, hanya hash-nya di DB, berlaku 30 menit, sekali pakai |
| Header | helmet; pesan error 500 tidak membocorkan detail |
| Hak akses | admin/dosen/mahasiswa dipisah; dosen hanya melihat permintaan miliknya; file hanya untuk pihak berhak |

## Endpoint ringkas
- `GET /api/bootstrap?role=user|admin|lecturer` — semua data yang boleh dilihat peran itu (untuk cache frontend)
- `POST /api/auth/register | login | logout | forgot | reset | change-password`
- Mahasiswa: `PATCH /api/me`, `PUT /api/me/schedule`, `POST /api/me/photo|cv`, `POST /api/saved/:jobId`, `POST /api/applications` (multipart), `POST /api/recommendations`, `POST /api/notifications/read-all`, `DELETE /api/notifications`
- Admin: `/api/admin/jobs`, `/applications` (+`/bulk`), `/users/:id`, `/recommendations/:id`, `/lecturers`, `/account`
- Dosen: `POST /api/lecturer/recommendations/:id/respond` (multipart)
- Berkas: `GET /api/files/:id`

## Deploy
- **Database**: Aiven / Railway / TiDB Cloud / PlanetScale-kompatibel (MySQL). Jalankan `npm run db:init`.
- **API**: Render / Railway / Fly.io (set env dari `.env.example`, `NODE_ENV=production`). Folder `UPLOAD_DIR` harus disk persisten (atau pindah ke object storage).
- **Frontend** di domain berbeda (Netlify/Vercel/GitHub Pages): set `CORS_ORIGINS` = domain frontend, `COOKIE_SAMESITE=none`, `COOKIE_SECURE=true`, dan API wajib HTTPS.
