import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { Cloud, LogOut, ShieldCheck } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { InstitutionSettings } from '../types';
import { PesantrenLogo } from './PesantrenLogo';

interface LoginViewProps {
  institution: InstitutionSettings;
  authError?: string;
  signedInEmail?: string | null;
  onSignOut?: () => void;
}

export function LoginView({
  institution,
  authError,
  signedInEmail,
  onSignOut,
}: LoginViewProps) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setError('Login dibatalkan. Silakan coba klik kembali.');
      } else if (code === 'auth/popup-blocked') {
        setError('Jendela login Google diblokir oleh browser. Izinkan pop-up lalu coba lagi.');
      } else if (code === 'auth/network-request-failed') {
        setError('Koneksi internet bermasalah. Pastikan perangkat terhubung ke jaringan.');
      } else {
        setError(
          err instanceof Error
            ? `Gagal masuk dengan Google: ${err.message}`
            : 'Gagal masuk dengan akun Google.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const displayError = authError || error;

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
            <p className="font-mono text-xs text-[#C7A348]">{institution.website}</p>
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
              &ldquo;{institution.tagline}&rdquo;
            </p>
          )}
        </div>

        <div className="space-y-2 text-xs text-[#DCE5DD]/80">
          <p className="flex items-center gap-2">
            <Cloud className="h-4 w-4 shrink-0 text-[#C7A348]" />
            Tersinkronisasi otomatis antar HP, laptop, dan seluruh browser.
          </p>
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#C7A348]" />
            Akses dilindungi autentikasi Google dan hak akses per peran.
          </p>
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="flex items-center justify-center bg-[#F5F6F3] px-6 py-12 lg:col-span-7">
        <div className="w-full max-w-md rounded-lg border border-[#DFE3DA] bg-white p-8">
          <h2 className="font-serif text-2xl font-semibold text-[#171D18]">
            Masuk ke Database Online
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#556056]">
            Masuk menggunakan akun Google terdaftar untuk mengelola atau melihat Buku Induk Alumni secara langsung dari HP maupun laptop.
          </p>

          {displayError && (
            <div className="mt-5 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed font-medium text-red-700">
              {displayError}
            </div>
          )}

          {signedInEmail ? (
            <div className="mt-6 space-y-3">
              <div className="rounded-md border border-[#DFE3DA] bg-[#F9FAF7] px-3.5 py-3 text-xs text-[#3B463C]">
                Akun aktif saat ini:{' '}
                <span className="font-mono font-semibold text-[#171D18]">
                  {signedInEmail}
                </span>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#14532D] text-sm font-medium text-white transition-colors hover:bg-[#0E3A20]"
              >
                <LogOut className="h-4 w-4" />
                Keluar &amp; Gunakan Akun Google Lain
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="mt-6 flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-md border border-[#CBD3C4] bg-white px-4 text-sm font-semibold text-[#171D18] shadow-xs transition-colors hover:border-[#14532D] hover:bg-[#F9FAF7] disabled:opacity-60"
            >
              <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              {loading ? 'Menghubungkan ke Google...' : 'Masuk dengan Akun Google'}
            </button>
          )}

          <div className="mt-7 border-t border-[#DFE3DA] pt-5 text-xs leading-relaxed text-[#556056]">
            <p className="font-semibold text-[#171D18]">Cara menambahkan pengurus / alumni lain:</p>
            <p className="mt-1">
              Super Administrator cukup mendaftarkan alamat email Google Administrator, Operator, atau Alumni melalui menu <span className="font-medium text-[#14532D]">Manajemen Pengguna</span> agar mereka bisa login dari perangkat masing-masing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
