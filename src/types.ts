export type AppRoute =
  | 'dashboard'
  | 'buku_induk'
  | 'master_data'
  | 'import_export'
  | 'kartu_alumni'
  | 'tracer_study'
  | 'pengguna'
  | 'backup_restore'
  | 'audit_log'
  | 'pengaturan_lembaga'
  | 'undangan_alumni'
  | 'profil_saya';

export type UserRole =
  | 'Super Administrator'
  | 'Administrator'
  | 'Operator'
  | 'Alumni';

export type Gender = 'Laki-laki' | 'Perempuan';

export type TracerStatus =
  | 'Melanjutkan Kuliah'
  | 'Bekerja'
  | 'Berwirausaha'
  | 'Mengabdi di Masyarakat'
  | 'Melanjutkan Pendidikan Agama'
  | 'Belum Bekerja';

export interface EducationHistory {
  id: string;
  jenjang: string;
  institusi: string;
  prodi: string;
  tahunMasuk: string;
  tahunLulus: string;
}

export interface JobHistory {
  id: string;
  instansi: string;
  jabatan: string;
  bidang: string;
  kota: string;
  periode: string;
}

export interface AlumniRecord {
  id: string;
  // A. IDENTITAS PRIBADI
  nia: string; // Nomor Induk Alumni (auto: MI-YYYY-XXXX)
  nisSebelumnya: string;
  namaLengkap: string;
  namaPanggilan: string;
  jenisKelamin: Gender;
  tempatLahir: string;
  tanggalLahir: string; // YYYY-MM-DD
  agama: string;
  alamatLengkap: string;
  desaKelurahan: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  kodePos: string;
  noWhatsapp: string;
  email: string;
  fotoUrl?: string;
  warnaMonogram: string;

  // B. DATA PENDIDIKAN DI PESANTREN
  tahunMasukPesantren: number;
  tahunKeluarPesantren: number;
  angkatan: string;
  jenjangPesantren: string;
  programPendidikan: string;
  asalSekolah: string;
  noIjazah: string;
  tahunKelulusan: number;
  catatanKhususPesantren: string;

  // C. DATA KELUARGA
  namaAyah: string;
  namaIbu: string;
  pekerjaanAyah: string;
  pekerjaanIbu: string;
  alamatOrangTua: string;
  noWhatsappOrangTua: string;

  // D. DATA PENDIDIKAN SETELAH PESANTREN
  pendidikanTerakhir: string;
  namaPerguruanTinggi: string;
  programStudi: string;
  tahunMasukLanjut: string;
  tahunLulusLanjut: string;
  riwayatPendidikan: EducationHistory[];

  // E. DATA PEKERJAAN & TRACER STUDY
  statusAlumni: TracerStatus;
  statusPekerjaan: string;
  namaInstansi: string;
  jabatan: string;
  bidangPekerjaan: string;
  alamatTempatKerja: string;
  kotaTempatKerja: string;
  riwayatPekerjaan: JobHistory[];

  // F. DATA TAMBAHAN
  statusPernikahan: string;
  riwayatOrganisasi: string;
  prestasi: string;
  keterampilan: string;
  aktivitasSosial: string;
  catatanAlumni: string;

  statusVerifikasi: 'Terverifikasi' | 'Menunggu';
  createdAt: string;
  updatedAt: string;
}

export interface MasterItem {
  id: string;
  kode: string;
  nama: string;
  parent?: string; // e.g., Provinsi name for Kabupaten/Kota
  keterangan?: string;
}

export interface MasterDataStore {
  angkatan: MasterItem[];
  tahunMasuk: MasterItem[];
  tahunLulus: MasterItem[];
  jenjangPendidikan: MasterItem[];
  programPendidikan: MasterItem[];
  pekerjaan: MasterItem[];
  provinsi: MasterItem[];
  kabupatenKota: MasterItem[];
  statusAlumni: MasterItem[];
}

export type MasterCategoryKey = keyof MasterDataStore;

export interface AppUser {
  id: string;
  username: string;
  nama: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  aktif: boolean;
  alumniId?: string; // linked if role === 'Alumni'
  lastLogin?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  waktu: string; // ISO datetime
  actorNama: string;
  actorRole: UserRole;
  aksi: 'LOGIN' | 'TAMBAH' | 'UBAH' | 'HAPUS' | 'IMPORT' | 'EXPORT' | 'BACKUP' | 'RESTORE' | 'VERIFIKASI';
  modul: string;
  deskripsi: string;
}

export interface BackupEntry {
  id: string;
  namaFile: string;
  tanggal: string;
  actorNama: string;
  jumlahAlumni: number;
  ukuranKb: number;
}

export interface InstitutionSettings {
  namaYayasan: string;
  namaLembaga: string;
  namaSingkat: string;
  tagline: string;
  nspp: string;
  alamat: string;
  kabupatenKota: string;
  provinsi: string;
  kodePos: string;
  telepon: string;
  email: string;
  website: string;
  jabatanPenandatangan: string;
  namaPenandatangan: string;
  niyPenandatangan: string;
  kotaCetak: string;
  logoUrl?: string;
}

export interface InvitationConfig {
  judulAcara: string;
  nomorSurat: string;
  lampiran: string;
  perihal: string;
  tanggalSurat: string;
  sapaanTujuan: string;
  hariTanggalAcara: string;
  waktuAcara: string;
  tempatAcara: string;
  agenda: string;
  penutup: string;
  gunakanPanitiaKustom: boolean;
  jabatanPanitia: string;
  namaPanitia: string;
  kontakPanitia: string;
  tampilkanQr: boolean;
  tampilkanAlamatTujuan: boolean;
}

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'error';
}
