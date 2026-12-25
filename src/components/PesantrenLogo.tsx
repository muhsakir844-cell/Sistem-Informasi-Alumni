interface PesantrenLogoProps {
  className?: string;
  variant?: 'gold' | 'dark' | 'light';
  logoUrl?: string;
  alt?: string;
}

export function PesantrenLogo({
  className = 'h-10 w-10',
  variant = 'gold',
  logoUrl,
  alt = 'Logo Lembaga',
}: PesantrenLogoProps) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={alt}
        className={`${className} rounded-md object-contain`}
      />
    );
  }

  const strokeMain =
    variant === 'gold' ? '#C7A348' : variant === 'light' ? '#FFFFFF' : '#14532D';
  const strokeAccent =
    variant === 'gold' ? '#F3E5AB' : variant === 'light' ? '#C7A348' : '#B08D3B';
  const fillBg =
    variant === 'gold' ? '#0E3A20' : variant === 'light' ? 'transparent' : '#F7F1DF';

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      aria-label="Logo Pondok Pesantren Miftahul Ihsan"
    >
      {/* Eight-pointed Islamic star shield */}
      <path
        d="M32 4 L40 12 L52 12 L52 24 L60 32 L52 40 L52 52 L40 52 L32 60 L24 52 L12 52 L12 40 L4 32 L12 24 L12 12 L24 12 Z"
        fill={fillBg}
        stroke={strokeMain}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Inner arch / dome */}
      <path
        d="M21 44 V29 C21 22.5 26 18 32 15 C38 18 43 22.5 43 29 V44"
        stroke={strokeAccent}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Open kitab / book symbol */}
      <path
        d="M19 38 C24 36.5 29 37 32 39.5 C35 37 40 36.5 45 38 V44 C40 42.5 35 43 32 45 C29 43 24 42.5 19 44 Z"
        fill={strokeMain}
        fillOpacity="0.22"
        stroke={strokeAccent}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Vertical spine & star finial */}
      <line x1="32" y1="39.5" x2="32" y2="45" stroke={strokeAccent} strokeWidth="1.75" />
      <circle cx="32" cy="24" r="2.5" fill={strokeAccent} />
      <path d="M32 18 V20.5 M27 24 H29 M35 24 H37" stroke={strokeAccent} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
