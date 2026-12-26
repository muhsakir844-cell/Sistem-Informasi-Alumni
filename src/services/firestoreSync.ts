import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  AlumniRecord,
  AppUser,
  AuditLogEntry,
  BackupEntry,
  InstitutionSettings,
  InvitationConfig,
  MasterDataStore,
} from '../types';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'muhsakir844@gmail.com';

/** Recursively strip `undefined` properties because Firestore rejects undefined values. */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function clampStr(v: unknown, max: number): string {
  return String(v ?? '').slice(0, max);
}

export function sanitizeAlumniForFirestore(rec: AlumniRecord): AlumniRecord {
  const safeFoto =
    rec.fotoUrl && rec.fotoUrl.length <= 240000 ? rec.fotoUrl : undefined;
  const clampYear = (val: unknown, fallback: number): number => {
    const n = Number(val);
    if (Number.isFinite(n) && n >= 1900 && n <= 2100) return Math.round(n);
    return fallback;
  };
  const safeTahunLulus = clampYear(rec.tahunKelulusan, 2024);
  const safeId = String(rec.id || '').replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128) || `alm-${Date.now().toString(36)}`;
  const base: AlumniRecord = {
    id: safeId,
    nia: clampStr(rec.nia, 40) || `MI-${safeTahunLulus}-0001`,
    nisSebelumnya: clampStr(rec.nisSebelumnya, 60),
    namaLengkap: clampStr(rec.namaLengkap, 160),
    namaPanggilan: clampStr(rec.namaPanggilan, 80),
    jenisKelamin: rec.jenisKelamin === 'Perempuan' ? 'Perempuan' : 'Laki-laki',
    tempatLahir: clampStr(rec.tempatLahir, 100),
    tanggalLahir: clampStr(rec.tanggalLahir, 20),
    agama: clampStr(rec.agama, 40),
    alamatLengkap: clampStr(rec.alamatLengkap, 400),
    desaKelurahan: clampStr(rec.desaKelurahan, 100),
    kecamatan: clampStr(rec.kecamatan, 100),
    kabupaten: clampStr(rec.kabupaten, 100),
    provinsi: clampStr(rec.provinsi, 100),
    kodePos: clampStr(rec.kodePos, 20),
    noWhatsapp: clampStr(rec.noWhatsapp, 40),
    email: clampStr(rec.email, 160).trim().toLowerCase(),
    warnaMonogram: clampStr(rec.warnaMonogram || '#14532D', 20),
    tahunMasukPesantren: clampYear(rec.tahunMasukPesantren, Math.max(1900, safeTahunLulus - 6)),
    tahunKeluarPesantren: clampYear(rec.tahunKeluarPesantren, safeTahunLulus),
    angkatan: clampStr(rec.angkatan, 80),
    jenjangPesantren: clampStr(rec.jenjangPesantren, 100),
    programPendidikan: clampStr(rec.programPendidikan, 100),
    asalSekolah: clampStr(rec.asalSekolah, 160),
    noIjazah: clampStr(rec.noIjazah, 80),
    tahunKelulusan: safeTahunLulus,
    catatanKhususPesantren: clampStr(rec.catatanKhususPesantren, 600),
    namaAyah: clampStr(rec.namaAyah, 120),
    namaIbu: clampStr(rec.namaIbu, 120),
    pekerjaanAyah: clampStr(rec.pekerjaanAyah, 100),
    pekerjaanIbu: clampStr(rec.pekerjaanIbu, 100),
    alamatOrangTua: clampStr(rec.alamatOrangTua, 400),
    noWhatsappOrangTua: clampStr(rec.noWhatsappOrangTua, 40),
    pendidikanTerakhir: clampStr(rec.pendidikanTerakhir, 100),
    namaPerguruanTinggi: clampStr(rec.namaPerguruanTinggi, 160),
    programStudi: clampStr(rec.programStudi, 120),
    tahunMasukLanjut: clampStr(rec.tahunMasukLanjut, 20),
    tahunLulusLanjut: clampStr(rec.tahunLulusLanjut, 20),
    riwayatPendidikan: Array.isArray(rec.riwayatPendidikan)
      ? rec.riwayatPendidikan.slice(0, 30)
      : [],
    statusAlumni: rec.statusAlumni,
    statusPekerjaan: clampStr(rec.statusPekerjaan, 100),
    namaInstansi: clampStr(rec.namaInstansi, 160),
    jabatan: clampStr(rec.jabatan, 120),
    bidangPekerjaan: clampStr(rec.bidangPekerjaan, 100),
    alamatTempatKerja: clampStr(rec.alamatTempatKerja, 400),
    kotaTempatKerja: clampStr(rec.kotaTempatKerja, 100),
    riwayatPekerjaan: Array.isArray(rec.riwayatPekerjaan)
      ? rec.riwayatPekerjaan.slice(0, 30)
      : [],
    statusPernikahan: clampStr(rec.statusPernikahan, 40),
    riwayatOrganisasi: clampStr(rec.riwayatOrganisasi, 600),
    prestasi: clampStr(rec.prestasi, 600),
    keterampilan: clampStr(rec.keterampilan, 400),
    aktivitasSosial: clampStr(rec.aktivitasSosial, 600),
    catatanAlumni: clampStr(rec.catatanAlumni, 800),
    statusVerifikasi: rec.statusVerifikasi === 'Terverifikasi' ? 'Terverifikasi' : 'Menunggu',
    createdAt: rec.createdAt || new Date().toISOString(),
    updatedAt: rec.updatedAt || new Date().toISOString(),
  };
  if (safeFoto) base.fotoUrl = safeFoto;
  return stripUndefined(base);
}

export function sanitizeInstitutionForFirestore(
  inst: InstitutionSettings
): InstitutionSettings {
  const safeLogo = inst.logoUrl && inst.logoUrl.length <= 240000 ? inst.logoUrl : undefined;
  const out: InstitutionSettings = {
    namaYayasan: clampStr(inst.namaYayasan, 160),
    namaLembaga: clampStr(inst.namaLembaga || 'Pondok Pesantren Miftahul Ihsan', 160),
    namaSingkat: clampStr(inst.namaSingkat || 'Miftahul Ihsan', 80),
    tagline: clampStr(inst.tagline, 300),
    nspp: clampStr(inst.nspp, 60),
    alamat: clampStr(inst.alamat, 300),
    kabupatenKota: clampStr(inst.kabupatenKota, 100),
    provinsi: clampStr(inst.provinsi, 100),
    kodePos: clampStr(inst.kodePos, 20),
    telepon: clampStr(inst.telepon, 40),
    email: clampStr(inst.email, 160),
    website: clampStr(inst.website, 160),
    jabatanPenandatangan: clampStr(inst.jabatanPenandatangan, 120),
    namaPenandatangan: clampStr(inst.namaPenandatangan, 120),
    niyPenandatangan: clampStr(inst.niyPenandatangan, 80),
    kotaCetak: clampStr(inst.kotaCetak, 80),
  };
  if (safeLogo) out.logoUrl = safeLogo;
  return stripUndefined(out);
}

export function sanitizeInvitationForFirestore(cfg: InvitationConfig): InvitationConfig {
  return stripUndefined({
    judulAcara: clampStr(cfg.judulAcara || 'Pertemuan Akbar Alumni', 200),
    nomorSurat: clampStr(cfg.nomorSurat || '001/PAN-ALUMNI/2026', 100),
    lampiran: clampStr(cfg.lampiran, 100),
    perihal: clampStr(cfg.perihal || 'Undangan Pertemuan Akbar Alumni', 200),
    tanggalSurat: clampStr(cfg.tanggalSurat, 30),
    sapaanTujuan: clampStr(cfg.sapaanTujuan, 60),
    hariTanggalAcara: clampStr(cfg.hariTanggalAcara, 160),
    waktuAcara: clampStr(cfg.waktuAcara, 100),
    tempatAcara: clampStr(cfg.tempatAcara, 300),
    agenda: clampStr(cfg.agenda, 2000),
    penutup: clampStr(cfg.penutup, 1000),
    gunakanPanitiaKustom: Boolean(cfg.gunakanPanitiaKustom),
    jabatanPanitia: clampStr(cfg.jabatanPanitia, 120),
    namaPanitia: clampStr(cfg.namaPanitia, 120),
    kontakPanitia: clampStr(cfg.kontakPanitia, 60),
    tampilkanQr: Boolean(cfg.tampilkanQr),
    tampilkanAlamatTujuan: Boolean(cfg.tampilkanAlamatTujuan),
  });
}

export function sanitizeAppUserForFirestore(user: AppUser): AppUser {
  const out: AppUser = {
    id: user.id,
    username: clampStr(user.username, 80),
    nama: clampStr(user.nama, 120),
    email: clampStr(user.email.trim().toLowerCase(), 160),
    role: user.role,
    passwordHash: clampStr(user.passwordHash || '', 160),
    aktif: Boolean(user.aktif),
    createdAt: user.createdAt || new Date().toISOString(),
  };
  if (user.alumniId) out.alumniId = clampStr(user.alumniId, 128);
  if (user.lastLogin) out.lastLogin = clampStr(user.lastLogin, 64);
  return stripUndefined(out);
}

export async function saveAlumniDoc(rec: AlumniRecord): Promise<void> {
  const path = `alumni/${rec.id}`;
  try {
    await setDoc(doc(db, 'alumni', rec.id), sanitizeAlumniForFirestore(rec));
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteAlumniDoc(id: string): Promise<void> {
  const path = `alumni/${id}`;
  try {
    await deleteDoc(doc(db, 'alumni', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export interface BatchImportResult {
  savedRecords: AlumniRecord[];
  failed: Array<{ record: AlumniRecord; error: string }>;
  firstError: string;
}

export function extractFirestoreErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw) as {
      error?: string;
      path?: string;
      authInfo?: { email?: string | null; emailVerified?: boolean | null };
    };
    if (parsed && typeof parsed.error === 'string') {
      const base = parsed.path ? `${parsed.error} (path: ${parsed.path})` : parsed.error;
      if (parsed.error.toLowerCase().includes('permission')) {
        const who = parsed.authInfo?.email || 'tidak login';
        const verified = parsed.authInfo?.emailVerified ? 'terverifikasi' : 'belum terverifikasi';
        return `${base} — Akun: ${who} (${verified})`;
      }
      return base;
    }
  } catch {
    // Plain error string
  }
  return raw;
}

export async function saveAlumniBatchDocs(records: AlumniRecord[]): Promise<void> {
  const res = await saveAlumniBatchWithResult(records);
  if (res.failed.length > 0 && res.savedRecords.length === 0) {
    throw new Error(res.firstError || 'Gagal menyimpan data alumni ke database online.');
  }
}

export async function saveAlumniBatchWithResult(
  records: AlumniRecord[],
  onProgress?: (processed: number, total: number) => void
): Promise<BatchImportResult> {
  const CHUNK = 20;
  const savedRecords: AlumniRecord[] = [];
  const failed: Array<{ record: AlumniRecord; error: string }> = [];
  let firstError = '';
  let processed = 0;

  for (let i = 0; i < records.length; i += CHUNK) {
    const slice = records.slice(i, i + CHUNK);
    try {
      const batch = writeBatch(db);
      for (const rec of slice) {
        const clean = sanitizeAlumniForFirestore(rec);
        batch.set(doc(db, 'alumni', clean.id), clean);
      }
      await batch.commit();
      savedRecords.push(...slice);
      processed += slice.length;
      onProgress?.(processed, records.length);
    } catch (batchErr) {
      // Fallback: save row-by-row so valid rows still succeed and exact failing row/reason is captured
      console.warn('Batch write failed, falling back to per-row save:', batchErr);
      for (const rec of slice) {
        const clean = sanitizeAlumniForFirestore(rec);
        try {
          await setDoc(doc(db, 'alumni', clean.id), clean);
          savedRecords.push(rec);
        } catch (rowErr) {
          let msg = extractFirestoreErrorMessage(rowErr);
          if (msg.toLowerCase().includes('permission') && !msg.includes('Akun:')) {
            const who = auth.currentUser?.email || 'tidak login';
            const verified = auth.currentUser?.emailVerified
              ? 'terverifikasi'
              : 'belum terverifikasi';
            msg = `${msg} — Akun: ${who} (${verified})`;
          }
          if (!firstError) firstError = msg;
          failed.push({ record: rec, error: msg });
        }
        processed += 1;
        onProgress?.(processed, records.length);
      }
    }
  }

  return { savedRecords, failed, firstError };
}

export async function saveInstitutionDoc(inst: InstitutionSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'institution'), sanitizeInstitutionForFirestore(inst));
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'settings/institution');
  }
}

export async function saveInvitationDoc(cfg: InvitationConfig): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'invitation'), sanitizeInvitationForFirestore(cfg));
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'settings/invitation');
  }
}

export async function saveMasterDataDoc(master: MasterDataStore): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'masterData'), stripUndefined(master));
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'settings/masterData');
  }
}

export async function saveUserAndGrantDoc(
  user: AppUser,
  previousEmail?: string
): Promise<void> {
  const safeUser = sanitizeAppUserForFirestore(user);
  const emailKey = safeUser.email.toLowerCase();
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'appUsers', safeUser.id), safeUser);

    const grantPayload: Record<string, unknown> = {
      email: emailKey,
      nama: safeUser.nama,
      role: safeUser.role,
      aktif: safeUser.aktif,
      updatedAt: new Date().toISOString(),
    };
    if (safeUser.alumniId && /^[a-zA-Z0-9_\-]+$/.test(safeUser.alumniId)) {
      grantPayload.alumniId = safeUser.alumniId;
    }
    batch.set(doc(db, 'staffEmails', emailKey), grantPayload);

    if (
      previousEmail &&
      previousEmail.toLowerCase() !== emailKey &&
      previousEmail.toLowerCase() !== BOOTSTRAPPED_ADMIN_EMAIL
    ) {
      batch.delete(doc(db, 'staffEmails', previousEmail.toLowerCase()));
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `appUsers/${safeUser.id}`);
  }
}

export async function deleteUserAndGrantDoc(user: AppUser): Promise<void> {
  const emailKey = user.email.trim().toLowerCase();
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'appUsers', user.id));
    if (emailKey && emailKey !== BOOTSTRAPPED_ADMIN_EMAIL) {
      batch.delete(doc(db, 'staffEmails', emailKey));
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `appUsers/${user.id}`);
  }
}

export async function appendAuditLogDoc(
  entry: AuditLogEntry,
  actorEmail?: string
): Promise<void> {
  try {
    const payload = stripUndefined({
      id: entry.id,
      waktu: entry.waktu,
      actorNama: clampStr(entry.actorNama, 120),
      actorEmail: actorEmail ? clampStr(actorEmail.toLowerCase(), 160) : undefined,
      actorRole: entry.actorRole,
      aksi: entry.aksi,
      modul: clampStr(entry.modul, 80),
      deskripsi: clampStr(entry.deskripsi, 500),
    });
    await setDoc(doc(db, 'auditLogs', entry.id), payload);
  } catch (err) {
    console.warn('Audit log write skipped:', err);
  }
}

export async function appendBackupDoc(entry: BackupEntry): Promise<void> {
  try {
    await setDoc(doc(db, 'backups', entry.id), {
      id: entry.id,
      namaFile: clampStr(entry.namaFile, 200),
      tanggal: entry.tanggal,
      actorNama: clampStr(entry.actorNama, 120),
      jumlahAlumni: Math.max(0, Number(entry.jumlahAlumni) || 0),
      ukuranKb: Math.max(0, Number(entry.ukuranKb) || 0),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `backups/${entry.id}`);
  }
}

export interface LocalMigrationBundle {
  hasLocalAlumni: boolean;
  hasLocalInstitution: boolean;
  hasLocalInvitation: boolean;
  hasLocalMasterData: boolean;
  alumni: AlumniRecord[];
  masterData?: MasterDataStore;
  institution?: InstitutionSettings;
  invitation?: InvitationConfig;
  users?: AppUser[];
}

export function readLocalMigrationBundle(): LocalMigrationBundle {
  try {
    const parseJson = <T,>(key: string): T | null => {
      const raw = window.localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    };
    const alumni = parseJson<AlumniRecord[]>('bid_mi_alumni_v1') ?? [];
    const masterData = parseJson<MasterDataStore>('bid_mi_master_v1') ?? undefined;
    const institution = parseJson<InstitutionSettings>('bid_mi_lembaga_v1') ?? undefined;
    const invitation = parseJson<InvitationConfig>('bid_mi_undangan_v1') ?? undefined;
    const users = parseJson<AppUser[]>('bid_mi_users_v1') ?? undefined;
    return {
      hasLocalAlumni: Array.isArray(alumni) && alumni.length > 0,
      hasLocalInstitution: Boolean(institution?.namaLembaga),
      hasLocalInvitation: Boolean(invitation?.judulAcara),
      hasLocalMasterData: Boolean(masterData?.angkatan),
      alumni: Array.isArray(alumni) ? alumni : [],
      masterData,
      institution,
      invitation,
      users: Array.isArray(users) ? users : undefined,
    };
  } catch {
    return {
      hasLocalAlumni: false,
      hasLocalInstitution: false,
      hasLocalInvitation: false,
      hasLocalMasterData: false,
      alumni: [],
    };
  }
}

export async function publishBundleToFirestore(
  payload: {
    alumni: AlumniRecord[];
    masterData?: MasterDataStore;
    institution?: InstitutionSettings;
    invitation?: InvitationConfig;
    users?: AppUser[];
  },
  seededByEmail: string,
  replaceAlumni = false
): Promise<void> {
  try {
    if (replaceAlumni) {
      const existingSnap = await getDocs(collection(db, 'alumni'));
      const newIds = new Set(payload.alumni.map((a) => a.id));
      const toDelete = existingSnap.docs.filter((d) => !newIds.has(d.id));
      for (let i = 0; i < toDelete.length; i += 350) {
        const b = writeBatch(db);
        for (const d of toDelete.slice(i, i + 350)) {
          b.delete(d.ref);
        }
        await b.commit();
      }
    }

    if (payload.alumni.length > 0) {
      await saveAlumniBatchDocs(payload.alumni);
    }

    const settingsBatch = writeBatch(db);
    if (payload.masterData) {
      settingsBatch.set(doc(db, 'settings', 'masterData'), stripUndefined(payload.masterData));
    }
    if (payload.institution) {
      settingsBatch.set(
        doc(db, 'settings', 'institution'),
        sanitizeInstitutionForFirestore(payload.institution)
      );
    }
    if (payload.invitation) {
      settingsBatch.set(
        doc(db, 'settings', 'invitation'),
        sanitizeInvitationForFirestore(payload.invitation)
      );
    }
    settingsBatch.set(doc(db, 'settings', 'meta'), {
      initialized: true,
      seededBy: clampStr(seededByEmail.toLowerCase(), 160),
      updatedAt: new Date().toISOString(),
    });
    await settingsBatch.commit();

    if (payload.users && payload.users.length > 0) {
      for (const u of payload.users.slice(0, 50)) {
        const emailLower = (u.email || '').trim().toLowerCase();
        if (emailLower && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLower)) {
          await saveUserAndGrantDoc(u);
        }
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'alumni');
  }
}
