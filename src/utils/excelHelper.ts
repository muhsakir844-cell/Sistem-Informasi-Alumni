import * as XLSX from 'xlsx';
import { AlumniRecord, Gender, TracerStatus } from '../types';
import { generateAutoNIA, MONOGRAM_COLORS } from './security';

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
    Nama_Lengkap: 'Ahmad Zaki Mubarok, S.Pd.',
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
    Angkatan: 'Angkatan 35 (2019)',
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

  // Force phone number cells in sample row to text type so Excel preserves leading zero
  const waColIdx = EXCEL_HEADERS.indexOf('No_WhatsApp');
  const waOrtuColIdx = EXCEL_HEADERS.indexOf('No_WhatsApp_Orang_Tua');
  if (waColIdx >= 0) {
    const addr = XLSX.utils.encode_cell({ r: 1, c: waColIdx });
    if (ws[addr]) {
      ws[addr].t = 's';
      ws[addr].z = '@';
    }
  }
  if (waOrtuColIdx >= 0) {
    const addr = XLSX.utils.encode_cell({ r: 1, c: waOrtuColIdx });
    if (ws[addr]) {
      ws[addr].t = 's';
      ws[addr].z = '@';
    }
  }

  const guideRows = [
    { Kolom: 'NIA', Keterangan: 'Kosongkan agar sistem membuat Nomor Induk Alumni otomatis (contoh: MI-2024-0001).' },
    { Kolom: 'Nama_Lengkap', Keterangan: 'WAJIB diisi. Minimal 2 karakter.' },
    { Kolom: 'Jenis_Kelamin', Keterangan: 'Isi "Laki-laki" / "L" atau "Perempuan" / "P".' },
    { Kolom: 'Tanggal_Lahir', Keterangan: 'Disarankan format YYYY-MM-DD (misal 2001-04-12) atau DD/MM/YYYY.' },
    { Kolom: 'Tahun_Kelulusan', Keterangan: 'Isi 4 digit tahun (misal 2019). Jika kosong, otomatis mengikuti Tahun_Keluar_Pesantren.' },
    { Kolom: 'No_WhatsApp', Keterangan: 'Awali tanda petik satu atau format Text agar angka 0 di depan tidak hilang.' },
    { Kolom: 'Status_Alumni', Keterangan: 'Pilihan: Melanjutkan Kuliah, Bekerja, Berwirausaha, Mengabdi di Masyarakat, Melanjutkan Pendidikan Agama, Belum Bekerja.' },
    { Kolom: 'Catatan', Keterangan: 'Hapus atau timpa baris contoh di Sheet 1 sebelum mengimpor data asli. Jangan ubah posisi/nama baris header.' },
  ];
  const wsGuide = XLSX.utils.json_to_sheet(guideRows);
  wsGuide['!cols'] = [{ wch: 24 }, { wch: 80 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template_Import_Alumni');
  XLSX.utils.book_append_sheet(wb, wsGuide, 'Petunjuk_Pengisian');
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

function normalizeKey(key: string): string {
  return key
    .replace(/^\uFEFF/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function normalizePhone(val: unknown): string {
  if (val === null || val === undefined) return '';
  let s = String(val).trim();
  if (!s || s === '-') return '';
  // If Excel saved numeric phone losing leading zero (e.g. 81234567890)
  if (/^8\d{7,13}$/.test(s)) {
    s = `0${s}`;
  }
  return s;
}

function normalizeDateCell(val: unknown): string {
  if (val === null || val === undefined || val === '') return '';
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  if (typeof val === 'number' && val > 1000 && val < 80000) {
    const parsed = XLSX.SSF.parse_date_code(val);
    if (parsed && parsed.y > 1900 && parsed.y < 2100) {
      return `${parsed.y}-${String(parsed.m).padStart(2, '0')}-${String(parsed.d).padStart(2, '0')}`;
    }
  }
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // Handle DD/MM/YYYY or DD-MM-YYYY
  const dmy = s.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/);
  if (dmy) {
    const d = dmy[1].padStart(2, '0');
    const m = dmy[2].padStart(2, '0');
    const y = dmy[3];
    return `${y}-${m}-${d}`;
  }
  return s.slice(0, 20);
}

function extractYear(val: unknown, fallback: number): number {
  if (typeof val === 'number' && Number.isFinite(val)) {
    const rounded = Math.round(val);
    if (rounded >= 1950 && rounded <= 2100) return rounded;
  }
  const s = String(val ?? '').trim();
  const match = s.match(/\b(19[5-9]\d|20\d{2})\b/);
  if (match) {
    const y = Number(match[1]);
    if (y >= 1950 && y <= 2100) return y;
  }
  return fallback;
}

function normalizeStatusAlumni(raw: string): TracerStatus {
  const s = raw.trim().toLowerCase();
  if (!s) return 'Bekerja';
  const exact = VALID_TRACER.find((v) => v.toLowerCase() === s);
  if (exact) return exact;
  if (s.includes('kuliah') || s.includes('mahasiswa') || s.includes('kampus')) {
    return 'Melanjutkan Kuliah';
  }
  if (s.includes('wirausaha') || s.includes('usaha') || s.includes('dagang') || s.includes('bisnis')) {
    return 'Berwirausaha';
  }
  if (s.includes('abdi') || s.includes('pesantren') && s.includes('masyarakat')) {
    return 'Mengabdi di Masyarakat';
  }
  if (s.includes('agama') || s.includes('mondok') || s.includes('ma\'had') || s.includes('mahad')) {
    return 'Melanjutkan Pendidikan Agama';
  }
  if (s.includes('belum') || s.includes('cari kerja') || s.includes('menganggur')) {
    return 'Belum Bekerja';
  }
  return 'Bekerja';
}

function detectHeaderRowIndex(matrix: unknown[][]): number {
  const maxScan = Math.min(matrix.length, 10);
  let bestIdx = 0;
  let bestScore = -1;
  const markers = ['namalengkap', 'nama', 'namaalumni', 'namasantri', 'nia', 'tahunkelulusan', 'tahunlulus', 'jeniskelamin'];
  for (let i = 0; i < maxScan; i += 1) {
    const row = matrix[i];
    if (!Array.isArray(row)) continue;
    let score = 0;
    for (const cell of row) {
      const k = normalizeKey(String(cell ?? ''));
      if (markers.includes(k)) score += 2;
      else if (k.includes('nama') || k.includes('alamat') || k.includes('tahun')) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  return bestScore > 0 ? bestIdx : 0;
}

function parseCsvDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/).find((l) => l.trim().length > 0) ?? '';
  const semi = (firstLine.match(/;/g) || []).length;
  const comma = (firstLine.match(/,/g) || []).length;
  const tab = (firstLine.match(/\t/g) || []).length;
  if (tab >= semi && tab >= comma && tab > 0) return '\t';
  if (semi > comma) return ';';
  return ',';
}

export async function parseAlumniImportFile(
  file: File,
  existing: AlumniRecord[]
): Promise<ImportPreviewRow[]> {
  const lowerName = file.name.toLowerCase();
  let wb: XLSX.WorkBook;

  if (lowerName.endsWith('.csv') || lowerName.endsWith('.txt')) {
    const rawText = (await file.text()).replace(/^\uFEFF/, '');
    const delim = parseCsvDelimiter(rawText);
    wb = XLSX.read(rawText, { type: 'string', FS: delim, raw: false });
  } else {
    const data = await file.arrayBuffer();
    wb = XLSX.read(data, { type: 'array', cellDates: false });
  }

  if (!wb.SheetNames || wb.SheetNames.length === 0) {
    throw new Error('File tidak memiliki sheet/lembar data.');
  }

  // Prefer first non-guide sheet that actually has data rows (>= 2 non-empty rows)
  const candidateNames = wb.SheetNames.filter((n) => !n.toLowerCase().includes('petunjuk'));
  let targetSheetName = candidateNames[0] ?? wb.SheetNames[0];
  let matrix: unknown[][] = [];
  for (const name of candidateNames.length > 0 ? candidateNames : wb.SheetNames) {
    const candidateSheet = wb.Sheets[name];
    const candidateMatrix = XLSX.utils.sheet_to_json<unknown[]>(candidateSheet, {
      header: 1,
      defval: '',
      raw: true,
    });
    const nonEmptyCount = candidateMatrix.filter(
      (row) => Array.isArray(row) && row.some((c) => String(c ?? '').trim().length > 0)
    ).length;
    if (nonEmptyCount >= 2 || matrix.length === 0) {
      targetSheetName = name;
      matrix = candidateMatrix;
      if (nonEmptyCount >= 2) break;
    }
  }
  void targetSheetName;

  if (matrix.length === 0) {
    return [];
  }

  const headerIdx = detectHeaderRowIndex(matrix);
  const headerCells = (matrix[headerIdx] || []).map((h) => String(h ?? '').trim());

  const dataRows = matrix.slice(headerIdx + 1).map((cells, offset) => ({
    rowNum: headerIdx + offset + 2,
    cells,
  }));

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
  const batchToken = Date.now().toString(36);

  dataRows.forEach(({ rowNum, cells }, idx) => {
    // Skip completely empty rows
    const hasAnyContent = cells.some((c) => String(c ?? '').trim().length > 0);
    if (!hasAnyContent) return;

    // Build normalized lookup map for this row
    const map = new Map<string, unknown>();
    headerCells.forEach((header, colIdx) => {
      const norm = normalizeKey(header);
      if (norm && !map.has(norm)) {
        map.set(norm, cells[colIdx]);
      }
    });

    const getRaw = (...aliases: string[]): unknown => {
      for (const alias of aliases) {
        const key = normalizeKey(alias);
        if (map.has(key)) {
          const val = map.get(key);
          if (val !== undefined && val !== null && String(val).trim() !== '') {
            return val;
          }
        }
      }
      return '';
    };

    const str = (...aliases: string[]): string => String(getRaw(...aliases) ?? '').trim();

    const namaLengkap = str(
      'Nama_Lengkap',
      'Nama Lengkap',
      'Nama',
      'Nama_Alumni',
      'Nama Alumni',
      'Nama_Santri',
      'Nama Santri'
    );
    const tahunKelulusan = extractYear(
      getRaw('Tahun_Kelulusan', 'Tahun Kelulusan', 'Tahun_Lulus', 'Tahun Lulus', 'Lulusan_Tahun', 'Lulusan Tahun', 'Thn_Lulus', 'Tahun_Keluar_Pesantren'),
      2022
    );
    const tahunKeluarPesantren = extractYear(
      getRaw('Tahun_Keluar_Pesantren', 'Tahun Keluar Pesantren', 'Tahun_Keluar'),
      tahunKelulusan
    );
    const tahunMasukPesantren = extractYear(
      getRaw('Tahun_Masuk_Pesantren', 'Tahun Masuk Pesantren', 'Tahun_Masuk', 'Tahun Masuk'),
      Math.max(1950, tahunKelulusan - 6)
    );

    const rawGender = str('Jenis_Kelamin', 'Jenis Kelamin', 'Gender', 'L/P', 'LP', 'JK').toLowerCase();
    const jenisKelamin: Gender =
      rawGender === 'p' ||
      rawGender.includes('perempuan') ||
      rawGender.includes('putri') ||
      rawGender.includes('wanita')
        ? 'Perempuan'
        : 'Laki-laki';

    const rawNia = str('NIA', 'No_Induk_Alumni', 'Nomor_Induk_Alumni', 'Nomor Induk Alumni').toUpperCase();
    const nia = rawNia || generateAutoNIA(tahunKelulusan, tempList);
    const nisSebelumnya = str('NIS_Sebelumnya', 'NIS', 'NIS Sebelumnya', 'No_Induk_Santri');
    const tanggalLahir = normalizeDateCell(
      getRaw('Tanggal_Lahir', 'Tanggal Lahir', 'Tgl_Lahir', 'Tgl Lahir')
    );
    const statusAlumni = normalizeStatusAlumni(
      str('Status_Alumni', 'Status Alumni', 'Status_Tracer', 'Tracer')
    );

    const emailVal = str('Email', 'E-mail').toLowerCase();
    const record: AlumniRecord = {
      id: `alm-${batchToken}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      nia: nia.slice(0, 40),
      nisSebelumnya: nisSebelumnya.slice(0, 60),
      namaLengkap: namaLengkap.slice(0, 160),
      namaPanggilan: (str('Nama_Panggilan', 'Nama Panggilan', 'Panggilan') || namaLengkap.split(' ')[0] || '-').slice(0, 80),
      jenisKelamin,
      tempatLahir: (str('Tempat_Lahir', 'Tempat Lahir', 'Tmp_Lahir') || '-').slice(0, 100),
      tanggalLahir,
      agama: (str('Agama') || 'Islam').slice(0, 40),
      alamatLengkap: (str('Alamat_Lengkap', 'Alamat Lengkap', 'Alamat') || '-').slice(0, 400),
      desaKelurahan: (str('Desa_Kelurahan', 'Desa', 'Kelurahan') || '-').slice(0, 100),
      kecamatan: (str('Kecamatan', 'Kec') || '-').slice(0, 100),
      kabupaten: (str('Kabupaten', 'Kabupaten_Kota', 'Kota', 'Kab') || '-').slice(0, 100),
      provinsi: (str('Provinsi', 'Propinsi') || '-').slice(0, 100),
      kodePos: (str('Kode_Pos', 'Kode Pos') || '-').slice(0, 20),
      noWhatsapp: (normalizePhone(getRaw('No_WhatsApp', 'No WhatsApp', 'No_WA', 'No WA', 'WhatsApp', 'WA', 'No_HP', 'No HP', 'HP', 'Telepon')) || '-').slice(0, 40),
      email: (emailVal === '-' ? '' : emailVal).slice(0, 160),
      warnaMonogram: MONOGRAM_COLORS[idx % MONOGRAM_COLORS.length],
      tahunMasukPesantren,
      tahunKeluarPesantren,
      angkatan: (str('Angkatan') || `Angkatan ${Math.max(1, tahunKelulusan - 1984)}`).slice(0, 80),
      jenjangPesantren: (str('Jenjang_Pesantren', 'Jenjang Pesantren', 'Jenjang') || 'Madrasah Aliyah (MA)').slice(0, 100),
      programPendidikan: (str('Program_Pendidikan', 'Program Pendidikan', 'Program', 'Jurusan') || 'Reguler').slice(0, 100),
      asalSekolah: (str('Asal_Sekolah', 'Asal Sekolah') || '-').slice(0, 160),
      noIjazah: (str('No_Ijazah', 'No Ijazah', 'Nomor_Ijazah') || '-').slice(0, 80),
      tahunKelulusan,
      catatanKhususPesantren: str('Catatan_Khusus_Pesantren', 'Catatan Khusus').slice(0, 600),
      namaAyah: (str('Nama_Ayah', 'Nama Ayah', 'Ayah', 'Nama_Ortu', 'Orang_Tua') || '-').slice(0, 120),
      namaIbu: (str('Nama_Ibu', 'Nama Ibu', 'Ibu') || '-').slice(0, 120),
      pekerjaanAyah: (str('Pekerjaan_Ayah', 'Pekerjaan Ayah') || '-').slice(0, 100),
      pekerjaanIbu: (str('Pekerjaan_Ibu', 'Pekerjaan Ibu') || '-').slice(0, 100),
      alamatOrangTua: (str('Alamat_Orang_Tua', 'Alamat Orang Tua', 'Alamat_Ortu') || '-').slice(0, 400),
      noWhatsappOrangTua: (normalizePhone(getRaw('No_WhatsApp_Orang_Tua', 'No WA Orang Tua', 'WA_Ortu', 'No_HP_Ortu')) || '-').slice(0, 40),
      pendidikanTerakhir: (str('Pendidikan_Terakhir', 'Pendidikan Terakhir') || 'SMA/MA').slice(0, 100),
      namaPerguruanTinggi: (str('Perguruan_Tinggi', 'Perguruan Tinggi', 'Universitas', 'Kampus') || '-').slice(0, 160),
      programStudi: (str('Program_Studi', 'Program Studi', 'Prodi') || '-').slice(0, 120),
      tahunMasukLanjut: str('Tahun_Masuk_Lanjut').slice(0, 20),
      tahunLulusLanjut: str('Tahun_Lulus_Lanjut').slice(0, 20),
      riwayatPendidikan: [],
      statusAlumni,
      statusPekerjaan: (str('Status_Pekerjaan', 'Status Pekerjaan', 'Pekerjaan') || '-').slice(0, 100),
      namaInstansi: (str('Nama_Instansi', 'Nama Instansi', 'Instansi', 'Perusahaan') || '-').slice(0, 160),
      jabatan: (str('Jabatan', 'Posisi') || '-').slice(0, 120),
      bidangPekerjaan: (str('Bidang_Pekerjaan', 'Bidang Pekerjaan', 'Bidang') || '-').slice(0, 100),
      alamatTempatKerja: (str('Alamat_Tempat_Kerja', 'Alamat Tempat Kerja', 'Alamat_Kerja') || '-').slice(0, 400),
      kotaTempatKerja: (str('Kota_Tempat_Kerja', 'Kota Tempat Kerja', 'Kota_Kerja') || '-').slice(0, 100),
      riwayatPekerjaan: [],
      statusPernikahan: (str('Status_Pernikahan', 'Status Pernikahan') || 'Belum Menikah').slice(0, 40),
      riwayatOrganisasi: str('Riwayat_Organisasi', 'Organisasi').slice(0, 600),
      prestasi: str('Prestasi').slice(0, 600),
      keterampilan: str('Keterampilan', 'Skill').slice(0, 400),
      aktivitasSosial: str('Aktivitas_Sosial').slice(0, 600),
      catatanAlumni: str('Catatan_Alumni', 'Catatan').slice(0, 800),
      statusVerifikasi: 'Terverifikasi',
      createdAt: now,
      updatedAt: now,
    };

    const nameKey = `${namaLengkap.toLowerCase()}|${tanggalLahir}`;

    if (!namaLengkap || namaLengkap.length < 2) {
      preview.push({
        rowNum,
        status: 'error',
        reason: 'Nama lengkap kosong atau kolom Nama_Lengkap tidak ditemukan.',
        record,
      });
    } else if (
      (rawNia && existingNiaSet.has(rawNia)) ||
      (nisSebelumnya && existingNisSet.has(nisSebelumnya.toUpperCase())) ||
      (tanggalLahir && existingKeySet.has(nameKey))
    ) {
      preview.push({
        rowNum,
        status: 'duplicate',
        reason:
          rawNia && existingNiaSet.has(rawNia)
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
        rowNum,
        status: 'valid',
        record,
      });
    }
  });

  return preview;
}
