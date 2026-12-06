# ERD MagangIn

Tempel blok di bawah ke https://mermaid.live untuk mengekspor PNG/SVG (untuk laporan).

```mermaid
erDiagram
  users ||--o{ user_schedules : "punya jadwal"
  users ||--o{ applications : "melamar"
  users ||--o{ recommendations : "meminta"
  users ||--o{ saved_jobs : "menyimpan"
  users ||--o{ notifications : "menerima"
  users ||--o{ password_resets : "reset sandi"
  users }o--o| files : "foto & CV"
  companies ||--o{ jobs : "memasang"
  jobs ||--o{ job_majors : "menerima jurusan"
  jobs ||--o{ job_items : "rincian"
  jobs ||--o{ applications : "dilamar"
  jobs ||--o{ recommendations : "untuk"
  jobs ||--o{ saved_jobs : "disimpan"
  applications ||--o{ application_history : "riwayat tahap"
  applications }o--o| files : "CV & portofolio"
  lecturers ||--o{ recommendations : "menanggapi"
  recommendations }o--o| files : "surat"

  users {
    int id PK
    varchar email UK
    varchar password_hash "bcrypt"
    varchar name
    varchar university
    varchar major
    int photo_file_id FK
    int cv_file_id FK
  }
  admins {
    int id PK
    varchar email UK
    varchar password_hash
  }
  lecturers {
    int id PK
    varchar email UK
    varchar password_hash
    varchar name
  }
  companies {
    int id PK
    varchar name UK
    varchar avatar
  }
  jobs {
    int id PK
    int company_id FK
    varchar title
    enum flex
    enum mode
    date deadline
    int stipend_min
    int stipend_max
  }
  applications {
    int id PK
    int user_id FK
    int job_id FK
    enum status
    enum stage
    int cv_file_id FK
  }
  recommendations {
    int id PK
    int user_id FK
    int job_id FK
    int lecturer_id FK
    enum status
    int letter_file_id FK
  }
  files {
    int id PK
    enum owner_type
    int owner_id
    enum kind
    varchar stored_name UK
  }
  saved_jobs {
    int user_id PK
    int job_id PK
  }
  notifications {
    int id PK
    int user_id FK
    varchar text
    tinyint is_read
  }
  user_schedules {
    int id PK
    int user_id FK
    enum day
    varchar time_range
  }
  job_majors {
    int job_id PK
    varchar major PK
  }
  job_items {
    int id PK
    int job_id FK
    enum kind
    varchar text
  }
  application_history {
    int id PK
    int application_id FK
    varchar label
    timestamp ts
  }
  password_resets {
    int id PK
    int user_id FK
    char token_hash
    datetime expires_at
  }
```

## Catatan desain
- **Normalisasi**: `companies` dipisah dari `jobs` (3NF); daftar jurusan/tanggung jawab/persyaratan/benefit dipisah ke `job_majors` & `job_items` (atribut multinilai).
- **Relasi M:N**: `users` ↔ `jobs` lewat `saved_jobs` (tersimpan) dan `applications` (lamaran, membawa atribut sendiri: status, tahap, berkas).
- **Riwayat tetap ada**: `applications.job_id` / `recommendations.job_id` memakai `ON DELETE SET NULL` agar lamaran lama tidak hilang saat lowongan dihapus.
- **Berkas**: satu tabel `files` (metadata); isi file di disk. `owner_type/owner_id` bersifat polimorfik (user atau dosen), sehingga tanpa FK; akses dicek di aplikasi.
- **Keamanan**: sandi hanya `password_hash` (bcrypt cost 12); token reset disimpan sebagai SHA-256, bukan token asli.
