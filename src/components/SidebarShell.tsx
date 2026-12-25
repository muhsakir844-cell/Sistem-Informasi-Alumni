import { useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  CreditCard,
  Database,
  FileSpreadsheet,
  HardDriveDownload,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { AppRoute, AppUser, InstitutionSettings, UserRole } from '../types';
import { PesantrenLogo } from './PesantrenLogo';

interface SidebarShellProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  currentUser: AppUser;
  institution: InstitutionSettings;
  onLogout: () => void;
  onSwitchAccount: () => void;
  pageTitle: string;
  pageSubtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

interface NavItem {
  id: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  section: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: ['Super Administrator', 'Administrator', 'Operator'],
    section: 'Utama',
  },
  {
    id: 'buku_induk',
    label: 'Buku Induk Alumni',
    icon: BookOpen,
    roles: ['Super Administrator', 'Administrator', 'Operator'],
    section: 'Utama',
  },
  {
    id: 'profil_saya',
    label: 'Data Pribadi Saya',
    icon: UserCheck,
    roles: ['Alumni'],
    section: 'Portal Alumni',
  },
  {
    id: 'kartu_alumni',
    label: 'Kartu Identitas Alumni',
    icon: CreditCard,
    roles: ['Super Administrator', 'Administrator', 'Operator', 'Alumni'],
    section: 'Layanan',
  },
  {
    id: 'tracer_study',
    label: 'Tracer Study',
    icon: BarChart3,
    roles: ['Super Administrator', 'Administrator', 'Operator'],
    section: 'Layanan',
  },
  {
    id: 'import_export',
    label: 'Import & Export Excel',
    icon: FileSpreadsheet,
    roles: ['Super Administrator', 'Administrator', 'Operator'],
    section: 'Layanan',
  },
  {
    id: 'undangan_alumni',
    label: 'Undangan Pertemuan Akbar',
    icon: Mail,
    roles: ['Super Administrator', 'Administrator', 'Operator'],
    section: 'Layanan',
  },
  {
    id: 'master_data',
    label: 'Master Data',
    icon: Database,
    roles: ['Super Administrator', 'Administrator'],
    section: 'Administrasi',
  },
  {
    id: 'pengaturan_lembaga',
    label: 'Pengaturan Lembaga',
    icon: Settings,
    roles: ['Super Administrator', 'Administrator'],
    section: 'Administrasi',
  },
  {
    id: 'pengguna',
    label: 'Manajemen Pengguna',
    icon: Users,
    roles: ['Super Administrator'],
    section: 'Administrasi',
  },
  {
    id: 'backup_restore',
    label: 'Backup, Restore & SQL',
    icon: HardDriveDownload,
    roles: ['Super Administrator'],
    section: 'Sistem',
  },
  {
    id: 'audit_log',
    label: 'Audit Log Aktivitas',
    icon: Activity,
    roles: ['Super Administrator', 'Administrator'],
    section: 'Sistem',
  },
];

export function SidebarShell({
  activeRoute,
  onNavigate,
  currentUser,
  institution,
  onLogout,
  onSwitchAccount,
  pageTitle,
  pageSubtitle,
  headerAction,
  children,
}: SidebarShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(currentUser.role)
  );
  const sections = Array.from(new Set(visibleItems.map((i) => i.section)));

  const handleNav = (id: AppRoute) => {
    onNavigate(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0E3A20] text-[#ECF2EC]">
      {/* Brand Block */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <PesantrenLogo
          className="h-10 w-10 shrink-0"
          variant="gold"
          logoUrl={institution.logoUrl}
          alt={institution.namaLembaga}
        />
        <div className="min-w-0">
          <p className="truncate font-serif text-base font-semibold tracking-tight text-white">
            {institution.namaSingkat || institution.namaLembaga}
          </p>
          <p className="truncate text-[11px] text-[#C7A348]">
            Buku Induk Digital
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Menu navigasi">
        {sections.map((sec) => (
          <div key={sec} className="mb-5">
            <p className="px-3 pb-1.5 text-[11px] font-medium tracking-wide text-white/45">
              {sec}
            </p>
            <div className="space-y-0.5">
              {visibleItems
                .filter((item) => item.section === sec)
                .map((item) => {
                  const Icon = item.icon;
                  const active = activeRoute === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`group flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-white/12 text-white'
                          : 'text-[#DCE5DD]/80 hover:bg-white/7 hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-[#C7A348]' : 'text-[#DCE5DD]/65 group-hover:text-white'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      {/* Current User Panel */}
      <div className="border-t border-white/10 p-4">
        <div className="rounded-md bg-white/6 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-white">
            {currentUser.nama}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[#C7A348]">
            {currentUser.role}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={onSwitchAccount}
            className="cursor-pointer rounded px-2 py-1.5 text-[#DCE5DD]/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            Ganti Akun
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded px-2 py-1.5 text-[#DCE5DD]/80 transition-colors hover:bg-red-500/20 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F6F3] text-[#171D18]">
      {/* Desktop Fixed Sidebar */}
      <aside className="print-hidden hidden w-64 shrink-0 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="print-hidden fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[85vw]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup navigasi"
              className="absolute top-4 right-3 z-20 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-white/80 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Clean Contextual Top Bar */}
        <header className="print-hidden sticky top-0 z-20 border-b border-[#DFE3DA] bg-white/95 backdrop-blur-sm">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Buka menu navigasi"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#DFE3DA] text-[#171D18] hover:bg-[#ECEEE8] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-serif text-lg font-semibold text-[#171D18] sm:text-xl">
                  {pageTitle}
                </h1>
                {pageSubtitle && (
                  <p className="hidden truncate text-xs text-[#556056] sm:block">
                    {pageSubtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              {headerAction}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>

        {/* Quiet Institutional Footer */}
        <footer className="print-hidden mt-auto border-t border-[#DFE3DA] bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 text-xs text-[#556056] sm:flex-row sm:items-center">
            <p>
              Buku Induk Digital Alumni · {institution.namaLembaga}
              {institution.website ? (
                <>
                  {' · '}
                  <span className="font-mono">{institution.website}</span>
                </>
              ) : null}
            </p>
            {institution.tagline && (
              <p className="italic">“{institution.tagline}”</p>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
