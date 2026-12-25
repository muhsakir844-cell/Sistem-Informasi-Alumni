import * as XLSX from 'xlsx';
import { AlumniRecord, Gender, TracerStatus } from '../types';
import { generateAutoNIA, generateId, MONOGRAM_COLORS } from './security';

export const EXCEL_HEADERS = [
  'NIA',
  'NIS_Sebelumnya',
  'Nama_Lengkap',
  'Nama_Panggilan',
  'Jenis_Kelamin',
  'Tempat_Lahir',
  'Tanggal_Lahir',
  'Agama',
  'Alamat_Lengkap',
  'Desa_Kelurahan',
  'Kecamatan',
  'Kabupaten',
  'Provinsi',
  'Kode_Pos',
  'No_WhatsApp',
  'Email',
  'Tahun_Masuk_Pesantren',
  'Tahun_Keluar_Pesantren',
  'Angkatan',
  'Jenjang_Pesantren',
  'Program_Pendidikan',
  'Asal_Sekolah',
  'No_Ijazah',
  'Tahun_Kelulusan',
  'Catatan_Khusus_Pesantren',
  'Nama_Ayah',
  'Nama_Ibu',
  'Pekerjaan_Ayah',
  'Pekerjaan_Ibu',
  'Alamat_Orang_Tua',
  'No_WhatsApp_Orang_Tua',
  'Pendidikan_Terakhir',
  'Perguruan_Tinggi',
  'Program_Studi',
  'Tahun_Masuk_Lanjut',
  'Tahun_Lulus_Lanjut',
  'Status_Alumni',
  'Status_Pekerjaan',
  'Nama_Instansi',
  'Jabatan',
  'Bidang_Pekerjaan',
  'Alamat_Tempat_Kerja',
  'Kota_Tempat_Kerja',
  'Status_Pernikahan',
  'Riwayat_Organisasi',
  'Prestasi',
  'Keterampilan',
  'Aktivitas_Sosial',
  'Catatan_Alumni',
];

function recordToRow(a: AlumniRecord): Record<string, string | number> {
  return {
    NIA: a.nia,
    NIS_Sebelumnya: a.nisSebelumnya,
    Nama_Lengkap: a.namaLengkap,
    Nama_Panggilan: a.namaPanggilan,
    Jenis_Kelamin: a.jenisKelamin,
    Tempat_Lahir: a.tempatLahir,
    Tanggal_Lahir: a.tanggalLahir,
    Agama: a.agama,
    Alamat_Lengkap: a.alamatLengkap,
    Desa_Kelurahan: a.desaKelurahan,
    Kecamatan: a.kecamatan,
    Kabupaten: a.kabupaten,
    Provinsi: a.provinsi,
    Kode_Pos: a.kodePos,
    No_WhatsApp: a.noWhatsapp,
    Email: a.email,
    Tahun_Masuk_Pesantren: a.tahunMasukPesantren,
    Tahun_Keluar_Pesantren: a.tahunKeluarPesantren,
    Angkatan: a.angkatan,
    Jenjang_Pesantren: a.jenjangPesantren,
    Program_Pendidikan: a.programPendidikan,
    Asal_Sekolah: a.asalSekolah,
    No_Ijazah: a.noIjazah,
    Tahun_Kelulusan: a.tahunKelulusan,
    Catatan_Khusus_Pesantren: a.catatanKhususPesantren,
    Nama_Ayah: a.namaAyah,
    Nama_Ibu: a.namaIbu,
    Pekerjaan_Ayah: a.pekerjaanAyah,
    Pekerjaan_Ibu: a.pekerjaanIbu,
    Alamat_Orang_Tua: a.alamatOrangTua,
    No_WhatsApp_Orang_Tua: a.noWhatsappOrangTua,
    Pendidikan_Terakhir: a.pendidikanTerakhir,
    Perguruan_Tinggi: a.namaPerguruanTinggi,
    Program_Studi: a.programStudi,
    Tahun_Masuk_Lanjut: a.tahunMasukLanjut,
    Tahun_Lulus_Lanjut: a.tahunLulusLanjut,
    Status_Alumni: a.statusAlumni,
    Status_Pekerjaan: a.statusPekerjaan,
    Nama_Instansi: a.namaInstansi,
    Jabatan: a.jabatan,
    Bidang_Pekerjaan: a.bidangPekerjaan,
    Alamat_Tempat_Kerja: a.alamatTempatKerja,
    Kota_Tempat_Kerja: a.kotaTempatKerja,
    Status_Pernikahan: a.statusPernikahan,
    Riwayat_Organisasi: a.riwayatOrganisasi,
    Prestasi: a.prestasi,
    Keterampilan: a.keterampilan,
    Aktivitas_Sosial: a.aktivitasSosial,
    Catatan_Alumni: a.catatanAlumni,
  };
}

export function downloadExcelTemplate(): void {
  const sampleRow: Record<string, string | number> = {
    NIA: '',
    NIS_Sebelumnya: '19.01.045',
    Nama_Lengkap: 'Contoh: Ahmad Zaki Mubarok, S.Pd.',
    Nama_Panggilan: 'Zaki',
    Jenis_Kelamin: 'Laki-laki',
    Tempat_Lahir: 'Kudus',
    Tanggal_Lahir: '2001-04-12',
    Agama: 'Islam',
    Alamat_Lengkap: 'Jl. Melati No. 12 RT 02/03',
    Desa_Kelurahan: 'Kaliputu',
    Kecamatan: 'Kota',
    Kabupaten: 'Kab. Kudus',
    Provinsi: 'Jawa Tengah',
    Kode_Pos: '59312',
    No_WhatsApp: '081234567890',
    Email: 'zaki@contoh.sch.id',
    Tahun_Masuk_Pesantren: 2013,
    Tahun_Keluar_Pesantren: 2019,
    Angkatan: 'Angkatan 35',
    Jenjang_Pesantren: 'Madrasah Aliyah (MA)',
    Program_Pendidikan: 'Reguler & Kitab Kuning',
    Asal_Sekolah: 'MTs NU Kudus',
    No_Ijazah: 'SYH/MA/2019/045',
    Tahun_Kelulusan: 2019,
    Catatan_Khusus_Pesantren: 'Pengurus Organisasi Santri',
    Nama_Ayah: 'H. Abdul Malik',
    Nama_Ibu: 'Hj. Rohmah',
    Pekerjaan_Ayah: 'Wiraswasta',
    Pekerjaan_Ibu: 'Ibu Rumah Tangga',
    Alamat_Orang_Tua: 'Jl. Melati No. 12 Kudus',
    No_WhatsApp_Orang_Tua: '081300001111',
    Pendidikan_Terakhir: 'S1',
    Perguruan_Tinggi: 'UIN Walisongo Semarang',
    Program_Studi: 'Pendidikan Agama Islam',
    Tahun_Masuk_Lanjut: '2019',
    Tahun_Lulus_Lanjut: '2023',
    Status_Alumni: 'Bekerja',
    Status_Pekerjaan: 'Pegawai Tetap',
    Nama_Instansi: 'MA Al-Hikmah',
    Jabatan: 'Guru Fiqh',
    Bidang_Pekerjaan: 'Pendidikan',
    Alamat_Tempat_Kerja: 'Semarang',
    Kota_Tempat_Kerja: 'Kota Semarang',
    Status_Pernikahan: 'Belum Menikah',
    Riwayat_Organisasi: 'OSPM, PMII',
    Prestasi: 'Juara 1 Musabaqah Qiraatil Kutub',
    Keterampilan: 'Bahasa Arab, Administrasi Sekolah',
    Aktivitas_Sosial: 'Pembina Remaja Masjid',
    Catatan_Alumni: 'Siap membantu kegiatan reuni.',
  };

  const ws = XLSX.utils.json_to_sheet([sampleRow], { header: EXCEL_HEADERS });
  ws['!cols'] = EXCEL_HEADERS.map((h) => ({ wch: Math.max(16, h.length + 4) }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template_Import_Alumni');
  XLSX.writeFile(wb, 'Template_Buku_Induk_Alumni_Miftahul_Ihsan.xlsx');
}

export function exportAlumniToExcel(records: AlumniRecord[], fileName: string): void {
  const rows = records.map(recordToRow);
  const ws = XLSX.utils.json_to_sheet(rows, { header: EXCEL_HEADERS });
  ws['!cols'] = EXCEL_HEADERS.map((h) => ({ wch: Math.max(15, h.length + 3) }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Buku_Induk_Alumni');
  XLSX.writeFile(wb, fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`);
}

export function exportTracerStudyToExcel(records: AlumniRecord[], fileName: string): void {
  const rows = records.map((a) => ({
    NIA: a.nia,
    Nama_Lengkap: a.namaLengkap,
    Angkatan: a.angkatan,
    Tahun_Kelulusan: a.tahunKelulusan,
    Status_Tracer: a.statusAlumni,
    Pendidikan_Terakhir: a.pendidikanTerakhir,
    Perguruan_Tinggi: a.namaPerguruanTinggi,
    Program_Studi: a.programStudi,
    Status_Pekerjaan: a.statusPekerjaan,
    Instansi: a.namaInstansi,
    Jabatan: a.jabatan,
    Bidang: a.bidangPekerjaan,
    Kota_Kerja: a.kotaTempatKerja,
    Riwayat_Perubahan_Kerja: a.riwayatPekerjaan
      .map((j) => `${j.jabatan} @ ${j.instansi} (${j.periode})`)
      .join(' | '),
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Laporan_Tracer_Study');
  XLSX.writeFile(wb, fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`);
}

export interface ImportPreviewRow {
  rowNum: number;
  status: 'valid' | 'duplicate' | 'error';
  reason?: string;
  record: AlumniRecord;
}

const VALID_TRACER: TracerStatus[] = [
  'Melanjutkan Kuliah',
  'Bekerja',
  'Berwirausaha',
  'Mengabdi di Masyarakat',
  'Melanjutkan Pendidikan Agama',
  'Belum Bekerja',
];

export async function parseAlumniImportFile(
  file: File,
  existing: AlumniRecord[]
): Promise<ImportPreviewRow[]> {
  const data = await file.arrayBuffer();
  const wb = XLSX.read(data, { type: 'array' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
  });

  const tempList = [...existing];
  const existingKeySet = new Set(
    existing.map((a) => `${a.namaLengkap.trim().toLowerCase()}|${a.tanggalLahir}`)
  );
  const existingNiaSet = new Set(existing.map((a) => a.nia.trim().toUpperCase()));
  const existingNisSet = new Set(
    existing.filter((a) => a.nisSebelumnya).map((a) => a.nisSebelumnya.trim().toUpperCase())
  );

  const preview: ImportPreviewRow[] = [];
  const now = new Date().toISOString();

  rawRows.forEach((raw, idx) => {
    const str = (key: string) => String(raw[key] ?? '').trim();
    const num = (key: string, fallback: number) => {
      const n = Number(raw[key]);
      return Number.isFinite(n) && n > 1950 && n < 2100 ? Math.round(n) : fallback;
    };

    const namaLengkap = str('Nama_Lengkap') || str('nama_lengkap') || str('Nama');
    const tahunKelulusan = num('Tahun_Kelulusan', num('Tahun_Keluar_Pesantren', 2022));
    const tahunMasukPesantren = num('Tahun_Masuk_Pesantren', Math.max(1980, tahunKelulusan - 6));
    const rawGender = (str('Jenis_Kelamin') || str('L/P')).toLowerCase();
    const jenisKelamin: Gender =
      rawGender === 'p' || rawGender.includes('perempuan') || rawGender.includes('putri')
        ? 'Perempuan'
        : 'Laki-laki';

    const rawNia = str('NIA').toUpperCase();
    const nia = rawNia || generateAutoNIA(tahunKelulusan, tempList);
    const nisSebelumnya = str('NIS_Sebelumnya');
    const tanggalLahir = str('Tanggal_Lahir');
    const rawStatus = str('Status_Alumni');
    const statusAlumni: TracerStatus = VALID_TRACER.includes(rawStatus as TracerStatus)
      ? (rawStatus as TracerStatus)
      : 'Bekerja';

    const record: AlumniRecord = {
      id: generateId('alm'),
      nia,
      nisSebelumnya,
      namaLengkap,
      namaPanggilan: str('Nama_Panggilan') || namaLengkap.split(' ')[0] || '-',
      jenisKelamin,
      tempatLahir: str('Tempat_Lahir') || '-',
      tanggalLahir,
      agama: str('Agama') || 'Islam',
      alamatLengkap: str('Alamat_Lengkap') || '-',
      desaKelurahan: str('Desa_Kelurahan') || '-',
      kecamatan: str('Kecamatan') || '-',
      kabupaten: str('Kabupaten') || '-',
      provinsi: str('Provinsi') || '-',
      kodePos: str('Kode_Pos') || '-',
      noWhatsapp: str('No_WhatsApp') || '-',
      email: str('Email') || '-',
      warnaMonogram: MONOGRAM_COLORS[idx % MONOGRAM_COLORS.length],
      tahunMasukPesantren,
      tahunKeluarPesantren: num('Tahun_Keluar_Pesantren', tahunKelulusan),
      angkatan: str('Angkatan') || `Angkatan ${Math.max(1, tahunKelulusan - 1984)}`,
      jenjangPesantren: str('Jenjang_Pesantren') || 'Madrasah Aliyah (MA)',
      programPendidikan: str('Program_Pendidikan') || 'Reguler',
      asalSekolah: str('Asal_Sekolah') || '-',
      noIjazah: str('No_Ijazah') || '-',
      tahunKelulusan,
      catatanKhususPesantren: str('Catatan_Khusus_Pesantren'),
      namaAyah: str('Nama_Ayah') || '-',
      namaIbu: str('Nama_Ibu') || '-',
      pekerjaanAyah: str('Pekerjaan_Ayah') || '-',
      pekerjaanIbu: str('Pekerjaan_Ibu') || '-',
      alamatOrangTua: str('Alamat_Orang_Tua') || '-',
      noWhatsappOrangTua: str('No_WhatsApp_Orang_Tua') || '-',
      pendidikanTerakhir: str('Pendidikan_Terakhir') || 'SMA/MA',
      namaPerguruanTinggi: str('Perguruan_Tinggi') || '-',
      programStudi: str('Program_Studi') || '-',
      tahunMasukLanjut: str('Tahun_Masuk_Lanjut'),
      tahunLulusLanjut: str('Tahun_Lulus_Lanjut'),
      riwayatPendidikan: [],
      statusAlumni,
      statusPekerjaan: str('Status_Pekerjaan') || '-',
      namaInstansi: str('Nama_Instansi') || '-',
      jabatan: str('Jabatan') || '-',
      bidangPekerjaan: str('Bidang_Pekerjaan') || '-',
      alamatTempatKerja: str('Alamat_Tempat_Kerja') || '-',
      kotaTempatKerja: str('Kota_Tempat_Kerja') || '-',
      riwayatPekerjaan: [],
      statusPernikahan: str('Status_Pernikahan') || 'Belum Menikah',
      riwayatOrganisasi: str('Riwayat_Organisasi'),
      prestasi: str('Prestasi'),
      keterampilan: str('Keterampilan'),
      aktivitasSosial: str('Aktivitas_Sosial'),
      catatanAlumni: str('Catatan_Alumni'),
      statusVerifikasi: 'Terverifikasi',
      createdAt: now,
      updatedAt: now,
    };

    const nameKey = `${namaLengkap.toLowerCase()}|${tanggalLahir}`;

    if (!namaLengkap || namaLengkap.length < 2) {
      preview.push({
        rowNum: idx + 2,
        status: 'error',
        reason: 'Nama lengkap kosong atau terlalu pendek.',
        record,
      });
    } else if (
      (rawNia && existingNiaSet.has(rawNia)) ||
      (nisSebelumnya && existingNisSet.has(nisSebelumnya.toUpperCase())) ||
      (tanggalLahir && existingKeySet.has(nameKey))
    ) {
      preview.push({
        rowNum: idx + 2,
        status: 'duplicate',
        reason: rawNia && existingNiaSet.has(rawNia)
          ? `NIA ${rawNia} sudah terdaftar`
          : nisSebelumnya && existingNisSet.has(nisSebelumnya.toUpperCase())
          ? `NIS ${nisSebelumnya} sudah terdaftar`
          : 'Kombinasi nama & tanggal lahir sudah ada',
        record,
      });
    } else {
      existingNiaSet.add(nia);
      if (nisSebelumnya) existingNisSet.add(nisSebelumnya.toUpperCase());
      if (tanggalLahir) existingKeySet.add(nameKey);
      tempList.push(record);
      preview.push({
        rowNum: idx + 2,
        status: 'valid',
        record,
      });
    }
  });

  return preview;
}
