export function generateMySQLSchema(): string {
  return `-- =====================================================================
-- DATABASE : BUKU INDUK DIGITAL ALUMNI
-- LEMBAGA  : PONDOK PESANTREN MIFTAHUL IHSAN
-- DOMAIN   : alumni.miftahulihsan.sch.id
-- ENGINE   : MySQL 5.7+ / MariaDB 10.3+ (Siap Hosting cPanel phpMyAdmin)
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS master_angkatan (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(20) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  keterangan VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS master_jenjang_pendidikan (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(20) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS master_program_pendidikan (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(20) NOT NULL UNIQUE,
  nama VARCHAR(120) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS master_pekerjaan (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(20) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS master_provinsi (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(10) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS master_kabupaten (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  provinsi_id INT UNSIGNED NOT NULL,
  kode VARCHAR(15) NOT NULL UNIQUE,
  nama VARCHAR(120) NOT NULL,
  CONSTRAINT fk_kab_provinsi FOREIGN KEY (provinsi_id) REFERENCES master_provinsi(id) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS master_status_alumni (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(20) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS alumni (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nia VARCHAR(30) NOT NULL UNIQUE COMMENT 'Nomor Induk Alumni otomatis',
  nis_sebelumnya VARCHAR(30) NULL,
  nama_lengkap VARCHAR(150) NOT NULL,
  nama_panggilan VARCHAR(60) NULL,
  jenis_kelamin ENUM('Laki-laki','Perempuan') NOT NULL,
  tempat_lahir VARCHAR(80) NOT NULL,
  tanggal_lahir DATE NULL,
  agama VARCHAR(30) NOT NULL DEFAULT 'Islam',
  alamat_lengkap TEXT NULL,
  desa_kelurahan VARCHAR(100) NULL,
  kecamatan VARCHAR(100) NULL,
  kabupaten_id INT UNSIGNED NULL,
  provinsi_id INT UNSIGNED NULL,
  kode_pos VARCHAR(10) NULL,
  no_whatsapp VARCHAR(25) NULL,
  email VARCHAR(120) NULL,
  foto_path VARCHAR(255) NULL,

  tahun_masuk_pesantren YEAR NOT NULL,
  tahun_keluar_pesantren YEAR NOT NULL,
  tahun_kelulusan YEAR NOT NULL,
  angkatan_id INT UNSIGNED NULL,
  jenjang_id INT UNSIGNED NULL,
  program_id INT UNSIGNED NULL,
  asal_sekolah VARCHAR(150) NULL,
  no_ijazah VARCHAR(80) NULL,
  catatan_khusus_pesantren TEXT NULL,

  status_alumni_id INT UNSIGNED NULL,
  pendidikan_terakhir VARCHAR(60) NULL,
  perguruan_tinggi VARCHAR(150) NULL,
  program_studi VARCHAR(120) NULL,
  tahun_masuk_lanjut VARCHAR(10) NULL,
  tahun_lulus_lanjut VARCHAR(10) NULL,

  status_pekerjaan VARCHAR(80) NULL,
  nama_instansi VARCHAR(150) NULL,
  jabatan VARCHAR(120) NULL,
  pekerjaan_id INT UNSIGNED NULL,
  alamat_tempat_kerja VARCHAR(255) NULL,
  kota_tempat_kerja VARCHAR(100) NULL,

  status_pernikahan VARCHAR(40) NULL,
  riwayat_organisasi TEXT NULL,
  prestasi TEXT NULL,
  keterampilan TEXT NULL,
  aktivitas_sosial TEXT NULL,
  catatan_alumni TEXT NULL,

  status_verifikasi ENUM('Terverifikasi','Menunggu') NOT NULL DEFAULT 'Terverifikasi',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_nama (nama_lengkap),
  INDEX idx_lulus (tahun_kelulusan),
  INDEX idx_nis (nis_sebelumnya),
  CONSTRAINT fk_alm_angkatan FOREIGN KEY (angkatan_id) REFERENCES master_angkatan(id) ON DELETE SET NULL,
  CONSTRAINT fk_alm_jenjang FOREIGN KEY (jenjang_id) REFERENCES master_jenjang_pendidikan(id) ON DELETE SET NULL,
  CONSTRAINT fk_alm_program FOREIGN KEY (program_id) REFERENCES master_program_pendidikan(id) ON DELETE SET NULL,
  CONSTRAINT fk_alm_pekerjaan FOREIGN KEY (pekerjaan_id) REFERENCES master_pekerjaan(id) ON DELETE SET NULL,
  CONSTRAINT fk_alm_status FOREIGN KEY (status_alumni_id) REFERENCES master_status_alumni(id) ON DELETE SET NULL,
  CONSTRAINT fk_alm_provinsi FOREIGN KEY (provinsi_id) REFERENCES master_provinsi(id) ON DELETE SET NULL,
  CONSTRAINT fk_alm_kabupaten FOREIGN KEY (kabupaten_id) REFERENCES master_kabupaten(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS alumni_keluarga (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  alumni_id BIGINT UNSIGNED NOT NULL UNIQUE,
  nama_ayah VARCHAR(150) NULL,
  nama_ibu VARCHAR(150) NULL,
  pekerjaan_ayah VARCHAR(100) NULL,
  pekerjaan_ibu VARCHAR(100) NULL,
  alamat_orang_tua TEXT NULL,
  no_whatsapp_orang_tua VARCHAR(25) NULL,
  CONSTRAINT fk_kel_alumni FOREIGN KEY (alumni_id) REFERENCES alumni(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tracer_riwayat_pendidikan (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  alumni_id BIGINT UNSIGNED NOT NULL,
  jenjang VARCHAR(60) NOT NULL,
  institusi VARCHAR(150) NOT NULL,
  prodi VARCHAR(120) NULL,
  tahun_masuk VARCHAR(10) NULL,
  tahun_lulus VARCHAR(10) NULL,
  CONSTRAINT fk_rpend_alumni FOREIGN KEY (alumni_id) REFERENCES alumni(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tracer_riwayat_pekerjaan (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  alumni_id BIGINT UNSIGNED NOT NULL,
  instansi VARCHAR(150) NOT NULL,
  jabatan VARCHAR(120) NOT NULL,
  bidang VARCHAR(100) NULL,
  kota VARCHAR(100) NULL,
  periode VARCHAR(60) NULL,
  CONSTRAINT fk_rkerja_alumni FOREIGN KEY (alumni_id) REFERENCES alumni(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  nama VARCHAR(150) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL COMMENT 'password_hash PHP PASSWORD_BCRYPT/ARGON2ID',
  role ENUM('Super Administrator','Administrator','Operator','Alumni') NOT NULL,
  alumni_id BIGINT UNSIGNED NULL,
  aktif TINYINT(1) NOT NULL DEFAULT 1,
  last_login DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_alumni FOREIGN KEY (alumni_id) REFERENCES alumni(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NULL,
  actor_nama VARCHAR(150) NOT NULL,
  actor_role VARCHAR(50) NOT NULL,
  aksi VARCHAR(30) NOT NULL,
  modul VARCHAR(60) NOT NULL,
  deskripsi TEXT NOT NULL,
  ip_address VARCHAR(45) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_time (created_at),
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS backup_logs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama_file VARCHAR(180) NOT NULL,
  ukuran_kb INT UNSIGNED NOT NULL DEFAULT 0,
  jumlah_alumni INT UNSIGNED NOT NULL DEFAULT 0,
  created_by VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
`;
}

export function generatePHPPdoStarter(): string {
  return `<?php
/**
 * Konfigurasi Database PDO & Keamanan Dasar
 * Buku Induk Digital Alumni - Pondok Pesantren Miftahul Ihsan
 * Siap diinstal pada hosting cPanel (PHP 8.0+ / MySQL 5.7+)
 */
declare(strict_types=1);

session_set_cookie_params([
    'lifetime' => 0,
    'path'     => '/',
    'secure'   => isset($_SERVER['HTTPS']),
    'httponly' => true,
    'samesite' => 'Lax',
]);
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

const DB_HOST = 'localhost';
const DB_NAME = 'cpuser_miftahulihsan_alumni';
const DB_USER = 'cpuser_dbuser';
const DB_PASS = 'GANTI_DENGAN_PASSWORD_DB_CPANEL';

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    }
    return $pdo;
}

function csrf_token(): string {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verify_csrf(?string $token): bool {
    return is_string($token) && hash_equals($_SESSION['csrf_token'] ?? '', $token);
}

function e(?string $value): string {
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}
`;
}

export function downloadTextFile(content: string, filename: string, mime = 'text/plain'): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
