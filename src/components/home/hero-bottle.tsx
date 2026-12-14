// Decorative perfume bottle illustration (inline SVG, no external image to break)
export function HeroBottle() {
  return (
    <svg viewBox="0 0 260 340" className="h-full w-full" role="img" aria-label="Elegant perfume bottle">
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3dca0" />
          <stop offset="0.5" stopColor="#c9a24c" />
          <stop offset="1" stopColor="#8a6a24" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#d9b866" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="liquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8c878" stopOpacity="0.9" />
          <stop offset="1" stopColor="#b8923f" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <ellipse cx="130" cy="316" rx="88" ry="12" fill="#000" opacity="0.14" />
      <rect x="98" y="14" width="64" height="44" rx="8" fill="url(#gold)" />
      <rect x="108" y="58" width="44" height="22" rx="4" fill="url(#gold)" opacity="0.9" />
      <rect x="38" y="78" width="184" height="226" rx="34" fill="url(#glass)" stroke="#c9a24c" strokeWidth="2.5" />
      <rect x="50" y="150" width="160" height="142" rx="24" fill="url(#liquid)" />
      <rect x="78" y="176" width="104" height="82" rx="6" fill="#faf6ee" opacity="0.94" stroke="#c9a24c" strokeWidth="1.5" />
      <text x="130" y="214" textAnchor="middle" fontFamily="Georgia, serif" fontSize="24" fontWeight="700" fill="#231e1a">TS</text>
      <text x="130" y="236" textAnchor="middle" fontFamily="Georgia, serif" fontSize="9" letterSpacing="3" fill="#86671f">TWINSCENT</text>
      <path d="M62 100 C58 150 58 210 66 270" stroke="#fff" strokeOpacity="0.75" strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="226" cy="64" r="3" fill="#c9a24c" />
      <circle cx="30" cy="120" r="2.5" fill="#c9a24c" />
      <circle cx="238" cy="150" r="2" fill="#c9a24c" />
    </svg>
  );
}
