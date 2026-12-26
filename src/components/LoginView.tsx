import { useMemo, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { AppUser, InstitutionSettings } from '../types';
import { fallbackDigest, verifyPassword } from '../utils/security';
import { PesantrenLogo } from './PesantrenLogo';

interface LoginViewProps {
  users: AppUser[];
  institution: InstitutionSettings;
  onLoginSuccess: (user: AppUser) => void;
}

const DEMO_HINTS = [
  { label: 'Super Administrator', user: 'superadmin', pass: 'miftahulihsan' },
  { label: 'Administrator', user: 'admin', pass: 'admin123' },
  { label: 'Operator', user: 'operator', pass: 'operator123' },
  { label: 'Alumni (Nadia)', user: 'MI-2014-0001', pass: 'alumni123' },
];

export function LoginView({ users, institution, onLoginSuccess }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const hintCards = useMemo(
    () =>
      DEMO_HINTS.map((h) => {
        const expectedHash = fallbackDigest(`mi_salt_2026:${h.pass}`);
        const exactDefault = users.some(
          (u) =>
            u.aktif &&
            u.username.toLowerCase() === h.user.toLowerCase() &&
            u.passwordHash === expectedHash
        );
        const roleKey =
          h.label === 'Super Administrator'
            ? 'Super Administrator'
            : h.label === 'Administrator'
            ? 'Administrator'
            : h.label === 'Operator'
            ? 'Operator'
            : 'Alumni';
        const roleExists = users.some((u) => u.role === roleKey);
        const roleActive = users.some((u) => u.role === roleKey && u.aktif);
        return { ...h, exactDefault, roleExists, roleActive };
      }),
    [users]
  );

  const hasCustomized = hintCards.some((c) => !c.exactDefault);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const target = users.find(
        (u) =>
          u.username.toLowerCase() === username.trim().toLowerCase() ||
          u.email.toLowerCase() === username.trim().toLowerCase()
      );
      if (!target) {
        setError('Nama pengguna atau email tidak ditemukan.');
        return;
      }
      if (!target.aktif) {
        setError('Akun ini sedang dinonaktifkan oleh Super Administrator.');
        return;
      }
      const ok = await verifyPassword(password, target.passwordHash);
      if (!ok) {
        setError('Kata sandi tidak sesuai.');
        return;
      }
      onLoginSuccess(target);
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setError('');
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left Institutional Panel */}
      <div className="flex flex-col justify-between bg-[#0E3A20] px-8 py-12 text-white lg:col-span-5 lg:px-12">
        <div className="flex items-center gap-3.5">
          <PesantrenLogo
            className="h-12 w-12 shrink-0"
            variant="gold"
            logoUrl={institution.logoUrl}
            alt={institution.namaLembaga}
          />
          <div>
            <p className="font-serif text-xl font-semibold">
              {institution.namaSingkat || institution.namaLembaga}
            </p>
            <p className="font-mono text-xs text-[#C7A348]">
              {institution.website}
            </p>
          </div>
        </div>

        <div className="my-12 lg:my-0">
          <p className="text-xs font-medium tracking-wide text-[#C7A348]">
            Sistem Informasi Administrasi
          </p>
          <h1 className="mt-3 font-serif text-3xl leading-tight font-semibold sm:text-4xl">
            Buku Induk Digital Alumni {institution.namaLembaga}
          </h1>
          {institution.tagline && (
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#DCE5DD]">
              “{institution.tagline}”
            </p>
          )}
        </div>

        <p className="text-xs text-[#DCE5DD]/70">
          Dilengkapi Master Data, Formulir Induk A–F, Import/Export Excel, Kartu QR,
          Tracer Study, Audit Log, dan Skema SQL cPanel.
        </p>
      </div>

      {/* Right Login Form */}
      <div className="flex items-center justify-center bg-[#F5F6F3] px-6 py-12 lg:col-span-7">
        <div className="w-full max-w-md rounded-lg border border-[#DFE3DA] bg-white p-8">
          <h2 className="font-serif text-2xl font-semibold text-[#171D18]">
            Masuk ke Sistem
          </h2>
          <p className="mt-1 text-sm text-[#556056]">
            Gunakan akun Super Admin, Administrator, Operator, atau Alumni Anda.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#556056]">
                Username / Email / NIA
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="superadmin atau MI-2014-0001"
                className="h-11 w-full rounded-md border border-[#DFE3DA] bg-white px-3.5 text-sm text-[#171D18] focus:border-[#14532D] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#556056]">
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="h-11 w-full rounded-md border border-[#DFE3DA] bg-white pr-11 pl-3.5 text-sm text-[#171D18] focus:border-[#14532D] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#556056] hover:text-[#14532D]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-11 w-full cursor-pointer rounded-md bg-[#14532D] text-sm font-medium text-white transition-colors hover:bg-[#0E3A20] disabled:opacity-60"
            >
              {loading ? 'Memeriksa...' : 'Masuk'}
            </button>
          </form>

          {/* Role Status & Default Quick-Fill */}
          <div className="mt-8 border-t border-[#DFE3DA] pt-5">
            <p className="text-xs font-medium text-[#556056]">
              Akun Uji Coba (klik akun default untuk isi otomatis):
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {hintCards.map((h) =>
                h.exactDefault ? (
                  <button
                    key={h.user}
                    type="button"
                    onClick={() => quickFill(h.user, h.pass)}
                    className="cursor-pointer rounded-md border border-[#DFE3DA] bg-[#F5F6F3] px-3 py-2 text-left text-xs transition-colors hover:border-[#14532D] hover:bg-white"
                  >
                    <p className="font-medium text-[#171D18]">{h.label}</p>
                    <p className="font-mono text-[11px] text-[#556056]">{h.user}</p>
                  </button>
                ) : (
                  <div
                    key={h.user}
                    className="rounded-md border border-dashed border-[#CBD3C4] bg-[#F9FAF7] px-3 py-2 text-left text-xs"
                  >
                    <p className="font-medium text-[#171D18]">{h.label}</p>
                    <p className="text-[11px] text-[#556056]">
                      {!h.roleExists
                        ? 'Tidak ditemukan'
                        : !h.roleActive
                        ? 'Akun nonaktif'
                        : 'Sandi/username kustom'}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>

          {hasCustomized && (
            <p className="mt-4 text-[11px] leading-relaxed text-[#6B766C]">
              Akun bertanda &ldquo;Sandi/username kustom&rdquo; tetap ada—silakan masuk menggunakan username dan kata sandi terbaru lewat formulir di atas.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
