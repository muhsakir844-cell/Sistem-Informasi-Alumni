import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Info,
  Pencil,
  Printer,
  X,
} from 'lucide-react';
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
} from './types';
import {
  INITIAL_ALUMNI_RECORDS,
  INITIAL_AUDIT_LOGS,
  INITIAL_INSTITUTION_SETTINGS,
  INITIAL_MASTER_DATA,
  INITIAL_USERS,
} from './data/masterSeed';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import { formatTanggalID, generateId, getInitials } from './utils/security';
import { SidebarShell } from './components/SidebarShell';
import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { MasterDataView } from './components/MasterDataView';
import { BukuIndukView } from './components/BukuIndukView';
import { AlumniFormWizard } from './components/AlumniFormWizard';
import { BukuIndukSheetModal } from './components/BukuIndukSheetModal';
import { AlumniReportPrintModal } from './components/AlumniReportPrintModal';
import { AlumniCardView } from './components/AlumniCardView';
import { ImportExportView } from './components/ImportExportView';
import { TracerStudyView } from './components/TracerStudyView';
import { UsersView } from './components/UsersView';
import { BackupRestoreView } from './components/BackupRestoreView';
import { AuditLogView } from './components/AuditLogView';
import { InstitutionSettingsView } from './components/InstitutionSettingsView';
import {
  createDefaultInvitationConfig,
  InvitationPrintView,
} from './components/InvitationPrintView';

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

function canAccessRoute(route: AppRoute, role: AppUser['role']): boolean {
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

export default function App() {
  const [alumni, setAlumni] = useLocalStorageState<AlumniRecord[]>(
    'bid_mi_alumni_v1',
    INITIAL_ALUMNI_RECORDS
  );
  const [masterData, setMasterData] = useLocalStorageState<MasterDataStore>(
    'bid_mi_master_v1',
    INITIAL_MASTER_DATA
  );
  const [users, setUsers] = useLocalStorageState<AppUser[]>(
    'bid_mi_users_v1',
    INITIAL_USERS
  );
  const [auditLogs, setAuditLogs] = useLocalStorageState<AuditLogEntry[]>(
    'bid_mi_audit_v1',
    INITIAL_AUDIT_LOGS
  );
  const [backups, setBackups] = useLocalStorageState<BackupEntry[]>(
    'bid_mi_backups_v1',
    []
  );
  const [institution, setInstitution] = useLocalStorageState<InstitutionSettings>(
    'bid_mi_lembaga_v1',
    INITIAL_INSTITUTION_SETTINGS
  );
  const [invitationConfig, setInvitationConfig] = useLocalStorageState<InvitationConfig>(
    'bid_mi_undangan_v1',
    createDefaultInvitationConfig(INITIAL_INSTITUTION_SETTINGS)
  );
  const [sessionUserId, setSessionUserId] = useLocalStorageState<string | null>(
    'bid_mi_session_user_id_v1',
    'usr-super'
  );

  const [activeRoute, setActiveRoute] = useState<AppRoute>('dashboard');
  const [showLogin, setShowLogin] = useState(false);

  // One-time restore of default Super Administrator account requested by user
  useEffect(() => {
    const flagKey = 'bid_mi_superadmin_restored_v2';
    try {
      if (window.localStorage.getItem(flagKey) === '1') return;
      const defaultSuper = INITIAL_USERS[0];
      setUsers((prev) => {
        const exists = prev.some((u) => u.id === defaultSuper.id);
        if (exists) {
          return prev.map((u) =>
            u.id === defaultSuper.id
              ? {
                  ...u,
                  username: defaultSuper.username,
                  email: defaultSuper.email,
                  role: 'Super Administrator',
                  passwordHash: defaultSuper.passwordHash,
                  aktif: true,
                }
              : u
          );
        }
        return [defaultSuper, ...prev];
      });
      window.localStorage.setItem(flagKey, '1');
    } catch {
      // Ignore storage access errors
    }
  }, [setUsers]);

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

  const currentUser = useMemo(
    () => (sessionUserId ? users.find((u) => u.id === sessionUserId) ?? null : null),
    [sessionUserId, users]
  );

  const notify = useCallback(
    (text: string, type: 'success' | 'info' | 'error' = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const logAction = useCallback(
    (
      aksi: AuditLogEntry['aksi'],
      modul: string,
      deskripsi: string,
      actor?: AppUser
    ) => {
      const who = actor ?? currentUser;
      if (!who) return;
      const entry: AuditLogEntry = {
        id: generateId('log'),
        waktu: new Date().toISOString(),
        actorNama: who.nama,
        actorRole: who.role,
        aksi,
        modul,
        deskripsi,
      };
      setAuditLogs((prev) => [entry, ...prev].slice(0, 200));
    },
    [currentUser, setAuditLogs]
  );

  const safeRoute: AppRoute = useMemo(() => {
    if (!currentUser) return 'dashboard';
    if (canAccessRoute(activeRoute, currentUser.role)) return activeRoute;
    return currentUser.role === 'Alumni' ? 'profil_saya' : 'dashboard';
  }, [activeRoute, currentUser]);

  const ownAlumniRecord = useMemo(() => {
    if (!currentUser || currentUser.role !== 'Alumni') return null;
    if (currentUser.alumniId) {
      return alumni.find((a) => a.id === currentUser.alumniId) ?? null;
    }
    return alumni.find((a) => a.nia === currentUser.username) ?? alumni[0] ?? null;
  }, [alumni, currentUser]);

  const handleLoginSuccess = (user: AppUser) => {
    const now = new Date().toISOString();
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, lastLogin: now } : u))
    );
    setSessionUserId(user.id);
    setShowLogin(false);
    setActiveRoute(user.role === 'Alumni' ? 'profil_saya' : 'dashboard');
    logAction('LOGIN', 'Autentikasi', `${user.nama} masuk sebagai ${user.role}`, user);
    notify(`Selamat datang, ${user.nama}.`, 'success');
  };

  const handleLogout = () => {
    setSessionUserId(null);
    setShowLogin(true);
    setSheetRecord(null);
    setWizardOpen(false);
  };

  const handleSaveAlumni = (record: AlumniRecord, isEdit: boolean) => {
    if (isEdit) {
      setAlumni((prev) => prev.map((a) => (a.id === record.id ? record : a)));
      logAction(
        'UBAH',
        'Buku Induk',
        `Memperbarui data alumni ${record.namaLengkap} (${record.nia})`
      );
      notify(`Perubahan data ${record.namaLengkap} berhasil disimpan.`);
    } else {
      setAlumni((prev) => [record, ...prev]);
      logAction(
        'TAMBAH',
        'Buku Induk',
        `Menambahkan alumni baru ${record.namaLengkap} (${record.nia})`
      );
      notify(`Data alumni ${record.namaLengkap} berhasil ditambahkan.`);
    }
    if (sheetRecord && sheetRecord.id === record.id) {
      setSheetRecord(record);
    }
  };

  const handleDeleteAlumni = (record: AlumniRecord) => {
    setConfirmState({
      title: 'Hapus Data Alumni',
      message: `Apakah Anda yakin ingin menghapus catatan buku induk atas nama ${record.namaLengkap} (${record.nia})? Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Hapus Permanen',
      onConfirm: () => {
        setAlumni((prev) => prev.filter((a) => a.id !== record.id));
        logAction(
          'HAPUS',
          'Buku Induk',
          `Menghapus data alumni ${record.namaLengkap} (${record.nia})`
        );
        notify(`Data ${record.namaLengkap} telah dihapus.`, 'info');
        setConfirmState(null);
      },
    });
  };

  const handleToggleVerify = (record: AlumniRecord) => {
    const nextStatus =
      record.statusVerifikasi === 'Terverifikasi' ? 'Menunggu' : 'Terverifikasi';
    setAlumni((prev) =>
      prev.map((a) =>
        a.id === record.id
          ? { ...a, statusVerifikasi: nextStatus, updatedAt: new Date().toISOString() }
          : a
      )
    );
    logAction(
      'VERIFIKASI',
      'Buku Induk',
      `Mengubah status verifikasi ${record.namaLengkap} (${record.nia}) menjadi ${nextStatus}`
    );
    notify(`Status ${record.namaLengkap} diubah menjadi ${nextStatus}.`);
  };

  const handleUpdateMasterCategory = (
    key: MasterCategoryKey,
    next: MasterItem[],
    logText: string
  ) => {
    setMasterData((prev) => ({ ...prev, [key]: next }));
    logAction('UBAH', 'Master Data', logText);
    notify(logText);
  };

  const handleImportBatch = (records: AlumniRecord[], fileName: string) => {
    setAlumni((prev) => [...records, ...prev]);
    logAction(
      'IMPORT',
      'Import Excel',
      `Mengimpor ${records.length} data alumni dari file ${fileName}`
    );
    notify(`Berhasil mengimpor ${records.length} data alumni baru.`);
  };

  const handleSaveUser = (user: AppUser, isEdit: boolean) => {
    if (isEdit) {
      setUsers((prev) => prev.map((u) => (u.id === user.id ? user : u)));
      logAction('UBAH', 'Manajemen Pengguna', `Memperbarui akun ${user.username} (${user.role})`);
      notify(`Akun ${user.username} berhasil diperbarui.`);
    } else {
      setUsers((prev) => [user, ...prev]);
      logAction('TAMBAH', 'Manajemen Pengguna', `Menambahkan akun ${user.username} (${user.role})`);
      notify(`Akun ${user.username} berhasil dibuat.`);
    }
  };

  const handleDeleteUser = (user: AppUser) => {
    setConfirmState({
      title: 'Hapus Akun Pengguna',
      message: `Hapus akun ${user.nama} (${user.username}) dari sistem?`,
      confirmLabel: 'Hapus Akun',
      onConfirm: () => {
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
        logAction('HAPUS', 'Manajemen Pengguna', `Menghapus akun ${user.username}`);
        notify(`Akun ${user.username} telah dihapus.`, 'info');
        setConfirmState(null);
      },
    });
  };

  const handleCreateBackup = (fileName: string, sizeKb: number) => {
    const entry: BackupEntry = {
      id: generateId('bkp'),
      namaFile: fileName,
      tanggal: new Date().toISOString(),
      actorNama: currentUser?.nama ?? 'Sistem',
      jumlahAlumni: alumni.length,
      ukuranKb: sizeKb,
    };
    setBackups((prev) => [entry, ...prev]);
    logAction('BACKUP', 'Backup & Restore', `Membuat cadangan ${fileName} (${sizeKb} KB)`);
  };

  const handleRestoreData = (
    payload: {
      alumni: AlumniRecord[];
      masterData: MasterDataStore;
      users?: AppUser[];
      institution?: InstitutionSettings;
    },
    fileName: string
  ) => {
    setAlumni(payload.alumni);
    setMasterData(payload.masterData);
    if (payload.users && payload.users.length > 0) {
      setUsers(payload.users);
    }
    if (payload.institution && payload.institution.namaLembaga) {
      setInstitution(payload.institution);
    }
    logAction(
      'RESTORE',
      'Backup & Restore',
      `Memulihkan database dari ${fileName} (${payload.alumni.length} alumni)`
    );
    notify(`Database berhasil dipulihkan dari ${fileName}.`);
  };

  // Show LoginView if signed out or user clicked "Ganti Akun"
  if (!currentUser || showLogin) {
    return (
      <>
        <LoginView
          users={users}
          institution={institution}
          onLoginSuccess={handleLoginSuccess}
        />
        <ToastStack toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
      </>
    );
  }

  const meta = ROUTE_META[safeRoute];
  const isAlumniRole = currentUser.role === 'Alumni';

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
        onLogout={handleLogout}
        onSwitchAccount={() => setShowLogin(true)}
        pageTitle={meta.title}
        pageSubtitle={meta.subtitle}
      >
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
            onToggleVerify={handleToggleVerify}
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
                      <p className="font-mono text-xs text-[#C7A348]">{ownAlumniRecord.nia}</p>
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

                <div className="grid gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                  <ProfileBlock
                    title="Identitas & Kontak"
                    rows={[
                      ['NIS Sebelumnya', ownAlumniRecord.nisSebelumnya],
                      ['Tempat, Tgl Lahir', `${ownAlumniRecord.tempatLahir}, ${formatTanggalID(ownAlumniRecord.tanggalLahir)}`],
                      ['Domisili', `${ownAlumniRecord.kabupaten}, ${ownAlumniRecord.provinsi}`],
                      ['WhatsApp', ownAlumniRecord.noWhatsapp],
                      ['Email', ownAlumniRecord.email],
                    ]}
                  />
                  <ProfileBlock
                    title="Pendidikan Pesantren"
                    rows={[
                      ['Masa Mondok', `${ownAlumniRecord.tahunMasukPesantren} – ${ownAlumniRecord.tahunKeluarPesantren}`],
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
                Akun ini belum ditautkan ke catatan buku induk alumni. Hubungi Administrator Pesantren.
              </div>
            )}
          </div>
        )}

        {safeRoute === 'master_data' && (
          <MasterDataView
            masterData={masterData}
            onUpdateCategory={handleUpdateMasterCategory}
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
              setInstitution(next);
              logAction(
                'UBAH',
                'Pengaturan Lembaga',
                `Memperbarui profil & kop lembaga: ${next.namaLembaga}`
              );
              notify('Pengaturan lembaga berhasil disimpan dan diterapkan.');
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
              setInvitationConfig(next);
              logAction(
                'UBAH',
                'Undangan Alumni',
                `Menyimpan format undangan: ${next.judulAcara} (${next.nomorSurat})`
              );
              notify('Format undangan pertemuan akbar berhasil disimpan.');
            }}
            notify={notify}
          />
        )}

        {safeRoute === 'tracer_study' && (
          <TracerStudyView
            alumni={alumni}
            institution={institution}
            onUpdateAlumni={(updated, summary) => {
              setAlumni((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
              logAction('UBAH', 'Tracer Study', summary);
              notify('Riwayat tracer study berhasil ditambahkan.');
            }}
            notify={notify}
          />
        )}

        {safeRoute === 'pengguna' && (
          <UsersView
            users={users}
            alumni={alumni}
            currentUserId={currentUser.id}
            onSaveUser={handleSaveUser}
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
            onCreateBackup={handleCreateBackup}
            onRestoreData={handleRestoreData}
            notify={notify}
          />
        )}

        {safeRoute === 'audit_log' && <AuditLogView logs={auditLogs} />}
      </SidebarShell>

      {/* Wizard Form Modal */}
      <AlumniFormWizard
        isOpen={wizardOpen}
        onClose={() => {
          setWizardOpen(false);
          setEditingRecord(null);
        }}
        onSave={handleSaveAlumni}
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
