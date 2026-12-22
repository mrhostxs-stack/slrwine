interface BrandCrestProps {
  size?: number;
  className?: string;
}

/**
 * Heritage luxury wine-house crest featuring a beveled antique-gold emblem,
 * stemmed ruby wine chalice silhouette, subtle botanical laurel curves,
 * and engraved SLR monogram.
 */
export function BrandCrest({ size = 48, className = '' }: BrandCrestProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="slr-luxury-gold" x1="10" y1="6" x2="86" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F9E7BE" />
          <stop offset="32%" stopColor="#D9B166" />
          <stop offset="68%" stopColor="#B28538" />
          <stop offset="100%" stopColor="#F2D79B" />
        </linearGradient>

        <linearGradient id="slr-gold-soft" x1="0" y1="0" x2="0" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F6E2B3" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#8E6728" stopOpacity="0.85" />
        </linearGradient>

        <radialGradient id="slr-obsidian-core" cx="50%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#2B1C12" />
          <stop offset="62%" stopColor="#160E09" />
          <stop offset="100%" stopColor="#0C0705" />
        </radialGradient>

        <linearGradient id="slr-ruby-pour" x1="48" y1="18" x2="48" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C12B44" />
          <stop offset="55%" stopColor="#7C1427" />
          <stop offset="100%" stopColor="#460914" />
        </linearGradient>
      </defs>

      {/* Outer beveled diamond-octagonal royal medallion */}
      <path
        d="M48 4 C69 4 86 19 88 41 C90 64 76 84 48 92 C20 84 6 64 8 41 C10 19 27 4 48 4 Z"
        fill="url(#slr-obsidian-core)"
        stroke="url(#slr-luxury-gold)"
        strokeWidth="2.1"
      />
      <path
        d="M48 9.5 C66 9.5 80.5 22.5 82.2 41.5 C83.8 60.5 72 78.2 48 85.4 C24 78.2 12.2 60.5 13.8 41.5 C15.5 22.5 30 9.5 48 9.5 Z"
        stroke="url(#slr-gold-soft)"
        strokeWidth="0.9"
        strokeOpacity="0.7"
      />

      {/* Delicate twin grapevine/laurel arcs */}
      <path
        d="M24 62 C18 52 18 36 27 25"
        stroke="url(#slr-gold-soft)"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />
      <path
        d="M72 62 C78 52 78 36 69 25"
        stroke="url(#slr-gold-soft)"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />
      {/* Left laurel leaves */}
      <ellipse cx="20.5" cy="48" rx="3" ry="1.4" transform="rotate(-38 20.5 48)" fill="url(#slr-luxury-gold)" opacity="0.85" />
      <ellipse cx="20.8" cy="39" rx="3" ry="1.4" transform="rotate(-24 20.8 39)" fill="url(#slr-luxury-gold)" opacity="0.8" />
      <ellipse cx="23.8" cy="30.5" rx="2.8" ry="1.3" transform="rotate(-12 23.8 30.5)" fill="url(#slr-luxury-gold)" opacity="0.72" />
      {/* Right laurel leaves */}
      <ellipse cx="75.5" cy="48" rx="3" ry="1.4" transform="rotate(38 75.5 48)" fill="url(#slr-luxury-gold)" opacity="0.85" />
      <ellipse cx="75.2" cy="39" rx="3" ry="1.4" transform="rotate(24 75.2 39)" fill="url(#slr-luxury-gold)" opacity="0.8" />
      <ellipse cx="72.2" cy="30.5" rx="2.8" ry="1.3" transform="rotate(12 72.2 30.5)" fill="url(#slr-luxury-gold)" opacity="0.72" />

      {/* Top crown star diamond */}
      <path d="M48 13 L50.4 16.5 L48 20 L45.6 16.5 Z" fill="url(#slr-luxury-gold)" />

      {/* Engraved crystal wine goblet silhouette with ruby pour */}
      <path
        d="M41.5 23.5 H54.5 L53.8 31.5 C53.4 35.6 50.9 37.8 48 37.8 C45.1 37.8 42.6 35.6 42.2 31.5 Z"
        fill="url(#slr-ruby-pour)"
        stroke="url(#slr-luxury-gold)"
        strokeWidth="1.15"
      />
      {/* Specular rim highlight inside wine glass */}
      <path
        d="M43.8 26.2 C43.8 29.8 44.3 32.8 45.6 34.4"
        stroke="#FBEFD1"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Goblet stem & base */}
      <line x1="48" y1="37.8" x2="48" y2="43.5" stroke="url(#slr-luxury-gold)" strokeWidth="1.25" />
      <path d="M42.5 43.8 H53.5" stroke="url(#slr-luxury-gold)" strokeWidth="1.3" strokeLinecap="round" />

      {/* Regal SLR serif monogram */}
      <text
        x="48"
        y="61.5"
        textAnchor="middle"
        fill="url(#slr-luxury-gold)"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="19.5"
        fontWeight="700"
        letterSpacing="2.4"
      >
        SLR
      </text>

      {/* Ornate bottom divider */}
      <line x1="29" y1="67" x2="43" y2="67" stroke="url(#slr-gold-soft)" strokeWidth="0.8" strokeOpacity="0.7" />
      <polygon points="48,65 50,67 48,69 46,67" fill="#9E2438" stroke="url(#slr-luxury-gold)" strokeWidth="0.6" />
      <line x1="53" y1="67" x2="67" y2="67" stroke="url(#slr-gold-soft)" strokeWidth="0.8" strokeOpacity="0.7" />

      {/* Crisp subtitle */}
      <text
        x="48"
        y="76"
        textAnchor="middle"
        fill="#E8CFA0"
        fontFamily="DM Sans, sans-serif"
        fontSize="5.6"
        fontWeight="600"
        letterSpacing="2.2"
      >
        SPIRITS
      </text>
    </svg>
  );
}
