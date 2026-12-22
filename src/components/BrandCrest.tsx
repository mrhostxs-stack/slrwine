import { useId } from 'react';

interface BrandCrestProps {
  size?: number;
  className?: string;
}

/**
 * Architectural luxury spirits house seal: a double-beveled chamfered octagon
 * gold decanter plaque framing a three-point royal crown, faceted ruby cabochon,
 * and engraved SLR monogram. Uses scoped gradient IDs so multiple crests render
 * cleanly across header, footer, checkout, and entrance doors.
 */
export function BrandCrest({ size = 48, className = '' }: BrandCrestProps) {
  const uid = useId().replace(/:/g, '');
  const goldOuter = `${uid}-gold-outer`;
  const goldBevel = `${uid}-gold-bevel`;
  const goldFace = `${uid}-gold-face`;
  const coreBg = `${uid}-core-bg`;
  const rubyGem = `${uid}-ruby-gem`;
  const glassSheen = `${uid}-glass-sheen`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={goldOuter} x1="12" y1="6" x2="88" y2="94" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0C8" />
          <stop offset="28%" stopColor="#E1B96B" />
          <stop offset="56%" stopColor="#A97B31" />
          <stop offset="82%" stopColor="#E7C57D" />
          <stop offset="100%" stopColor="#8A6120" />
        </linearGradient>

        <linearGradient id={goldBevel} x1="50" y1="8" x2="50" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBE9BC" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#C9A25B" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#7A561F" stopOpacity="0.9" />
        </linearGradient>

        <linearGradient id={goldFace} x1="50" y1="36" x2="50" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF3D1" />
          <stop offset="48%" stopColor="#E2BC72" />
          <stop offset="100%" stopColor="#B6873A" />
        </linearGradient>

        <radialGradient id={coreBg} cx="50%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#3B1A1D" />
          <stop offset="42%" stopColor="#1E130D" />
          <stop offset="100%" stopColor="#0C0806" />
        </radialGradient>

        <linearGradient id={rubyGem} x1="46" y1="18" x2="54" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E13E59" />
          <stop offset="52%" stopColor="#8D162B" />
          <stop offset="100%" stopColor="#460914" />
        </linearGradient>

        <linearGradient id={glassSheen} x1="16" y1="10" x2="66" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF4DA" stopOpacity="0.14" />
          <stop offset="46%" stopColor="#FFF4DA" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#FFF4DA" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Outer sculpted chamfered-octagon decanter plaque */}
      <path
        d="M32 6 H68 Q71 6 73 8 L90 25 Q92 27 92 30 V70 Q92 73 90 75 L73 92 Q71 94 68 94 H32 Q29 94 27 92 L10 75 Q8 73 8 70 V30 Q8 27 10 25 L27 8 Q29 6 32 6 Z"
        fill={`url(#${coreBg})`}
        stroke={`url(#${goldOuter})`}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />

      {/* Subtle diagonal crystal specular sheen across upper plaque */}
      <path
        d="M32 8.5 H68 L89.5 30 V50 L14 68 V30 L32 8.5 Z"
        fill={`url(#${glassSheen})`}
      />

      {/* Crisp inner hairline beveled frame */}
      <path
        d="M34 11.5 H66 Q68 11.5 69.5 13 L85 28.5 Q86.5 30 86.5 32 V68 Q86.5 70 85 71.5 L69.5 87 Q68 88.5 66 88.5 H34 Q32 88.5 30.5 87 L15 71.5 Q13.5 70 13.5 68 V32 Q13.5 30 15 28.5 L30.5 13 Q32 11.5 34 11.5 Z"
        stroke={`url(#${goldBevel})`}
        strokeWidth="1.05"
        strokeLinejoin="round"
      />

      {/* Cardinal compass ticks grounding the seal */}
      <line x1="50" y1="6" x2="50" y2="11.5" stroke="#FFF0C8" strokeWidth="1.3" strokeOpacity="0.85" />
      <line x1="50" y1="88.5" x2="50" y2="94" stroke="#E1B96B" strokeWidth="1.3" strokeOpacity="0.8" />
      <line x1="8" y1="50" x2="13.5" y2="50" stroke="#E1B96B" strokeWidth="1.3" strokeOpacity="0.8" />
      <line x1="86.5" y1="50" x2="92" y2="50" stroke="#E1B96B" strokeWidth="1.3" strokeOpacity="0.8" />

      {/* Minimal sculptural 3-point royal crown */}
      <path
        d="M35.5 32 L32.5 21.5 L42.5 26.8 L50 17.5 L57.5 26.8 L67.5 21.5 L64.5 32 Z"
        fill={`url(#${goldFace})`}
        stroke="#4D3312"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
      {/* Crown finial pearls */}
      <circle cx="32.3" cy="20.5" r="1.7" fill="#FFF2CE" />
      <circle cx="50" cy="16.4" r="2.1" fill="#FFF5DA" />
      <circle cx="67.7" cy="20.5" r="1.7" fill="#FFF2CE" />
      {/* Faceted ruby cabochon centered in crown */}
      <polygon
        points="50,23.2 53,26.6 50,30 47,26.6"
        fill={`url(#${rubyGem})`}
        stroke="#FFF0C8"
        strokeWidth="0.55"
      />
      {/* Crown sculpted base band */}
      <rect x="34.8" y="33.2" width="30.4" height="2.4" rx="1.2" fill={`url(#${goldOuter})`} />

      {/* Subtle engraved shadow for monogram depth */}
      <text
        x="50"
        y="63.8"
        textAnchor="middle"
        fill="#050302"
        fillOpacity="0.72"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="27.5"
        fontWeight="700"
        letterSpacing="1.6"
      >
        SLR
      </text>

      {/* Bold metallic antique-gold SLR monogram */}
      <text
        x="50"
        y="62.4"
        textAnchor="middle"
        fill={`url(#${goldFace})`}
        fontFamily="Cinzel, Georgia, serif"
        fontSize="27.5"
        fontWeight="700"
        letterSpacing="1.6"
      >
        SLR
      </text>

      {/* Tapered antique-gold heritage bar & central ruby lozenge */}
      <path
        d="M24 72.5 L42.5 72.5 L44.2 73.6 L42.5 74.7 L24 74.7 Z"
        fill={`url(#${goldOuter})`}
        opacity="0.92"
      />
      <polygon
        points="50,69.6 54.4,73.6 50,77.6 45.6,73.6"
        fill={`url(#${rubyGem})`}
        stroke={`url(#${goldOuter})`}
        strokeWidth="1.05"
      />
      <path
        d="M76 72.5 L57.5 72.5 L55.8 73.6 L57.5 74.7 L76 74.7 Z"
        fill={`url(#${goldOuter})`}
        opacity="0.92"
      />
    </svg>
  );
}
