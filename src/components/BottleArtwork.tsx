import { SpiritProduct } from '../data/catalog';

interface BottleArtworkProps {
  product: SpiritProduct;
  className?: string;
}

/**
 * Museum-grade sculpted bottle SVG rendered uniquely per spirit category,
 * liquid palette, foil collar, and label aesthetic. Ensures seamless dark-studio
 * cohesion across the catalog with zero harsh white boxes.
 */
export function BottleArtwork({ product, className = '' }: BottleArtworkProps) {
  const {
    id,
    brand,
    category,
    age,
    silhouette,
    glassTint,
    liquidTint,
    foilTint,
    labelTint,
    accentTint,
  } = product;

  const isLightLabel =
    labelTint.toLowerCase().startsWith('#e') ||
    labelTint.toLowerCase().startsWith('#f');
  const labelTextPrimary = isLightLabel ? '#1F1711' : '#F2E7D2';
  const labelTextMuted = isLightLabel ? '#6B5A48' : '#CFA968';
  const uid = id.replace(/[^a-z0-9]/gi, '');

  const shortBrand = brand.length > 13 ? brand.split(' ')[0] : brand;
  const subLabel = age ? age.toUpperCase() : category;

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Soft warm pedestal backlight */}
      <div
        className="pointer-events-none absolute inset-x-8 bottom-4 h-16 rounded-full blur-2xl opacity-45 transition-opacity duration-500 group-hover:opacity-75"
        style={{
          background: `radial-gradient(ellipse at center, ${liquidTint} 0%, transparent 72%)`,
        }}
      />

      <svg
        viewBox="0 0 180 280"
        className="relative h-full w-auto max-h-[250px] drop-shadow-[0_18px_22px_rgba(0,0,0,0.65)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`${product.brand} ${product.name}`}
      >
        <defs>
          <linearGradient id={`glass-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={glassTint} stopOpacity="0.96" />
            <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="52%" stopColor={liquidTint} stopOpacity="0.88" />
            <stop offset="82%" stopColor={glassTint} stopOpacity="0.92" />
            <stop offset="100%" stopColor="#090705" stopOpacity="0.98" />
          </linearGradient>

          <linearGradient id={`liquid-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={liquidTint} stopOpacity="0.72" />
            <stop offset="55%" stopColor={liquidTint} stopOpacity="0.96" />
            <stop offset="100%" stopColor="#1A0D05" stopOpacity="0.98" />
          </linearGradient>

          <linearGradient id={`foil-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={foilTint} stopOpacity="0.72" />
            <stop offset="38%" stopColor="#FFF5DF" stopOpacity="0.92" />
            <stop offset="72%" stopColor={foilTint} />
            <stop offset="100%" stopColor="#3B2B17" />
          </linearGradient>

          <linearGradient id={`sheen-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <radialGradient id={`shadow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="90" cy="264" rx="48" ry="8" fill={`url(#shadow-${uid})`} />

        {/* === SILHOUETTE BODIES === */}
        {silhouette === 'wine' || silhouette === 'champagne' ? (
          <g>
            {/* Cork/Foil neck */}
            <rect x="78" y="20" width="24" height="12" rx="2" fill={`url(#foil-${uid})`} />
            <path
              d="M78 32 L76 82 C76 92 50 108 50 138 L50 248 C50 256 56 260 66 260 L114 260 C124 260 130 256 130 248 L130 138 C130 108 104 92 104 82 L102 32 Z"
              fill={glassTint}
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
            />
            <path
              d="M79 32 L77 82 C77 91 52 107 52 138 L52 246 C52 253 58 257 66 257 L114 257 C122 257 128 253 128 246 L128 138 C128 107 103 91 103 82 L101 32 Z"
              fill={`url(#liquid-${uid})`}
              opacity="0.7"
            />
            {/* Foil capsule */}
            <path
              d={
                silhouette === 'champagne'
                  ? 'M78 20 L102 20 L105 90 L75 90 Z'
                  : 'M78 20 L102 20 L103 60 L77 60 Z'
              }
              fill={`url(#foil-${uid})`}
            />
            {/* Left vertical glass highlight */}
            <path
              d="M60 132 C60 116 74 102 78 96 L78 244 C66 244 60 240 60 232 Z"
              fill={`url(#sheen-${uid})`}
            />
            {/* Wine Label */}
            <rect
              x="56"
              y="148"
              width="68"
              height="74"
              rx="1.5"
              fill={labelTint}
              stroke={accentTint}
              strokeWidth="0.9"
            />
            <rect
              x="60"
              y="152"
              width="60"
              height="66"
              rx="0.5"
              stroke={accentTint}
              strokeOpacity="0.45"
              strokeWidth="0.6"
            />
            <text
              x="90"
              y="174"
              textAnchor="middle"
              fill={labelTextMuted}
              fontFamily="DM Sans, sans-serif"
              fontSize="6.5"
              letterSpacing="1.8"
            >
              {silhouette === 'champagne' ? 'BRUT CUVEE' : 'GRAND RESERVE'}
            </text>
            <text
              x="90"
              y="192"
              textAnchor="middle"
              fill={labelTextPrimary}
              fontFamily="Cinzel, Georgia, serif"
              fontSize="10"
              fontWeight="600"
              letterSpacing="0.8"
            >
              {shortBrand}
            </text>
            <line x1="72" y1="199" x2="108" y2="199" stroke={accentTint} strokeWidth="0.7" />
            <text
              x="90"
              y="211"
              textAnchor="middle"
              fill={labelTextMuted}
              fontFamily="DM Sans, sans-serif"
              fontSize="6"
              letterSpacing="1.2"
            >
              {subLabel}
            </text>
          </g>
        ) : silhouette === 'vodka' ? (
          <g>
            {/* Slender French tapered bottle */}
            <rect x="81" y="18" width="18" height="16" rx="3" fill={`url(#foil-${uid})`} />
            <path
              d="M82 34 L77 108 L55 244 C54 254 62 260 72 260 L108 260 C118 260 126 254 125 244 L103 108 L98 34 Z"
              fill={glassTint}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1"
            />
            <path
              d="M80 112 L59 242 C58 250 64 255 72 255 L108 255 C116 255 122 250 121 242 L100 112 Z"
              fill={`url(#liquid-${uid})`}
              opacity="0.72"
            />
            <path d="M84 44 L67 242 L74 242 L88 44 Z" fill={`url(#sheen-${uid})`} />
            <rect
              x="66"
              y="190"
              width="48"
              height="42"
              rx="1.5"
              fill={labelTint}
              stroke={accentTint}
              strokeWidth="0.9"
            />
            <text
              x="90"
              y="210"
              textAnchor="middle"
              fill={labelTextPrimary}
              fontFamily="Cinzel, Georgia, serif"
              fontSize="10"
              fontWeight="600"
              letterSpacing="1"
            >
              {shortBrand}
            </text>
            <text
              x="90"
              y="223"
              textAnchor="middle"
              fill={labelTextMuted}
              fontFamily="DM Sans, sans-serif"
              fontSize="6"
              letterSpacing="1.6"
            >
              VODKA
            </text>
          </g>
        ) : silhouette === 'tequila' || silhouette === 'brandy' || silhouette === 'rum' ? (
          <g>
            {/* Wide sculpted flask / decanter style */}
            <rect x="74" y="34" width="32" height="22" rx="4" fill={`url(#foil-${uid})`} />
            <rect x="79" y="56" width="22" height="22" fill={glassTint} />
            <path
              d="M79 76 C60 80 42 96 42 128 L42 232 C42 250 56 260 76 260 L104 260 C124 260 138 250 138 232 L138 128 C138 96 120 80 101 76 Z"
              fill={glassTint}
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1"
            />
            <path
              d="M47 128 C47 104 62 94 90 94 C118 94 133 104 133 128 L133 230 C133 245 121 253 104 253 L76 253 C59 253 47 245 47 230 Z"
              fill={`url(#liquid-${uid})`}
            />
            {/* Specular highlight */}
            <path
              d="M54 128 C54 112 64 102 74 100 L66 238 C58 236 54 228 54 218 Z"
              fill={`url(#sheen-${uid})`}
            />
            {/* Heavy crystal base */}
            <rect x="46" y="242" width="88" height="12" rx="5" fill="#FFFFFF" fillOpacity="0.1" />
            {/* Label */}
            <rect
              x="54"
              y="148"
              width="72"
              height="68"
              rx="2"
              fill={labelTint}
              stroke={accentTint}
              strokeWidth="1"
            />
            <text
              x="90"
              y="170"
              textAnchor="middle"
              fill={labelTextMuted}
              fontFamily="DM Sans, sans-serif"
              fontSize="6"
              letterSpacing="1.8"
            >
              {subLabel}
            </text>
            <text
              x="90"
              y="189"
              textAnchor="middle"
              fill={labelTextPrimary}
              fontFamily="Cinzel, Georgia, serif"
              fontSize="10.5"
              fontWeight="600"
              letterSpacing="0.8"
            >
              {shortBrand}
            </text>
            <line x1="70" y1="196" x2="110" y2="196" stroke={accentTint} strokeWidth="0.7" />
            <text
              x="90"
              y="207"
              textAnchor="middle"
              fill={labelTextMuted}
              fontFamily="DM Sans, sans-serif"
              fontSize="5.8"
              letterSpacing="1.4"
            >
              {category}
            </text>
          </g>
        ) : silhouette === 'decanter' ? (
          <g>
            {/* Cut crystal stopper */}
            <polygon
              points="78,18 102,18 108,36 96,46 84,46 72,36"
              fill="rgba(245,239,230,0.85)"
              stroke={accentTint}
              strokeWidth="1"
            />
            <rect x="78" y="46" width="24" height="14" rx="2" fill={`url(#foil-${uid})`} />
            <polygon
              points="78,60 102,60 134,116 124,254 56,254 46,116"
              fill={glassTint}
              stroke={accentTint}
              strokeOpacity="0.4"
              strokeWidth="1.2"
            />
            <polygon
              points="74,98 106,98 126,124 118,244 62,244 54,124"
              fill={`url(#liquid-${uid})`}
            />
            {/* Facet lines */}
            <line x1="90" y1="60" x2="90" y2="254" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" />
            <line x1="68" y1="104" x2="62" y2="250" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="0.9" />
            <line x1="112" y1="104" x2="118" y2="250" stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="0.9" />
            <rect
              x="60"
              y="156"
              width="60"
              height="52"
              fill={labelTint}
              stroke={accentTint}
              strokeWidth="1"
            />
            <text
              x="90"
              y="176"
              textAnchor="middle"
              fill={labelTextMuted}
              fontFamily="DM Sans, sans-serif"
              fontSize="6"
              letterSpacing="1.6"
            >
              {subLabel}
            </text>
            <text
              x="90"
              y="194"
              textAnchor="middle"
              fill={labelTextPrimary}
              fontFamily="Cinzel, Georgia, serif"
              fontSize="10"
              fontWeight="600"
              letterSpacing="1"
            >
              {shortBrand}
            </text>
          </g>
        ) : (
          <g>
            {/* Classic cylindrical whisky / gin / liqueur apothecary bottle */}
            <rect x="75" y="28" width="30" height="18" rx="3" fill={`url(#foil-${uid})`} />
            <rect x="78" y="46" width="24" height="32" fill={`url(#foil-${uid})`} opacity="0.9" />
            <path
              d="M78 76 C58 84 48 100 48 122 L48 242 C48 254 56 260 68 260 L112 260 C124 260 132 254 132 242 L132 122 C132 100 122 84 102 76 Z"
              fill={glassTint}
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
            />
            <path
              d="M52 122 C52 104 62 92 90 92 C118 92 128 104 128 122 L128 240 C128 249 122 254 112 254 L68 254 C58 254 52 249 52 240 Z"
              fill={`url(#liquid-${uid})`}
            />
            {/* Specular vertical rim */}
            <path
              d="M58 118 C58 106 64 98 72 95 L68 244 C61 242 58 236 58 228 Z"
              fill={`url(#sheen-${uid})`}
            />
            <rect
              x="54"
              y="142"
              width="72"
              height="74"
              rx="1.5"
              fill={labelTint}
              stroke={accentTint}
              strokeWidth="0.9"
            />
            <rect
              x="58"
              y="146"
              width="64"
              height="66"
              stroke={accentTint}
              strokeOpacity="0.4"
              strokeWidth="0.6"
            />
            <text
              x="90"
              y="167"
              textAnchor="middle"
              fill={labelTextMuted}
              fontFamily="DM Sans, sans-serif"
              fontSize="6"
              letterSpacing="1.6"
            >
              {subLabel}
            </text>
            <text
              x="90"
              y="186"
              textAnchor="middle"
              fill={labelTextPrimary}
              fontFamily="Cinzel, Georgia, serif"
              fontSize="10.2"
              fontWeight="600"
              letterSpacing="0.8"
            >
              {shortBrand}
            </text>
            <line x1="70" y1="194" x2="110" y2="194" stroke={accentTint} strokeWidth="0.7" />
            <text
              x="90"
              y="205"
              textAnchor="middle"
              fill={labelTextMuted}
              fontFamily="DM Sans, sans-serif"
              fontSize="5.8"
              letterSpacing="1.5"
            >
              {category}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
