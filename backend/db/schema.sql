-- MagangIn — skema MySQL 8 (utf8mb4). Jalankan: npm run db:init
CREATE DATABASE IF NOT EXISTS magangin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE magangin;

-- Berkas unggahan (metadata saja; isi file ada di folder UPLOAD_DIR)
CREATE TABLE IF NOT EXISTS files (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  owner_type   ENUM('user','lecturer') NOT NULL,
  owner_id     INT UNSIGNED NOT NULL,
  kind         ENUM('photo','cv','portfolio','letter') NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  stored_name  VARCHAR(80) NOT NULL UNIQUE,
  mime         VARCHAR(100) NOT NULL,
  size         INT UNSIGNED NOT NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_files_owner (owner_type, owner_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,            -- bcrypt, tidak pernah plaintext
  phone         VARCHAR(30)  NOT NULL DEFAULT '',
  semester      VARCHAR(4)   NOT NULL DEFAULT '',
  university    VARCHAR(120) NOT NULL DEFAULT '',
  major         VARCHAR(120) NOT NULL DEFAULT '',
  twofa         TINYINT(1)   NOT NULL DEFAULT 0,
  photo_file_id INT UNSIGNED NULL,
  cv_file_id    INT UNSIGNED NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_photo FOREIGN KEY (photo_file_id) REFERENCES files(id) ON DELETE SET NULL,
  CONSTRAINT fk_users_cv    FOREIGN KEY (cv_file_id)    REFERENCES files(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_schedules (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  day        ENUM('Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu') NOT NULL,
  time_range VARCHAR(11) NOT NULL,                 -- "08:00-10:00"
  name       VARCHAR(120) NOT NULL DEFAULT '',
  CONSTRAINT fk_sched_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admins (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(120) NOT NULL,
  email         VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS lecturers (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(160) NOT NULL,
  email         VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS companies (
  id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name   VARCHAR(160) NOT NULL UNIQUE,
  avatar VARCHAR(80)  NOT NULL DEFAULT 'avatar-uiux.png'
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS jobs (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  company_id  INT UNSIGNED NOT NULL,
  title       VARCHAR(160) NOT NULL,
  flex        ENUM('Fleksibel','Part Time','Full Time','Weekend') NOT NULL,
  mode        ENUM('Remote','Hybrid','Onsite') NOT NULL,
  location    VARCHAR(160) NOT NULL,
  deadline    DATE NOT NULL,
  about       TEXT NOT NULL,
  hidden      TINYINT(1) NOT NULL DEFAULT 0,
  work_days   VARCHAR(60) NULL,                    -- "Senin,Selasa,..." (null = default per fleksibilitas)
  work_start  CHAR(5) NULL,
  work_end    CHAR(5) NULL,
  stipend_min INT UNSIGNED NULL,                   -- rupiah/bulan (untuk filter uang saku)
  stipend_max INT UNSIGNED NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_jobs_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE RESTRICT,
  INDEX idx_jobs_deadline (deadline)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS job_majors (
  job_id INT UNSIGNED NOT NULL,
  major  VARCHAR(120) NOT NULL,
  PRIMARY KEY (job_id, major),
  CONSTRAINT fk_jm_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS job_items (
  id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  job_id   INT UNSIGNED NOT NULL,
  kind     ENUM('responsibility','requirement','benefit') NOT NULL,
  position SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  text     VARCHAR(400) NOT NULL,
  CONSTRAINT fk_ji_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  INDEX idx_ji_job (job_id, kind, position)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS applications (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id           INT UNSIGNED NOT NULL,
  job_id            INT UNSIGNED NULL,             -- NULL bila lowongan dihapus (riwayat tetap ada)
  status            ENUM('Diproses','Diterima','Ditolak') NOT NULL DEFAULT 'Diproses',
  stage             ENUM('Dikirim','Ditinjau','Wawancara','Diterima','Ditolak') NOT NULL DEFAULT 'Dikirim',
  recommendation    ENUM('Ya','Tidak') NOT NULL DEFAULT 'Tidak',
  cv_file_id        INT UNSIGNED NULL,
  portfolio_file_id INT UNSIGNED NULL,
  schedule_note     VARCHAR(160) NOT NULL DEFAULT '',
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_app_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_app_job  FOREIGN KEY (job_id)  REFERENCES jobs(id)  ON DELETE SET NULL,
  CONSTRAINT fk_app_cv   FOREIGN KEY (cv_file_id) REFERENCES files(id) ON DELETE SET NULL,
  CONSTRAINT fk_app_pf   FOREIGN KEY (portfolio_file_id) REFERENCES files(id) ON DELETE SET NULL,
  INDEX idx_app_user (user_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS application_history (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  application_id INT UNSIGNED NOT NULL,
  label          VARCHAR(20) NOT NULL,
  ts             TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_hist_app FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS recommendations (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id        INT UNSIGNED NOT NULL,
  job_id         INT UNSIGNED NULL,
  lecturer_id    INT UNSIGNED NULL,
  note           VARCHAR(500) NOT NULL DEFAULT '',
  status         ENUM('Menunggu','Disetujui','Ditolak') NOT NULL DEFAULT 'Menunggu',
  reply          VARCHAR(500) NOT NULL DEFAULT '',
  letter_file_id INT UNSIGNED NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  responded_at   TIMESTAMP NULL,
  CONSTRAINT fk_rec_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_rec_job  FOREIGN KEY (job_id)  REFERENCES jobs(id) ON DELETE SET NULL,
  CONSTRAINT fk_rec_lec  FOREIGN KEY (lecturer_id) REFERENCES lecturers(id) ON DELETE SET NULL,
  CONSTRAINT fk_rec_file FOREIGN KEY (letter_file_id) REFERENCES files(id) ON DELETE SET NULL,
  INDEX idx_rec_lec (lecturer_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS saved_jobs (
  user_id INT UNSIGNED NOT NULL,
  job_id  INT UNSIGNED NOT NULL,
  saved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, job_id),
  CONSTRAINT fk_sv_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_sv_job  FOREIGN KEY (job_id)  REFERENCES jobs(id)  ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  text       VARCHAR(400) NOT NULL,
  link       VARCHAR(120) NOT NULL DEFAULT '',
  kind       ENUM('info','success','error') NOT NULL DEFAULT 'info',
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_nt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_nt_user (user_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS password_resets (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,                    -- SHA-256 dari token; token asli hanya ada di email
  expires_at DATETIME NOT NULL,
  used_at    DATETIME NULL,
  CONSTRAINT fk_pr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_pr_token (token_hash)
) ENGINE=InnoDB;
