import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  AlertTriangle,
  CheckCircle2,
  CloudUpload,
  CreditCard,
  Database,
  Info,
  Pencil,
  Printer,
  X,
} from 'lucide-react';
import { auth, db, handleFirestoreError, isQuotaExceededError, OperationType } from './firebase';
import {
  AlumniRecord,
  AppRoute,
  AppUser,
  AuditLogEntry,
  BackupEntry,
  InstitutionSettings,
  InvitationConfig,
  MasterCategoryKey,
  MasterDataStore,
  MasterItem,
  ToastMessage,
  UserRole,
} from './types';
import {
  createDefaultInvitationConfig,
  INITIAL_ALUMNI_RECORDS,
  INITIAL_INSTITUTION_SETTINGS,
  INITIAL_MASTER_DATA,
  INITIAL_USERS,
} from './data/masterSeed';
import {
  appendAuditLogDoc,
  appendBackupDoc,
  BatchImportResult,
  BOOTSTRAPPED_ADMIN_EMAIL,
  deleteAlumniDoc,
  deleteUserAndGrantDoc,
  extractFirestoreErrorMessage,
  LocalMigrationBundle,
  publishBundleToFirestore,
  readLocalMigrationBundle,
  saveAlumniBatchWithResult,
  saveAlumniDoc,
  saveInstitutionDoc,
  saveInvitationDoc,
  saveMasterDataDoc,
  saveUserAndGrantDoc,
} from './services/firestoreSync';
import { formatTanggalID, generateId, getInitials } from './utils/security';
import { SidebarShell } from './components/SidebarShell';
import { LoginView } from './components/LoginView';
import { BukuIndukView } from './components/BukuIndukView';
import { AlumniFormWizard } from './components/AlumniFormWizard';
import { BukuIndukSheetModal } from './components/BukuIndukSheetModal';
import { AlumniReportPrintModal } from './components/AlumniReportPrintModal';

const DashboardView = lazy(() =>
  import('./components/DashboardView').then((m) => ({ default: m.DashboardView }))
);
const MasterDataView = lazy(() =>
  import('./components/MasterDataView').then((m) => ({ default: m.MasterDataView }))
);
const AlumniCardView = lazy(() =>
  import('./components/AlumniCardView').then((m) => ({ default: m.AlumniCardView }))
);
const ImportExportView = lazy(() =>
  import('./components/ImportExportView').then((m) => ({ default: m.ImportExportView }))
);
const TracerStudyView = lazy(() =>
  import('./components/TracerStudyView').then((m) => ({ default: m.TracerStudyView }))
);
const UsersView = lazy(() =>
  import('./components/UsersView').then((m) => ({ default: m.UsersView }))
);
const BackupRestoreView = lazy(() =>
  import('./components/BackupRestoreView').then((m) => ({ default: m.BackupRestoreView }))
);
const AuditLogView = lazy(() =>
  import('./components/AuditLogView').then((m) => ({ default: m.AuditLogView }))
);
const InstitutionSettingsView = lazy(() =>
  import('./components/InstitutionSettingsView').then((m) => ({
    default: m.InstitutionSettingsView,
  }))
);
const InvitationPrintView = lazy(() =>
  import('./components/InvitationPrintView').then((m) => ({ default: m.InvitationPrintView }))
);

const ROUTE_META: Record<AppRoute, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard Administrasi',
    subtitle: 'Ringkasan statistik buku induk, tracer study, dan persebaran wilayah alumni',
  },
  buku_induk: {
    title: 'Buku Induk Alumni',
    subtitle: 'Manajemen database alumni lengkap bagian A–F beserta cetak lembar resmi',
  },
  profil_saya: {
    title: 'Data Pribadi Saya',
    subtitle: 'Lihat dan perbarui biodata pribadi Anda pada buku induk digital',
  },
  master_data: {
    title: 'Master Data',
    subtitle: 'Kelola referensi angkatan, tahun, jenjang, program, pekerjaan, wilayah, dan status',
  },
  import_export: {
    title: 'Import & Export Data',
    subtitle: 'Template Excel, validasi & deteksi duplikat import, serta ekspor laporan',
  },
  kartu_alumni: {
    title: 'Kartu Identitas Alumni',
    subtitle: 'Generator kartu digital CR80 dengan QR Code verifikasi dan cetak massal',
  },
  tracer_study: {
    title: 'Tracer Study Alumni',
    subtitle: 'Pemetaan perkembangan kuliah, kerja, wirausaha, dan riwayat karier alumni',
  },
  pengguna: {
    title: 'Manajemen Pengguna',
    subtitle: 'Kontrol hak akses Super Administrator, Administrator, Operator, dan Alumni',
  },
  backup_restore: {
    title: 'Backup, Restore & SQL',
    subtitle: 'Cadangan data JSON, pemulihan database, serta skema MySQL & PHP PDO cPanel',
  },
  audit_log: {
    title: 'Audit Log Aktivitas',
    subtitle: 'Rekam jejak seluruh pengelolaan data, autentikasi, ekspor, dan backup sistem',
  },
  pengaturan_lembaga: {
    title: 'Pengaturan Lembaga',
    subtitle: 'Konfigurasi identitas pesantren, logo, alamat, kontak, dan tanda tangan dokumen PDF',
  },
  undangan_alumni: {
    title: 'Undangan Pertemuan Akbar',
    subtitle: 'Buat & cetak surat undangan resmi yang otomatis mencantumkan nama dan data alumni tujuan',
  },
};

function canAccessRoute(route: AppRoute, role: UserRole): boolean {
  if (role === 'Super Administrator') return route !== 'profil_saya';
  if (role === 'Administrator') {
    return !['pengguna', 'backup_restore', 'profil_saya'].includes(route);
  }
  if (role === 'Operator') {
    return [
      'dashboard',
      'buku_induk',
      'kartu_alumni',
      'tracer_study',
      'import_export',
      'undangan_alumni',
    ].includes(route);
  }
  return ['profil_saya', 'kartu_alumni'].includes(route);
}

interface ConfirmState {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

interface StaffGrantDoc {
  email: string;
  nama: string;
  role: UserRole;
  aktif: boolean;
  alumniId?: string;
}

export default function App() {
  // Firebase Auth & RBAC state
  const [authReady, setAuthReady] = useState(false);
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [roleLoading, setRoleLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Cloud Firestore live data state
  const [alumni, setAlumni] = useState<AlumniRecord[]>([]);
  const [masterData, setMasterData] = useState<MasterDataStore>(INITIAL_MASTER_DATA);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [backups, setBackups] = useState<BackupEntry[]>([]);
  const [institution, setInstitution] = useState<InstitutionSettings>(
    INITIAL_INSTITUTION_SETTINGS
  );
  const [invitationConfig, setInvitationConfig] = useState<InvitationConfig>(() =>
    createDefaultInvitationConfig(INITIAL_INSTITUTION_SETTINGS)
  );
  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [cloudError, setCloudError] = useState('');
  const [metaInitialized, setMetaInitialized] = useState<boolean | null>(null);
  const [migrating, setMigrating] = useState(false);
  const loginLoggedUidRef = useRef<string | null>(null);

  const [activeRoute, setActiveRoute] = useState<AppRoute>('dashboard');

  // Shared modals & selection state
  const [wizardOpen, setWizardOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AlumniRecord | null>(null);
  const [sheetRecord, setSheetRecord] = useState<AlumniRecord | null>(null);
  const [reportPrintState, setReportPrintState] = useState<{
    records: AlumniRecord[];
    filterSummary: string;
  } | null>(null);
  const [invitationTargetIds, setInvitationTargetIds] = useState<string[] | undefined>(undefined);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const localBundle = useMemo<LocalMigrationBundle>(() => readLocalMigrationBundle(), []);

  const notify = useCallback(
    (text: string, type: 'success' | 'info' | 'error' = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const reportWriteError = useCallback(
    (err: unknown, fallbackMsg: string) => {
      if (isQuotaExceededError(err)) {
        notify(
          'Kuota harian database online tercapai. Kuota akan direset besok.',
          'error'
        );
      } else {
        const detail = extractFirestoreErrorMessage(err);
        notify(detail ? `${fallbackMsg} (${detail})` : fallbackMsg, 'error');
      }
      console.error(err);
    },
    [notify]
  );

  // 1) Observe Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      setAuthError('');
      setCloudLoaded(false);
      setMetaInitialized(null);

      if (!user) {
        setCurrentUser(null);
        setAlumni([]);
        setUsers([]);
        setAuditLogs([]);
        setBackups([]);
        setRoleLoading(false);
        setAuthReady(true);
        loginLoggedUidRef.current = null;
        return;
      }

      if (!user.email || !user.emailVerified) {
        setCurrentUser(null);
        setAuthError('Email akun Google belum terverifikasi.');
        setRoleLoading(false);
        setAuthReady(true);
        return;
      }

      const emailLower = user.email.toLowerCase();
      setRoleLoading(true);
      try {
        let resolvedRole: UserRole | null = null;
        let resolvedName = user.displayName || emailLower;
        let resolvedAlumniId: string | undefined;

        if (emailLower === BOOTSTRAPPED_ADMIN_EMAIL) {
          resolvedRole = 'Super Administrator';
          resolvedName = user.displayName || 'KH. Ahmad Fauzi, M.Pd.';
        } else {
          const grantSnap = await getDoc(doc(db, 'staffEmails', emailLower));
          if (grantSnap.exists()) {
            const grant = grantSnap.data() as StaffGrantDoc;
            if (!grant.aktif) {
              setCurrentUser(null);
              setAuthError(
                'Akses akun ini sedang dinonaktifkan oleh Super Administrator.'
              );
              return;
            }
            resolvedRole = grant.role;
            resolvedName = grant.nama || resolvedName;
            resolvedAlumniId = grant.alumniId;
          }
        }

        if (!resolvedRole) {
          setCurrentUser(null);
          setAuthError(
            `Email ${emailLower} belum terdaftar. Minta Super Administrator menambahkan email ini di menu Manajemen Pengguna.`
          );
          return;
        }

        const appUser: AppUser = {
          id: user.uid,
          username: emailLower.split('@')[0],
          nama: resolvedName,
          email: emailLower,
          role: resolvedRole,
          passwordHash: '',
          aktif: true,
          alumniId: resolvedAlumniId,
          lastLogin: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        };
        setCurrentUser(appUser);
        setActiveRoute(resolvedRole === 'Alumni' ? 'profil_saya' : 'dashboard');

        if (loginLoggedUidRef.current !== user.uid) {
          loginLoggedUidRef.current = user.uid;
          void appendAuditLogDoc(
            {
              id: generateId('log'),
              waktu: new Date().toISOString(),
              actorNama: appUser.nama,
              actorRole: appUser.role,
              aksi: 'LOGIN',
              modul: 'Autentikasi',
              deskripsi: `${appUser.nama} (${emailLower}) masuk melalui Google.`,
            },
            emailLower
          );
        }
      } catch (err) {
        console.error('Role resolution error:', err);
        setCurrentUser(null);
        setAuthError(
          'Gagal memeriksa hak akses di database online. Coba muat ulang halaman.'
        );
      } finally {
        setRoleLoading(false);
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // 2) Live Firestore subscriptions gated on verified currentUser
  const activeUid = fbUser?.uid ?? null;
  const activeEmail = currentUser?.email ?? null;
  const activeRole = currentUser?.role ?? null;
  const activeAlumniId = currentUser?.alumniId ?? null;

  useEffect(() => {
    if (!authReady || !activeUid || !activeEmail || !activeRole) return;
    const isStaff = activeRole !== 'Alumni';
    const isAdmin = activeRole === 'Super Administrator' || activeRole === 'Administrator';
    const isSuperAdmin = activeRole === 'Super Administrator';
    const unsubs: Array<() => void> = [];

    // Alumni collection (live sync across devices!)
    const alumniQuery = isStaff
      ? query(collection(db, 'alumni'), limit(1000))
      : query(
          collection(db, 'alumni'),
          where('email', '==', activeEmail),
          limit(5)
        );
    unsubs.push(
      onSnapshot(
        alumniQuery,
        (snap) => {
          const rows = snap.docs
            .map((d) => d.data() as AlumniRecord)
            .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
          setAlumni(rows);
          setCloudError('');
          setCloudLoaded(true);
        },
        (error) => {
          setCloudLoaded(true);
          const msg = error instanceof Error ? error.message : String(error);
          setCloudError(
            `Akses database alumni ditolak (${msg}) — Akun: ${activeEmail} (${fbUser?.emailVerified ? 'terverifikasi' : 'belum terverifikasi'}).`
          );
          handleFirestoreError(error, OperationType.LIST, 'alumni');
        }
      )
    );

    // Institution settings
    unsubs.push(
      onSnapshot(
        doc(db, 'settings', 'institution'),
        (snap) => {
          if (snap.exists()) {
            setInstitution({
              ...INITIAL_INSTITUTION_SETTINGS,
              ...(snap.data() as InstitutionSettings),
            });
          }
        },
        (error) => {
          console.warn('Institution listener:', error);
        }
      )
    );

    // Master data
    unsubs.push(
      onSnapshot(
        doc(db, 'settings', 'masterData'),
        (snap) => {
          if (snap.exists()) {
            setMasterData({
              ...INITIAL_MASTER_DATA,
              ...(snap.data() as MasterDataStore),
            });
          }
        },
        (error) => {
          console.warn('Master data listener:', error);
        }
      )
    );

    // Meta sentinel
    unsubs.push(
      onSnapshot(
        doc(db, 'settings', 'meta'),
        (snap) => {
          setMetaInitialized(snap.exists() && Boolean(snap.data()?.initialized));
        },
        () => {
          setMetaInitialized(false);
        }
      )
    );

    // Invitation settings (staff only)
    if (isStaff) {
      unsubs.push(
        onSnapshot(
          doc(db, 'settings', 'invitation'),
          (snap) => {
            if (snap.exists()) {
              setInvitationConfig({
                ...createDefaultInvitationConfig(INITIAL_INSTITUTION_SETTINGS),
                ...(snap.data() as InvitationConfig),
              });
            }
          },
          (error) => {
            console.warn('Invitation listener:', error);
          }
        )
      );
    }

    // Users directory (Super Admin only)
    if (isSuperAdmin) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'appUsers'), limit(200)),
          (snap) => {
            setUsers(snap.docs.map((d) => d.data() as AppUser));
          },
          (error) => {
            console.warn('Users listener:', error);
          }
        )
      );
    }

    // Audit logs (Admin & Super Admin)
    if (isAdmin) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'auditLogs'), orderBy('waktu', 'desc'), limit(120)),
          (snap) => {
            setAuditLogs(snap.docs.map((d) => d.data() as AuditLogEntry));
          },
          (error) => {
            console.warn('Audit log listener:', error);
          }
        )
      );
    }

    // Backup logs (Super Admin only)
    if (isSuperAdmin) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'backups'), orderBy('tanggal', 'desc'), limit(50)),
          (snap) => {
            setBackups(snap.docs.map((d) => d.data() as BackupEntry));
          },
          (error) => {
            console.warn('Backups listener:', error);
          }
        )
      );
    }

    // If Alumni user has an explicit alumniId, also fetch that doc directly
    if (!isStaff && activeAlumniId) {
      unsubs.push(
        onSnapshot(
          doc(db, 'alumni', activeAlumniId),
          (snap) => {
            if (snap.exists()) {
              const rec = snap.data() as AlumniRecord;
              setAlumni((prev) => {
                const exists = prev.some((a) => a.id === rec.id);
                return exists
                  ? prev.map((a) => (a.id === rec.id ? rec : a))
                  : [rec, ...prev];
              });
            }
          },
          (error) => {
            console.warn('Alumni own doc listener:', error);
          }
        )
      );
    }

    return () => {
      for (const unsub of unsubs) unsub();
    };
  }, [authReady, activeUid, activeEmail, activeRole, activeAlumniId]);

  const logAction = useCallback(
    (aksi: AuditLogEntry['aksi'], modul: string, deskripsi: string) => {
      if (!currentUser) return;
      const entry: AuditLogEntry = {
        id: generateId('log'),
        waktu: new Date().toISOString(),
        actorNama: currentUser.nama,
        actorRole: currentUser.role,
        aksi,
        modul,
        deskripsi,
      };
      void appendAuditLogDoc(entry, currentUser.email);
    },
    [currentUser]
  );

  const safeRoute: AppRoute = useMemo(() => {
    if (!currentUser) return 'dashboard';
    if (canAccessRoute(activeRoute, currentUser.role)) return activeRoute;
    return currentUser.role === 'Alumni' ? 'profil_saya' : 'dashboard';
  }, [activeRoute, currentUser]);

  const ownAlumniRecord = useMemo(() => {
    if (!currentUser || currentUser.role !== 'Alumni') return null;
    if (currentUser.alumniId) {
      return alumni.find((a) => a.id === currentUser.alumniId) ?? alumni[0] ?? null;
    }
    return alumni.find((a) => a.email.toLowerCase() === currentUser.email.toLowerCase()) ?? alumni[0] ?? null;
  }, [alumni, currentUser]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setSheetRecord(null);
      setWizardOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMigrateLocalToCloud = async () => {
    if (!currentUser) return;
    setMigrating(true);
    try {
      await publishBundleToFirestore(
        {
          alumni: localBundle.hasLocalAlumni ? localBundle.alumni : INITIAL_ALUMNI_RECORDS,
          masterData: localBundle.masterData ?? INITIAL_MASTER_DATA,
          institution: localBundle.institution ?? INITIAL_INSTITUTION_SETTINGS,
          invitation:
            localBundle.invitation ??
            createDefaultInvitationConfig(
              localBundle.institution ?? INITIAL_INSTITUTION_SETTINGS
            ),
          users: localBundle.users,
        },
        currentUser.email,
        false
      );
      logAction(
        'IMPORT',
        'Sinkronisasi Cloud',
        `Mengunggah ${localBundle.hasLocalAlumni ? localBundle.alumni.length : INITIAL_ALUMNI_RECORDS.length} data alumni lokal ke database online.`
      );
      notify('Seluruh data lokal berhasil diunggah ke database online!');
    } catch (err) {
      reportWriteError(err, 'Gagal mengunggah data lokal ke database online.');
    } finally {
      setMigrating(false);
    }
  };

  const handleSeedDemoCloud = async () => {
    if (!currentUser) return;
    setMigrating(true);
    try {
      await publishBundleToFirestore(
        {
          alumni: INITIAL_ALUMNI_RECORDS,
          masterData: INITIAL_MASTER_DATA,
          institution: INITIAL_INSTITUTION_SETTINGS,
          invitation: createDefaultInvitationConfig(INITIAL_INSTITUTION_SETTINGS),
          users: INITIAL_USERS,
        },
        currentUser.email,
        false
      );
      logAction('TAMBAH', 'Sinkronisasi Cloud', 'Memuat 10 data contoh awal ke database online.');
      notify('10 data contoh alumni berhasil dimuat ke database online.');
    } catch (err) {
      reportWriteError(err, 'Gagal memuat data contoh ke database online.');
    } finally {
      setMigrating(false);
    }
  };

  const handleSaveAlumni = async (record: AlumniRecord, isEdit: boolean) => {
    try {
      await saveAlumniDoc(record);
      logAction(
        isEdit ? 'UBAH' : 'TAMBAH',
        'Buku Induk',
        isEdit
          ? `Memperbarui data alumni ${record.namaLengkap} (${record.nia})`
          : `Menambahkan alumni baru ${record.namaLengkap} (${record.nia})`
      );
      notify(
        isEdit
          ? `Perubahan data ${record.namaLengkap} tersimpan di database online.`
          : `Data alumni ${record.namaLengkap} tersimpan di database online.`
      );
      if (sheetRecord && sheetRecord.id === record.id) {
        setSheetRecord(record);
      }
    } catch (err) {
      reportWriteError(err, 'Gagal menyimpan data alumni ke database online.');
    }
  };

  const handleDeleteAlumni = (record: AlumniRecord) => {
    setConfirmState({
      title: 'Hapus Data Alumni',
      message: `Apakah Anda yakin ingin menghapus catatan buku induk atas nama ${record.namaLengkap} (${record.nia})? Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Hapus Permanen',
      onConfirm: () => {
        setConfirmState(null);
        void (async () => {
          try {
            await deleteAlumniDoc(record.id);
            logAction(
              'HAPUS',
              'Buku Induk',
              `Menghapus data alumni ${record.namaLengkap} (${record.nia})`
            );
            notify(`Data ${record.namaLengkap} telah dihapus dari database online.`, 'info');
          } catch (err) {
            reportWriteError(err, 'Gagal menghapus data alumni.');
          }
        })();
      },
    });
  };

  const handleToggleVerify = async (record: AlumniRecord) => {
    const nextStatus =
      record.statusVerifikasi === 'Terverifikasi' ? 'Menunggu' : 'Terverifikasi';
    const updated: AlumniRecord = {
      ...record,
      statusVerifikasi: nextStatus,
      updatedAt: new Date().toISOString(),
    };
    try {
      await saveAlumniDoc(updated);
      logAction(
        'VERIFIKASI',
        'Buku Induk',
        `Mengubah status verifikasi ${record.namaLengkap} (${record.nia}) menjadi ${nextStatus}`
      );
      notify(`Status ${record.namaLengkap} diubah menjadi ${nextStatus}.`);
    } catch (err) {
      reportWriteError(err, 'Gagal memperbarui status verifikasi.');
    }
  };

  const handleUpdateMasterCategory = async (
    key: MasterCategoryKey,
    next: MasterItem[],
    logText: string
  ) => {
    try {
      const updatedStore: MasterDataStore = { ...masterData, [key]: next };
      await saveMasterDataDoc(updatedStore);
      logAction('UBAH', 'Master Data', logText);
      notify(logText);
    } catch (err) {
      reportWriteError(err, 'Gagal menyimpan perubahan master data.');
    }
  };

  const handleImportBatch = async (
    records: AlumniRecord[],
    fileName: string,
    onProgress?: (processed: number, total: number) => void
  ): Promise<BatchImportResult> => {
    const res = await saveAlumniBatchWithResult(records, onProgress);
    if (res.savedRecords.length > 0) {
      logAction(
        'IMPORT',
        'Import Excel',
        `Mengimpor ${res.savedRecords.length} data alumni dari file ${fileName}${res.failed.length > 0 ? ` (${res.failed.length} gagal)` : ''}`
      );
    }
    if (res.failed.length === 0) {
      notify(`Berhasil mengimpor ${res.savedRecords.length} data alumni ke database online.`);
    } else if (res.savedRecords.length > 0) {
      notify(
        `Berhasil menyimpan ${res.savedRecords.length} data, ${res.failed.length} gagal: ${res.firstError}`,
        'error'
      );
    } else {
      notify(`Gagal mengimpor data: ${res.firstError}`, 'error');
    }
    return res;
  };

  const handleSaveUser = async (user: AppUser, isEdit: boolean) => {
    try {
      const prevEmail = isEdit ? users.find((u) => u.id === user.id)?.email : undefined;
      await saveUserAndGrantDoc(user, prevEmail);
      logAction(
        isEdit ? 'UBAH' : 'TAMBAH',
        'Manajemen Pengguna',
        isEdit
          ? `Memperbarui akun ${user.email} (${user.role})`
          : `Menambahkan akun ${user.email} (${user.role})`
      );
      notify(
        isEdit
          ? `Akun ${user.email} berhasil diperbarui.`
          : `Akun ${user.email} berhasil ditambahkan dan dapat login dengan Google.`
      );
    } catch (err) {
      reportWriteError(err, 'Gagal menyimpan data pengguna.');
    }
  };

  const handleDeleteUser = (user: AppUser) => {
    setConfirmState({
      title: 'Hapus Akun Pengguna',
      message: `Hapus akses ${user.nama} (${user.email}) dari database online?`,
      confirmLabel: 'Hapus Akun',
      onConfirm: () => {
        setConfirmState(null);
        void (async () => {
          try {
            await deleteUserAndGrantDoc(user);
            logAction('HAPUS', 'Manajemen Pengguna', `Menghapus akun ${user.email}`);
            notify(`Akun ${user.email} telah dihapus.`, 'info');
          } catch (err) {
            reportWriteError(err, 'Gagal menghapus akun pengguna.');
          }
        })();
      },
    });
  };

  const handleCreateBackup = async (fileName: string, sizeKb: number) => {
    const entry: BackupEntry = {
      id: generateId('bkp'),
      namaFile: fileName,
      tanggal: new Date().toISOString(),
      actorNama: currentUser?.nama ?? 'Sistem',
      jumlahAlumni: alumni.length,
      ukuranKb: sizeKb,
    };
    try {
      await appendBackupDoc(entry);
      logAction('BACKUP', 'Backup & Restore', `Membuat cadangan ${fileName} (${sizeKb} KB)`);
    } catch (err) {
      reportWriteError(err, 'Backup diunduh, tetapi riwayat gagal tercatat.');
    }
  };

  const handleRestoreData = async (
    payload: {
      alumni: AlumniRecord[];
      masterData: MasterDataStore;
      users?: AppUser[];
      institution?: InstitutionSettings;
    },
    fileName: string
  ) => {
    if (!currentUser) return;
    try {
      await publishBundleToFirestore(
        {
          alumni: payload.alumni,
          masterData: payload.masterData,
          institution: payload.institution,
          users: payload.users,
        },
        currentUser.email,
        true
      );
      logAction(
        'RESTORE',
        'Backup & Restore',
        `Memulihkan database online dari ${fileName} (${payload.alumni.length} alumni)`
      );
      notify(`Database online berhasil dipulihkan dari ${fileName}.`);
    } catch (err) {
      reportWriteError(err, 'Gagal memulihkan database online.');
    }
  };

  // Waiting for Firebase Auth session check
  if (!authReady || roleLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F6F3] px-6 text-center">
        <div
          className="h-9 w-9 animate-spin rounded-full border-3 border-[#DCE5DD] border-t-[#14532D]"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-medium text-[#3B463C]">
          Menghubungkan ke database online...
        </p>
      </div>
    );
  }

  // Signed out or Google email not authorized
  if (!fbUser || !currentUser) {
    return (
      <>
        <LoginView
          institution={institution}
          authError={authError}
          signedInEmail={fbUser?.email ?? null}
          onSignOut={() => void handleLogout()}
        />
        <ToastStack
          toasts={toasts}
          onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))}
        />
      </>
    );
  }

  const meta = ROUTE_META[safeRoute];
  const isAlumniRole = currentUser.role === 'Alumni';
  const isSuperAdmin = currentUser.role === 'Super Administrator';
  const showFirstTimeSyncBanner =
    isSuperAdmin && cloudLoaded && alumni.length === 0 && metaInitialized !== true;

  const openReportPrint = (records: AlumniRecord[], filterSummary: string) => {
    setReportPrintState({ records, filterSummary });
  };

  return (
    <>
      <SidebarShell
        activeRoute={safeRoute}
        onNavigate={(r) => setActiveRoute(r)}
        currentUser={currentUser}
        institution={institution}
        onLogout={() => void handleLogout()}
        onSwitchAccount={() => void handleLogout()}
        pageTitle={meta.title}
        pageSubtitle={meta.subtitle}
      >
        {cloudError && (
          <div className="print-hidden mb-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs leading-relaxed font-medium text-red-800">
            {cloudError}
          </div>
        )}
        {showFirstTimeSyncBanner && (
          <div className="print-hidden mb-5 rounded-lg border border-[#C7A348] bg-[#FCF9EE] p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#14532D] text-[#C7A348]">
                  <Database className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-base font-semibold text-[#171D18]">
                    Database Online Siap Digunakan
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#556056]">
                    {localBundle.hasLocalAlumni
                      ? `Ditemukan ${localBundle.alumni.length} data alumni tersimpan lokal di browser ini. Unggah ke database online agar langsung tampil di HP, laptop, dan browser lain.`
                      : 'Database cloud Anda masih kosong. Muat 10 data contoh awal atau mulai tambahkan data alumni baru.'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {localBundle.hasLocalAlumni ? (
                  <button
                    type="button"
                    disabled={migrating}
                    onClick={() => void handleMigrateLocalToCloud()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20] disabled:opacity-60"
                  >
                    <CloudUpload className="h-4 w-4" />
                    {migrating
                      ? 'Mengunggah...'
                      : `Unggah ${localBundle.alumni.length} Data Lokal ke Cloud`}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={migrating}
                    onClick={() => void handleSeedDemoCloud()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0E3A20] disabled:opacity-60"
                  >
                    <CloudUpload className="h-4 w-4" />
                    {migrating ? 'Memuat...' : 'Muat 10 Data Contoh'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <Suspense fallback={<RouteLoadingFallback />}>
          {safeRoute === 'dashboard' && (
            <DashboardView
              alumni={alumni}
              auditLogs={auditLogs}
              onNavigate={(r) => setActiveRoute(r)}
            />
          )}

          {safeRoute === 'buku_induk' && (
            <BukuIndukView
              alumni={alumni}
              masterData={masterData}
              userRole={currentUser.role}
              onAdd={() => {
                setEditingRecord(null);
                setWizardOpen(true);
              }}
              onEdit={(rec) => {
                setEditingRecord(rec);
                setWizardOpen(true);
              }}
              onDelete={handleDeleteAlumni}
              onViewSheet={(rec) => setSheetRecord(rec)}
              onViewCard={(rec) => {
                setSelectedCardId(rec.id);
                setActiveRoute('kartu_alumni');
              }}
              onToggleVerify={(rec) => void handleToggleVerify(rec)}
              onPrintReport={openReportPrint}
              onOpenInvitation={(ids) => {
                setInvitationTargetIds(ids);
                setActiveRoute('undangan_alumni');
              }}
            />
          )}

          {safeRoute === 'profil_saya' && (
            <div className="space-y-5">
              {ownAlumniRecord ? (
                <div className="overflow-hidden rounded-lg border border-[#DFE3DA] bg-white">
                  <div className="flex flex-col gap-5 border-b border-[#ECEEE8] bg-[#0E3A20] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-24 w-20 shrink-0 overflow-hidden rounded-md border-2 border-[#C7A348] bg-white">
                        {ownAlumniRecord.fotoUrl ? (
                          <img
                            src={ownAlumniRecord.fotoUrl}
                            alt={ownAlumniRecord.namaLengkap}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div
                            className="flex h-full w-full items-center justify-center font-serif text-xl font-semibold text-white"
                            style={{ backgroundColor: ownAlumniRecord.warnaMonogram }}
                          >
                            {getInitials(ownAlumniRecord.namaLengkap)}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-mono text-xs text-[#C7A348]">
                          {ownAlumniRecord.nia}
                        </p>
                        <h2 className="font-serif text-xl font-semibold text-white">
                          {ownAlumniRecord.namaLengkap}
                        </h2>
                        <p className="mt-0.5 text-xs text-[#DCE5DD]">
                          {ownAlumniRecord.angkatan} · Lulus {ownAlumniRecord.tahunKelulusan} ·{' '}
                          {ownAlumniRecord.statusVerifikasi}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRecord(ownAlumniRecord);
                          setWizardOpen(true);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#C7A348] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-[#0E3A20] hover:bg-[#d8b65e]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Perbarui Biodata
                      </button>
                      <button
                        type="button"
                        onClick={() => setSheetRecord(ownAlumniRecord)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/30 bg-white/10 px-3.5 py-2 text-xs font-medium whitespace-nowrap text-white hover:bg-white/20"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Lembar Induk
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCardId(ownAlumniRecord.id);
                          setActiveRoute('kartu_alumni');
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/30 bg-white/10 px-3.5 py-2 text-xs font-medium whitespace-nowrap text-white hover:bg-white/20"
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        Kartu Digital
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-6 p-6 text-xs sm:grid-cols-2 lg:grid-cols-3">
                    <ProfileBlock
                      title="Identitas & Kontak"
                      rows={[
                        ['NIS Sebelumnya', ownAlumniRecord.nisSebelumnya],
                        [
                          'Tempat, Tgl Lahir',
                          `${ownAlumniRecord.tempatLahir}, ${formatTanggalID(ownAlumniRecord.tanggalLahir)}`,
                        ],
                        [
                          'Domisili',
                          `${ownAlumniRecord.kabupaten}, ${ownAlumniRecord.provinsi}`,
                        ],
                        ['WhatsApp', ownAlumniRecord.noWhatsapp],
                        ['Email', ownAlumniRecord.email],
                      ]}
                    />
                    <ProfileBlock
                      title="Pendidikan Pesantren"
                      rows={[
                        [
                          'Masa Mondok',
                          `${ownAlumniRecord.tahunMasukPesantren} – ${ownAlumniRecord.tahunKeluarPesantren}`,
                        ],
                        ['Jenjang', ownAlumniRecord.jenjangPesantren],
                        ['Program', ownAlumniRecord.programPendidikan],
                        ['Nomor Ijazah', ownAlumniRecord.noIjazah],
                      ]}
                    />
                    <ProfileBlock
                      title="Pendidikan Lanjutan & Karier"
                      rows={[
                        ['Status Tracer', ownAlumniRecord.statusAlumni],
                        ['Pendidikan Terakhir', ownAlumniRecord.pendidikanTerakhir],
                        ['Institusi', ownAlumniRecord.namaPerguruanTinggi],
                        ['Instansi Kerja', ownAlumniRecord.namaInstansi],
                        ['Jabatan', ownAlumniRecord.jabatan],
                      ]}
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-[#DFE3DA] bg-white p-8 text-center text-sm text-[#556056]">
                  Akun Google ini belum ditautkan ke catatan buku induk alumni. Hubungi Administrator Pesantren.
                </div>
              )}
            </div>
          )}

          {safeRoute === 'master_data' && (
            <MasterDataView
              masterData={masterData}
              onUpdateCategory={(key, next, logText) =>
                void handleUpdateMasterCategory(key, next, logText)
              }
            />
          )}

          {safeRoute === 'import_export' && (
            <ImportExportView
              alumni={alumni}
              masterData={masterData}
              onImportBatch={handleImportBatch}
              onPrintReport={openReportPrint}
              notify={notify}
            />
          )}

          {safeRoute === 'kartu_alumni' && (
            <AlumniCardView
              alumni={isAlumniRole && ownAlumniRecord ? [ownAlumniRecord] : alumni}
              institution={institution}
              selectedId={isAlumniRole && ownAlumniRecord ? ownAlumniRecord.id : selectedCardId}
              onSelectId={setSelectedCardId}
              isAlumniRole={isAlumniRole}
            />
          )}

          {safeRoute === 'pengaturan_lembaga' && (
            <InstitutionSettingsView
              settings={institution}
              onSave={(next) => {
                void (async () => {
                  try {
                    await saveInstitutionDoc(next);
                    logAction(
                      'UBAH',
                      'Pengaturan Lembaga',
                      `Memperbarui profil & kop lembaga: ${next.namaLembaga}`
                    );
                    notify('Pengaturan lembaga tersimpan di database online.');
                  } catch (err) {
                    reportWriteError(err, 'Gagal menyimpan pengaturan lembaga.');
                  }
                })();
              }}
              notify={notify}
            />
          )}

          {safeRoute === 'undangan_alumni' && (
            <InvitationPrintView
              alumni={alumni}
              masterData={masterData}
              institution={institution}
              config={invitationConfig}
              initialSelectedIds={invitationTargetIds}
              onSaveConfig={(next) => {
                void (async () => {
                  try {
                    await saveInvitationDoc(next);
                    logAction(
                      'UBAH',
                      'Undangan Alumni',
                      `Menyimpan format undangan: ${next.judulAcara} (${next.nomorSurat})`
                    );
                    notify('Format undangan tersimpan di database online.');
                  } catch (err) {
                    reportWriteError(err, 'Gagal menyimpan format undangan.');
                  }
                })();
              }}
              notify={notify}
            />
          )}

          {safeRoute === 'tracer_study' && (
            <TracerStudyView
              alumni={alumni}
              institution={institution}
              onUpdateAlumni={(updated, summary) => {
                void (async () => {
                  try {
                    await saveAlumniDoc(updated);
                    logAction('UBAH', 'Tracer Study', summary);
                    notify('Riwayat tracer study tersimpan di database online.');
                  } catch (err) {
                    reportWriteError(err, 'Gagal menyimpan tracer study.');
                  }
                })();
              }}
              notify={notify}
            />
          )}

          {safeRoute === 'pengguna' && (
            <UsersView
              users={users}
              alumni={alumni}
              currentUserId={currentUser.id}
              onSaveUser={(u, isEdit) => void handleSaveUser(u, isEdit)}
              onDeleteUser={handleDeleteUser}
              notify={notify}
            />
          )}

          {safeRoute === 'backup_restore' && (
            <BackupRestoreView
              alumni={alumni}
              masterData={masterData}
              users={users}
              institution={institution}
              backups={backups}
              onCreateBackup={(fileName, sizeKb) => void handleCreateBackup(fileName, sizeKb)}
              onRestoreData={(payload, fileName) => void handleRestoreData(payload, fileName)}
              notify={notify}
            />
          )}

          {safeRoute === 'audit_log' && <AuditLogView logs={auditLogs} />}
        </Suspense>
      </SidebarShell>

      {/* Wizard Form Modal */}
      <AlumniFormWizard
        isOpen={wizardOpen}
        onClose={() => {
          setWizardOpen(false);
          setEditingRecord(null);
        }}
        onSave={(rec, isEdit) => void handleSaveAlumni(rec, isEdit)}
        initialRecord={editingRecord}
        existingAlumni={alumni}
        masterData={masterData}
        isSelfEdit={isAlumniRole}
      />

      {/* Formal Printable Sheet Modal */}
      <BukuIndukSheetModal
        record={sheetRecord}
        institution={institution}
        onClose={() => setSheetRecord(null)}
        canEdit={Boolean(sheetRecord)}
        onEdit={(rec) => {
          setSheetRecord(null);
          setEditingRecord(rec);
          setWizardOpen(true);
        }}
        onOpenCard={(rec) => {
          setSheetRecord(null);
          setSelectedCardId(rec.id);
          setActiveRoute('kartu_alumni');
        }}
      />

      {/* Printable Alumni List PDF Report Modal */}
      <AlumniReportPrintModal
        isOpen={Boolean(reportPrintState)}
        onClose={() => setReportPrintState(null)}
        records={reportPrintState?.records ?? []}
        institution={institution}
        filterSummary={reportPrintState?.filterSummary}
      />

      {/* Confirm Delete Modal */}
      {confirmState && (
        <div
          className="print-hidden fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-lg border border-[#DFE3DA] bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-base font-semibold text-[#171D18]">
                  {confirmState.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#556056]">
                  {confirmState.message}
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="cursor-pointer rounded-md border border-[#CBD3C4] bg-white px-3.5 py-2 text-xs font-medium text-[#171D18] hover:bg-[#F5F6F3]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmState.onConfirm}
                className="cursor-pointer rounded-md bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))}
      />
    </>
  );
}

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-lg border border-[#DFE3DA] bg-white px-6 py-12 text-center">
      <div
        className="h-8 w-8 animate-spin rounded-full border-3 border-[#DCE5DD] border-t-[#14532D]"
        aria-hidden="true"
      />
      <p className="mt-3 text-xs font-medium text-[#556056]">Memuat halaman...</p>
    </div>
  );
}

function ProfileBlock({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div className="space-y-2">
      <h3 className="border-b border-[#14532D] pb-1 font-serif text-sm font-semibold text-[#14532D]">
        {title}
      </h3>
      <dl className="space-y-1.5">
        {rows.map(([label, val]) => (
          <div key={label}>
            <dt className="text-[11px] text-[#6B766C]">{label}</dt>
            <dd className="font-medium text-[#171D18]">{val || '-'}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="print-hidden fixed right-4 bottom-4 z-[70] flex w-full max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs shadow-lg ${
            t.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : t.type === 'info'
              ? 'border-[#CBD3C4] bg-white text-[#171D18]'
              : 'border-[#14532D]/30 bg-[#0E3A20] text-white'
          }`}
        >
          {t.type === 'error' ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : t.type === 'info' ? (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14532D]" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C7A348]" />
          )}
          <span className="flex-1 leading-snug">{t.text}</span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            className="cursor-pointer opacity-70 hover:opacity-100"
            aria-label="Tutup notifikasi"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
