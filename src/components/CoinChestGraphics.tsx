import React from 'react';

interface GoldCoinSVGProps {
  className?: string;
}

export const GoldCoinSVG: React.FC<GoldCoinSVGProps> = ({ className = 'w-12 h-12' }) => (
  <svg
    viewBox="0 0 64 64"
    className={className}
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="goldCoinFace" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="55%" stopColor="#FACC15" />
        <stop offset="100%" stopColor="#D97706" />
      </radialGradient>
      <linearGradient id="goldCoinRim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="50%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#92400E" />
      </linearGradient>
    </defs>
    {/* Subtle 3D thickness edge */}
    <circle cx="32" cy="35" r="27" fill="#92400E" />
    {/* Outer beveled rim */}
    <circle cx="32" cy="32" r="27" fill="url(#goldCoinRim)" stroke="#78350F" strokeWidth="2" />
    {/* Inner stamped face */}
    <circle cx="32" cy="32" r="21.5" fill="url(#goldCoinFace)" stroke="#B45309" strokeWidth="1.8" />
    {/* Dotted inner ring */}
    <circle
      cx="32"
      cy="32"
      r="18"
      stroke="#FEF9C3"
      strokeWidth="1.4"
      strokeDasharray="2.5 3.5"
      opacity="0.85"
    />
    {/* Embossed Hero Star */}
    <path
      d="M32 17.5 L35.8 25.5 L44.6 26.6 L38.1 32.7 L39.8 41.4 L32 37.1 L24.2 41.4 L25.9 32.7 L19.4 26.6 L28.2 25.5 Z"
      fill="#FEF9C3"
      stroke="#B45309"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    {/* Specular gleam */}
    <ellipse cx="22" cy="20" rx="5.5" ry="2.6" transform="rotate(-32 22 20)" fill="#FFFFFF" opacity="0.65" />
  </svg>
);

interface TreasureChestSVGProps {
  state?: 'open' | 'closed' | 'bouncing';
  fillRatio?: number; // 0 to 1
  highlighted?: boolean;
  className?: string;
}

export const TreasureChestSVG: React.FC<TreasureChestSVGProps> = ({
  state = 'open',
  fillRatio = 0.55,
  highlighted = false,
  className = 'w-40 h-32',
}) => {
  const isOpen = state === 'open';
  const clampedFill = Math.max(0.15, Math.min(1, fillRatio));
  const coinPileYOffset = (1 - clampedFill) * 10;

  return (
    <svg
      viewBox="0 0 180 144"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="chestWood" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="55%" stopColor="#92400E" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id="chestGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Soft floor shadow */}
      <ellipse cx="90" cy="133" rx="68" ry="8" fill="#1C1917" opacity="0.16" />

      {/* Highlight halo when coin is dragged over */}
      {highlighted && (
        <ellipse
          cx="90"
          cy="86"
          rx="82"
          ry="52"
          fill="#FEF08A"
          opacity="0.45"
        />
      )}

      {/* Open Lid Back */}
      {isOpen ? (
        <g>
          {/* Tilted open curved wooden lid */}
          <path
            d="M26 54 C26 24, 154 24, 154 54 L148 64 L32 64 Z"
            fill="#78350F"
            stroke="#451A03"
            strokeWidth="3"
          />
          <path
            d="M32 54 C32 30, 148 30, 148 54"
            fill="url(#chestWood)"
            stroke="#451A03"
            strokeWidth="2.5"
          />
          {/* Gold bands on open lid */}
          <rect x="48" y="31" width="11" height="28" rx="3" fill="url(#chestGold)" stroke="#78350F" strokeWidth="1.5" />
          <rect x="121" y="31" width="11" height="28" rx="3" fill="url(#chestGold)" stroke="#78350F" strokeWidth="1.5" />

          {/* Dark interior cavity */}
          <rect x="30" y="54" width="120" height="24" rx="6" fill="#451A03" />

          {/* Sparkling Gold Coin Pile inside chest */}
          <g transform={`translate(0, ${coinPileYOffset})`}>
            <ellipse cx="90" cy="64" rx="52" ry="12" fill="#D97706" />
            <circle cx="52" cy="61" r="10" fill="#FACC15" stroke="#B45309" strokeWidth="1.8" />
            <circle cx="71" cy="57" r="11" fill="#FEF08A" stroke="#B45309" strokeWidth="1.8" />
            <circle cx="90" cy="55" r="11.5" fill="#FACC15" stroke="#B45309" strokeWidth="1.8" />
            <circle cx="109" cy="57" r="11" fill="#FEF08A" stroke="#B45309" strokeWidth="1.8" />
            <circle cx="128" cy="61" r="10" fill="#FACC15" stroke="#B45309" strokeWidth="1.8" />
            <circle cx="62" cy="66" r="9.5" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
            <circle cx="82" cy="64" r="10" fill="#FDE047" stroke="#92400E" strokeWidth="1.5" />
            <circle cx="100" cy="64" r="10" fill="#FACC15" stroke="#92400E" strokeWidth="1.5" />
            <circle cx="118" cy="66" r="9.5" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5" />
          </g>
        </g>
      ) : (
        /* Closed or Bouncing Lid */
        <g transform={state === 'bouncing' ? 'translate(0, -4)' : undefined}>
          <path
            d="M24 68 C24 34, 156 34, 156 68 Z"
            fill="url(#chestWood)"
            stroke="#451A03"
            strokeWidth="3"
          />
          <rect x="46" y="42" width="12" height="28" rx="3" fill="url(#chestGold)" stroke="#78350F" strokeWidth="1.8" />
          <rect x="122" y="42" width="12" height="28" rx="3" fill="url(#chestGold)" stroke="#78350F" strokeWidth="1.8" />
          <rect x="24" y="64" width="132" height="8" rx="3" fill="url(#chestGold)" stroke="#78350F" strokeWidth="2" />
        </g>
      )}

      {/* Main Lower Chest Body */}
      <path
        d="M26 68 L154 68 L148 124 C147 128, 143 130, 138 130 L42 130 C37 130, 33 128, 32 124 Z"
        fill="url(#chestWood)"
        stroke="#451A03"
        strokeWidth="3"
      />
      {/* Wood planks */}
      <line x1="30" y1="89" x2="150" y2="89" stroke="#78350F" strokeWidth="2.5" />
      <line x1="32" y1="109" x2="148" y2="109" stroke="#78350F" strokeWidth="2.5" />

      {/* Top gold rim */}
      <rect x="24" y="65" width="132" height="9" rx="4" fill="url(#chestGold)" stroke="#78350F" strokeWidth="2" />

      {/* Left & Right Gold Vertical Straps */}
      <rect x="46" y="70" width="12" height="59" rx="3" fill="url(#chestGold)" stroke="#78350F" strokeWidth="1.8" />
      <rect x="122" y="70" width="12" height="59" rx="3" fill="url(#chestGold)" stroke="#78350F" strokeWidth="1.8" />

      {/* Front Golden Lock Plate */}
      <rect x="78" y="66" width="24" height="28" rx="7" fill="url(#chestGold)" stroke="#78350F" strokeWidth="2.2" />
      <circle cx="90" cy="78" r="4" fill="#451A03" />
      <path d="M88.2 80 L91.8 80 L92.6 88 L87.4 88 Z" fill="#451A03" />

      {/* Sparkles */}
      {isOpen && (
        <>
          <path d="M40 36 L42 41 L47 43 L42 45 L40 50 L38 45 L33 43 L38 41 Z" fill="#FEF08A" />
          <path d="M142 32 L143.5 36 L147.5 37.5 L143.5 39 L142 43 L140.5 39 L136.5 37.5 L140.5 36 Z" fill="#FEF08A" />
        </>
      )}
    </svg>
  );
};
