import React from 'react';
import { motion } from 'motion/react';
import {
  CompanionConfig,
  GameItemIcon,
  ShasColorId,
  ShasMood,
} from '../engine/types';

const COLOR_MAP: Record<ShasColorId, { main: string; shade: string; highlight: string; stripe: string }> = {
  sand: { main: '#F5C451', shade: '#D99B26', highlight: '#FDE68A', stripe: '#92400E' },
  crimson: { main: '#EF4444', shade: '#B91C1C', highlight: '#FCA5A5', stripe: '#FEF3C7' },
  sky: { main: '#0EA5E9', shade: '#0369A1', highlight: '#7DD3FC', stripe: '#FDE047' },
  emerald: { main: '#10B981', shade: '#047857', highlight: '#6EE7B7', stripe: '#FFFFFF' },
  rally: { main: '#F97316', shade: '#C2410C', highlight: '#FDBA74', stripe: '#1E293B' },
};

interface CaptainShasSVGProps {
  companion: CompanionConfig;
  mood?: ShasMood;
  className?: string;
  headlightsOn?: boolean;
}

export const CaptainShasSVG: React.FC<CaptainShasSVGProps> = ({
  companion,
  mood = 'happy',
  className = 'w-full h-auto',
  headlightsOn = false,
}) => {
  const palette = COLOR_MAP[companion.color] || COLOR_MAP.sand;
  const isMonster = companion.tire === 'monster';
  const isGoldRim = companion.tire === 'gold';
  const wheelRadius = isMonster ? 39 : 33;
  const wheelY = isMonster ? 190 : 194;
  const bodyLift = isMonster ? -6 : 0;

  return (
    <motion.svg
      viewBox="0 0 380 245"
      className={className}
      aria-label="كابتن شاص"
      animate={
        mood === 'excited' || mood === 'cheering'
          ? { y: [0, -8, 0, -5, 0], rotate: [0, -1.5, 1.5, 0] }
          : mood === 'sleepy'
            ? { y: [0, 2, 0] }
            : { y: [0, -3, 0] }
      }
      transition={{
        duration: mood === 'excited' || mood === 'cheering' ? 0.75 : 2.8,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      <defs>
        <linearGradient id={`bodyGrad-${companion.color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.highlight} />
          <stop offset="30%" stopColor={palette.main} />
          <stop offset="100%" stopColor={palette.shade} />
        </linearGradient>
        <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="55%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <radialGradient id="beamGrad" cx="0" cy="0.5" r="1">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="190" cy="228" rx="145" ry="12" fill="rgba(95, 70, 35, 0.16)" />

      {/* Headlight glow beam when active */}
      {(headlightsOn || mood === 'excited') && (
        <polygon points="344,142 380,122 380,175 344,158" fill="url(#beamGrad)" />
      )}

      {/* Exhaust dust puffs when cheering/excited */}
      {(mood === 'excited' || mood === 'cheering') && (
        <g opacity="0.75">
          <circle cx="32" cy="184" r="10" fill="#E7DFD1" />
          <circle cx="16" cy="172" r="13" fill="#EFE9DD" />
          <circle cx="44" cy="190" r="7" fill="#D6CCBA" />
        </g>
      )}

      {/* Main Truck Group with suspension lift */}
      <g transform={`translate(0, ${bodyLift})`}>
        {/* Roof Accessory */}
        {companion.roof === 'lightbar' && (
          <g>
            <rect x="208" y="45" width="66" height="14" rx="6" fill="#1E293B" />
            <circle cx="220" cy="52" r="4.5" fill="#FDE047" />
            <circle cx="234" cy="52" r="4.5" fill="#FEF9C3" />
            <circle cx="248" cy="52" r="4.5" fill="#FEF9C3" />
            <circle cx="262" cy="52" r="4.5" fill="#FDE047" />
          </g>
        )}

        {companion.roof === 'football' && (
          <g transform="translate(92, 86)">
            <circle cx="0" cy="0" r="24" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
            <polygon points="0,-10 9,-3 6,8 -6,8 -9,-3" fill="#1E293B" />
            <path d="M0,-10 L0,-24 M9,-3 L22,-8 M6,8 L15,19 M-6,8 L-15,19 M-9,-3 L-22,-8" stroke="#1E293B" strokeWidth="2.5" />
          </g>
        )}

        {companion.roof === 'trophy' && (
          <g transform="translate(236, 18)">
            <path d="M-16,10 L16,10 L12,28 Q0,36 -12,28 Z" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
            <path d="M-16,13 Q-26,13 -24,22 Q-22,28 -12,26" fill="none" stroke="#F59E0B" strokeWidth="3" />
            <path d="M16,13 Q26,13 24,22 Q22,28 12,26" fill="none" stroke="#F59E0B" strokeWidth="3" />
            <rect x="-5" y="31" width="10" height="8" fill="#D97706" />
            <rect x="-12" y="38" width="24" height="5" rx="2" fill="#92400E" />
          </g>
        )}

        {/* Snorkel Intake */}
        <path
          d="M286 112 L286 64 Q286 56 278 56 L272 56"
          fill="none"
          stroke="#1E293B"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Rear Bed + Cab + Hood Silhouette */}
        <path
          d="M46 115 L182 115 L198 63 Q204 54 218 54 L274 54 Q286 54 294 67 L315 113 L338 118 Q350 121 350 135 L350 175 Q350 185 336 185 L58 185 Q42 185 42 170 L42 126 Q42 115 46 115 Z"
          fill={`url(#bodyGrad-${companion.color})`}
          stroke="#451A03"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />

        {/* Rear Cargo Bed Top Rail */}
        <rect x="44" y="109" width="142" height="9" rx="4.5" fill={palette.shade} stroke="#451A03" strokeWidth="3" />
        {/* Side Stripe */}
        <path d="M54 146 L176 146 L186 138 L302 138" stroke={palette.stripe} strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.85" />

        {/* Decals on side/door */}
        {companion.decal === 'number10' && (
          <g transform="translate(226, 152)">
            <circle cx="0" cy="0" r="18" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
            <text x="0" y="6" textAnchor="middle" fontSize="18" fontWeight="900" fill="#1E293B" fontFamily="Cairo, sans-serif">
              ١٠
            </text>
          </g>
        )}
        {companion.decal === 'star' && (
          <polygon
            points="114,132 120,144 134,146 124,155 126,168 114,162 102,168 104,155 94,146 108,144"
            fill="#FACC15"
            stroke="#92400E"
            strokeWidth="2.5"
          />
        )}
        {companion.decal === 'flame' && (
          <path
            d="M84 166 Q104 142 136 150 Q118 158 130 168 Q106 168 84 166 Z"
            fill="#FACC15"
            stroke="#DC2626"
            strokeWidth="2.5"
          />
        )}

        {/* Side Window / Expressive Face Windshield */}
        <path
          d="M206 67 L268 67 Q278 67 283 76 L298 112 L195 112 Z"
          fill="url(#glassGrad)"
          stroke="#1E293B"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Glossy windshield shine */}
        <path d="M213 73 L228 73 L214 106 L202 106 Z" fill="#FFFFFF" opacity="0.35" />

        {/* Expressive Eyes inside Windshield */}
        {mood === 'sleepy' ? (
          <g stroke="#0F172A" strokeWidth="4" strokeLinecap="round" fill="none">
            <path d="M222 91 Q230 98 238 91" />
            <path d="M254 91 Q262 98 270 91" />
          </g>
        ) : (
          <g>
            {/* Left Eye */}
            <circle cx="231" cy="89" r="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="234" cy="89" r={mood === 'excited' ? 6 : 5} fill="#0F172A" />
            <circle cx="236" cy="86" r="2.2" fill="#FFFFFF" />
            {/* Right Eye */}
            <circle cx="264" cy="89" r="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="267" cy="89" r={mood === 'excited' ? 6 : 5} fill="#0F172A" />
            <circle cx="269" cy="86" r="2.2" fill="#FFFFFF" />
            {/* Happy eyebrows */}
            {mood === 'excited' && (
              <g stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round">
                <path d="M222 74 Q231 70 239 74" fill="none" />
                <path d="M256 74 Q264 70 272 74" fill="none" />
              </g>
            )}
          </g>
        )}

        {/* Front Grille & Cheerful Smile Bumper */}
        <rect x="334" y="132" width="16" height="22" rx="5" fill={mood === 'sleepy' ? '#94A3B8' : '#FEF08A'} stroke="#451A03" strokeWidth="2.5" />
        <rect x="328" y="166" width="28" height="16" rx="7" fill="#334155" stroke="#0F172A" strokeWidth="3" />
        <rect x="30" y="166" width="22" height="16" rx="6" fill="#334155" stroke="#0F172A" strokeWidth="3" />

        {/* Friendly Smile Line on Front Fender */}
        {mood === 'sleepy' ? (
          <ellipse cx="323" cy="156" rx="5" ry="4" fill="#0F172A" opacity="0.7" />
        ) : (
          <path
            d={mood === 'excited' || mood === 'cheering' ? 'M309 152 Q322 164 333 152' : 'M311 153 Q321 160 331 153'}
            fill="none"
            stroke="#451A03"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        )}

        {/* Wheel Wells */}
        <path d="M74 185 A42 42 0 0 1 152 185" fill="#1E293B" />
        <path d="M242 185 A42 42 0 0 1 320 185" fill="#1E293B" />
      </g>

      {/* Front & Rear Wheels */}
      {[113, 281].map((wx) => (
        <g key={wx} transform={`translate(${wx}, ${wheelY})`}>
          <circle
            cx="0"
            cy="0"
            r={wheelRadius}
            fill="#1E293B"
            stroke="#0F172A"
            strokeWidth={isMonster ? 6 : 4}
            strokeDasharray={isMonster ? '10 6' : undefined}
          />
          <circle
            cx="0"
            cy="0"
            r={wheelRadius * 0.56}
            fill={isGoldRim ? '#FACC15' : '#E2E8F0'}
            stroke={isGoldRim ? '#B45309' : '#64748B'}
            strokeWidth="3.5"
          />
          <circle cx="0" cy="0" r={wheelRadius * 0.22} fill="#334155" />
          {/* Lug nuts */}
          {[0, 72, 144, 216, 288].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={Math.cos(rad) * (wheelRadius * 0.37)}
                cy={Math.sin(rad) * (wheelRadius * 0.37)}
                r="2.4"
                fill="#475569"
              />
            );
          })}
        </g>
      ))}
    </motion.svg>
  );
};

export const GameItemSVG: React.FC<{ icon: GameItemIcon; className?: string }> = ({
  icon,
  className = 'w-16 h-16',
}) => {
  switch (icon) {
    case 'shas':
    case 'redShas':
    case 'blueShas': {
      const fill = icon === 'redShas' ? '#EF4444' : icon === 'blueShas' ? '#0EA5E9' : '#F5C451';
      const dark = icon === 'redShas' ? '#B91C1C' : icon === 'blueShas' ? '#0369A1' : '#B45309';
      return (
        <svg viewBox="0 0 96 72" className={className} aria-hidden="true">
          <path
            d="M10 34 L42 34 L48 18 Q50 14 56 14 L74 14 Q79 14 82 20 L88 33 L92 36 L92 50 L10 50 Z"
            fill={fill}
            stroke={dark}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M51 20 L72 20 L78 33 L47 33 Z" fill="#7DD3FC" stroke={dark} strokeWidth="2" />
          <circle cx="27" cy="52" r="11" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="27" cy="52" r="5" fill="#E2E8F0" />
          <circle cx="71" cy="52" r="11" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="71" cy="52" r="5" fill="#E2E8F0" />
        </svg>
      );
    }

    case 'football':
    case 'greenBall': {
      const bg = icon === 'greenBall' ? '#4ADE80' : '#FFFFFF';
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="32" fill={bg} stroke="#1E293B" strokeWidth="4" />
          <polygon points="40,25 53,34 48,49 32,49 27,34" fill="#1E293B" />
          <path d="M40,25 L40,8 M53,34 L69,28 M48,49 L58,64 M32,49 L22,64 M27,34 L11,28" stroke="#1E293B" strokeWidth="3" />
        </svg>
      );
    }

    case 'trophy':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M22 14 H58 L53 42 Q40 54 27 42 Z" fill="#FACC15" stroke="#B45309" strokeWidth="3.5" />
          <path d="M22 19 Q10 19 12 31 Q14 39 26 36" fill="none" stroke="#F59E0B" strokeWidth="4" />
          <path d="M58 19 Q70 19 68 31 Q66 39 54 36" fill="none" stroke="#F59E0B" strokeWidth="4" />
          <rect x="34" y="48" width="12" height="14" fill="#D97706" />
          <rect x="24" y="62" width="32" height="8" rx="3" fill="#92400E" />
        </svg>
      );

    case 'trafficLight':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="25" y="8" width="30" height="58" rx="10" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
          <circle cx="40" cy="21" r="7" fill="#EF4444" />
          <circle cx="40" cy="37" r="7" fill="#FACC15" />
          <circle cx="40" cy="53" r="7" fill="#22C55E" />
          <rect x="36" y="66" width="8" height="10" fill="#475569" />
        </svg>
      );

    case 'helmet':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M14 48 A26 26 0 1 1 66 48 L66 58 L46 58 L42 46 L14 48 Z" fill="#EA580C" stroke="#7C2D12" strokeWidth="3.5" />
          <path d="M36 28 H63 L60 44 H36 Z" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.5" />
        </svg>
      );

    case 'whistle':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="28" cy="46" r="18" fill="#0284C7" stroke="#0F172A" strokeWidth="3.5" />
          <path d="M34 29 H68 V42 H44 Z" fill="#0EA5E9" stroke="#0F172A" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="28" cy="46" r="6" fill="#E0F2FE" />
        </svg>
      );

    case 'tire':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="30" fill="#1E293B" stroke="#0F172A" strokeWidth="5" strokeDasharray="8 5" />
          <circle cx="40" cy="40" r="16" fill="#E2E8F0" stroke="#64748B" strokeWidth="3" />
          <circle cx="40" cy="40" r="6" fill="#334155" />
        </svg>
      );

    case 'compass':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="30" fill="#FEF3C7" stroke="#B45309" strokeWidth="4" />
          <polygon points="40,16 48,40 40,36 32,40" fill="#EF4444" />
          <polygon points="40,64 48,40 40,44 32,40" fill="#334155" />
          <circle cx="40" cy="40" r="4" fill="#F59E0B" />
        </svg>
      );

    case 'cone':
    case 'yellowCone':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="40,12 58,62 22,62" fill="#F97316" stroke="#9A3412" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="33,32 47,32 51,43 29,43" fill="#FFFFFF" />
          <rect x="14" y="62" width="52" height="8" rx="4" fill="#EA580C" stroke="#9A3412" strokeWidth="2.5" />
        </svg>
      );

    case 'fuelEmpty':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="12" y="20" width="56" height="44" rx="14" fill="#FEE2E2" stroke="#DC2626" strokeWidth="3.5" />
          <path d="M22 50 A18 18 0 0 1 58 50" fill="none" stroke="#FCA5A5" strokeWidth="7" strokeLinecap="round" />
          <line x1="40" y1="50" x2="25" y2="42" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
          <circle cx="40" cy="50" r="4" fill="#DC2626" />
          <text x="22" y="34" fontSize="13" fontWeight="900" fill="#DC2626">E</text>
        </svg>
      );

    case 'fuelPump':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="20" y="14" width="32" height="52" rx="7" fill="#16A34A" stroke="#14532D" strokeWidth="3.5" />
          <rect x="26" y="21" width="20" height="15" rx="3" fill="#DCFCE7" />
          <path d="M52 28 H62 V54 Q62 60 56 60" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <rect x="15" y="64" width="42" height="6" rx="3" fill="#14532D" />
        </svg>
      );

    case 'flatTire':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M14 52 Q14 20 40 20 Q66 20 66 52 Q66 64 40 64 Q14 64 14 52 Z" fill="#334155" stroke="#0F172A" strokeWidth="3.5" />
          <ellipse cx="40" cy="43" rx="14" ry="11" fill="#CBD5E1" />
          <path d="M24 64 H56" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'airPump':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="33" y="20" width="14" height="44" rx="5" fill="#0EA5E9" stroke="#0369A1" strokeWidth="3" />
          <line x1="24" y1="14" x2="56" y2="14" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
          <line x1="40" y1="14" x2="40" y2="22" stroke="#475569" strokeWidth="4" />
          <rect x="24" y="62" width="32" height="7" rx="3" fill="#1E293B" />
          <path d="M47 55 Q64 55 64 40" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'muddyTruck':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="14" y="34" width="52" height="22" rx="6" fill="#A16207" stroke="#451A03" strokeWidth="3" />
          <rect x="38" y="20" width="22" height="16" rx="4" fill="#CA8A04" stroke="#451A03" strokeWidth="3" />
          <circle cx="26" cy="56" r="9" fill="#451A03" />
          <circle cx="56" cy="56" r="9" fill="#451A03" />
          <circle cx="24" cy="44" r="5" fill="#713F12" />
          <circle cx="48" cy="46" r="6" fill="#713F12" />
        </svg>
      );

    case 'waterHose':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M12 58 Q28 58 32 42 L48 26" fill="none" stroke="#0284C7" strokeWidth="8" strokeLinecap="round" />
          <circle cx="58" cy="18" r="4" fill="#38BDF8" />
          <circle cx="67" cy="26" r="4" fill="#38BDF8" />
          <circle cx="60" cy="34" r="3.5" fill="#7DD3FC" />
        </svg>
      );

    case 'nightRoad':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="10" y="14" width="60" height="52" rx="14" fill="#0F172A" />
          <path d="M48 24 A9 9 0 1 0 58 34 A7 7 0 1 1 48 24 Z" fill="#FDE047" />
          <circle cx="24" cy="26" r="2" fill="#FFFFFF" />
          <circle cx="32" cy="20" r="1.5" fill="#FFFFFF" />
          <polygon points="22,66 36,44 44,44 58,66" fill="#334155" />
        </svg>
      );

    case 'headlights':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="26" cy="40" r="14" fill="#FEF08A" stroke="#CA8A04" strokeWidth="3.5" />
          <line x1="46" y1="28" x2="68" y2="20" stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="48" y1="40" x2="72" y2="40" stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="46" y1="52" x2="68" y2="60" stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );

    case 'goalNet':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="12" y="20" width="56" height="40" fill="none" stroke="#1E293B" strokeWidth="4" />
          <path d="M12 33 H68 M12 46 H68 M26 20 V60 M40 20 V60 M54 20 V60" stroke="#94A3B8" strokeWidth="2" />
        </svg>
      );

    case 'sunbeam':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="18" fill="#FACC15" stroke="#EA580C" strokeWidth="3" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={40 + Math.cos(rad) * 23}
                y1={40 + Math.sin(rad) * 23}
                x2={40 + Math.cos(rad) * 32}
                y2={40 + Math.sin(rad) * 32}
                stroke="#F59E0B"
                strokeWidth="4"
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      );

    case 'airplane':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M12 44 L34 36 L44 14 L52 14 L46 36 L66 36 L72 28 L76 28 L72 42 L76 54 L72 54 L66 46 L46 46 L52 66 L44 66 L34 46 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );

    case 'ship':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M12 46 H68 L60 62 H20 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" strokeLinejoin="round" />
          <rect x="28" y="28" width="24" height="18" rx="3" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="36" y="16" width="8" height="12" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />
          <path d="M10 64 Q24 58 40 64 Q56 70 70 64" fill="none" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'toys':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="16" y="38" width="24" height="24" rx="5" fill="#F97316" stroke="#9A3412" strokeWidth="3" />
          <rect x="42" y="38" width="24" height="24" rx="5" fill="#10B981" stroke="#065F46" strokeWidth="3" />
          <rect x="29" y="14" width="24" height="24" rx="5" fill="#FACC15" stroke="#92400E" strokeWidth="3" />
        </svg>
      );

    case 'water':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 12 Q62 40 62 52 A22 22 0 1 1 18 52 Q18 40 40 12 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="3.5" />
          <path d="M30 48 A10 10 0 0 0 40 60" fill="none" stroke="#E0F2FE" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'parents':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 66 C40 66 12 48 12 28 A15 15 0 0 1 40 22 A15 15 0 0 1 68 28 C68 48 40 66 40 66 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
        </svg>
      );

    case 'teeth':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M22 20 Q40 14 58 20 Q64 36 56 60 Q48 64 44 46 Q40 42 36 46 Q32 64 24 60 Q16 36 22 20 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3.5" />
          <path d="M52 24 L62 14" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'smile':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="28" fill="#FDE047" stroke="#B45309" strokeWidth="3.5" />
          <circle cx="30" cy="34" r="4" fill="#1E293B" />
          <circle cx="50" cy="34" r="4" fill="#1E293B" />
          <path d="M26 46 Q40 60 54 46" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="40,10 48,30 70,32 53,46 58,68 40,56 22,68 27,46 10,32 32,30" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
        </svg>
      );
  }
};
