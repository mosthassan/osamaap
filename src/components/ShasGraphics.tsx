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
  const isRacecar = companion.vehicle === 'racecar';

  return (
    <motion.svg
      viewBox="0 0 380 245"
      className={className}
      aria-label={isRacecar ? 'سيارة السباق البطل' : 'سيارة الشاص'}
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
        <linearGradient id={`bodyGrad-${companion.color}-${companion.vehicle}`} x1="0" y1="0" x2="0" y2="1">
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

      <ellipse cx="190" cy="228" rx="145" ry="12" fill="rgba(95, 70, 35, 0.16)" />

      {(headlightsOn || mood === 'excited') && (
        <polygon points="344,142 380,122 380,175 344,158" fill="url(#beamGrad)" />
      )}

      {(mood === 'excited' || mood === 'cheering') && (
        <g opacity="0.75">
          <circle cx="32" cy="184" r="10" fill="#E7DFD1" />
          <circle cx="16" cy="172" r="13" fill="#EFE9DD" />
          <circle cx="44" cy="190" r="7" fill="#D6CCBA" />
        </g>
      )}

      <g transform={`translate(0, ${bodyLift})`}>
        {/* Roof Accessory */}
        {companion.roof === 'lightbar' && (
          <g>
            <rect x="208" y={isRacecar ? 66 : 45} width="66" height="14" rx="6" fill="#1E293B" />
            <circle cx="220" cy={isRacecar ? 73 : 52} r="4.5" fill="#FDE047" />
            <circle cx="234" cy={isRacecar ? 73 : 52} r="4.5" fill="#FEF9C3" />
            <circle cx="248" cy={isRacecar ? 73 : 52} r="4.5" fill="#FEF9C3" />
            <circle cx="262" cy={isRacecar ? 73 : 52} r="4.5" fill="#FDE047" />
          </g>
        )}

        {companion.roof === 'football' && (
          <g transform={`translate(${isRacecar ? 140 : 92}, ${isRacecar ? 88 : 86})`}>
            <circle cx="0" cy="0" r="24" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
            <polygon points="0,-10 9,-3 6,8 -6,8 -9,-3" fill="#1E293B" />
            <path d="M0,-10 L0,-24 M9,-3 L22,-8 M6,8 L15,19 M-6,8 L-15,19 M-9,-3 L-22,-8" stroke="#1E293B" strokeWidth="2.5" />
          </g>
        )}

        {companion.roof === 'trophy' && (
          <g transform={`translate(236, ${isRacecar ? 38 : 18})`}>
            <path d="M-16,10 L16,10 L12,28 Q0,36 -12,28 Z" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
            <path d="M-16,13 Q-26,13 -24,22 Q-22,28 -12,26" fill="none" stroke="#F59E0B" strokeWidth="3" />
            <path d="M16,13 Q26,13 24,22 Q22,28 12,26" fill="none" stroke="#F59E0B" strokeWidth="3" />
            <rect x="-5" y="31" width="10" height="8" fill="#D97706" />
            <rect x="-12" y="38" width="24" height="5" rx="2" fill="#92400E" />
          </g>
        )}

        {isRacecar ? (
          /* Racecar Aerodynamic Silhouette */
          <g>
            {/* Rear Spoiler */}
            <path d="M46 118 L34 86 L66 86 L74 118 Z" fill={palette.shade} stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
            <rect x="26" y="80" width="48" height="10" rx="4" fill={palette.main} stroke="#1E293B" strokeWidth="3.5" />
            {/* Sleek Chassis */}
            <path
              d="M44 134 Q68 114 148 114 L188 76 Q204 68 258 72 L298 112 L346 124 Q360 130 356 156 Q354 184 338 184 L54 184 Q40 184 40 160 Z"
              fill={`url(#bodyGrad-${companion.color}-${companion.vehicle})`}
              stroke="#1E293B"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path d="M52 150 L340 150" stroke={palette.stripe} strokeWidth="6" strokeLinecap="round" />
            <path
              d="M174 114 L198 83 Q212 78 256 81 L286 114 Z"
              fill="url(#glassGrad)"
              stroke="#1E293B"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </g>
        ) : (
          /* Classic 4x4 Shas Pickup Silhouette */
          <g>
            <path
              d="M286 112 L286 64 Q286 56 278 56 L272 56"
              fill="none"
              stroke="#1E293B"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M46 115 L182 115 L198 63 Q204 54 218 54 L274 54 Q286 54 294 67 L315 113 L338 118 Q350 121 350 135 L350 175 Q350 185 336 185 L58 185 Q42 185 42 170 L42 126 Q42 115 46 115 Z"
              fill={`url(#bodyGrad-${companion.color}-${companion.vehicle})`}
              stroke="#451A03"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <rect x="44" y="109" width="142" height="9" rx="4.5" fill={palette.shade} stroke="#451A03" strokeWidth="3" />
            <path d="M54 146 L176 146 L186 138 L302 138" stroke={palette.stripe} strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.85" />
            <path
              d="M206 67 L268 67 Q278 67 283 76 L298 112 L195 112 Z"
              fill="url(#glassGrad)"
              stroke="#1E293B"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path d="M213 73 L228 73 L214 106 L202 106 Z" fill="#FFFFFF" opacity="0.35" />
          </g>
        )}

        {/* Decals */}
        {companion.decal === 'number10' && (
          <g transform="translate(226, 154)">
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

        {/* Expressive Eyes inside Windshield */}
        {mood === 'sleepy' ? (
          <g stroke="#0F172A" strokeWidth="4" strokeLinecap="round" fill="none" transform={isRacecar ? 'translate(-8, 8)' : undefined}>
            <path d="M222 91 Q230 98 238 91" />
            <path d="M254 91 Q262 98 270 91" />
          </g>
        ) : (
          <g transform={isRacecar ? 'translate(-8, 8)' : undefined}>
            <circle cx="231" cy="89" r="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="234" cy="89" r={mood === 'excited' ? 6 : 5} fill="#0F172A" />
            <circle cx="236" cy="86" r="2.2" fill="#FFFFFF" />
            <circle cx="264" cy="89" r="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
            <circle cx="267" cy="89" r={mood === 'excited' ? 6 : 5} fill="#0F172A" />
            <circle cx="269" cy="86" r="2.2" fill="#FFFFFF" />
          </g>
        )}

        {/* Headlight & Bumper */}
        <rect x="334" y="132" width="16" height="22" rx="5" fill={mood === 'sleepy' ? '#94A3B8' : '#FEF08A'} stroke="#451A03" strokeWidth="2.5" />
        <rect x="328" y="166" width="28" height="16" rx="7" fill="#334155" stroke="#0F172A" strokeWidth="3" />
        <rect x="30" y="166" width="22" height="16" rx="6" fill="#334155" stroke="#0F172A" strokeWidth="3" />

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

        <path d="M74 185 A42 42 0 0 1 152 185" fill="#1E293B" />
        <path d="M242 185 A42 42 0 0 1 320 185" fill="#1E293B" />
      </g>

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
      return (
        <svg viewBox="0 0 96 72" className={className} aria-hidden="true">
          <path d="M10 34 L42 34 L48 18 Q50 14 56 14 L74 14 Q79 14 82 20 L88 33 L92 36 L92 50 L10 50 Z" fill="#F5C451" stroke="#B45309" strokeWidth="3" strokeLinejoin="round" />
          <path d="M51 20 L72 20 L78 33 L47 33 Z" fill="#7DD3FC" stroke="#B45309" strokeWidth="2" />
          <circle cx="27" cy="52" r="11" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="27" cy="52" r="5" fill="#E2E8F0" />
          <circle cx="71" cy="52" r="11" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="71" cy="52" r="5" fill="#E2E8F0" />
        </svg>
      );

    case 'racecar':
      return (
        <svg viewBox="0 0 96 72" className={className} aria-hidden="true">
          <path d="M10 34 L26 34 L38 20 Q46 16 62 18 L76 32 L90 36 L90 48 L10 48 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="3" strokeLinejoin="round" />
          <path d="M40 24 L59 24 L69 34 L34 34 Z" fill="#BAE6FD" stroke="#991B1B" strokeWidth="2" />
          <rect x="6" y="24" width="12" height="5" rx="2" fill="#FACC15" />
          <circle cx="27" cy="50" r="10" fill="#1E293B" />
          <circle cx="27" cy="50" r="4.5" fill="#FACC15" />
          <circle cx="71" cy="50" r="10" fill="#1E293B" />
          <circle cx="71" cy="50" r="4.5" fill="#FACC15" />
        </svg>
      );

    case 'football':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="32" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
          <polygon points="40,25 53,34 48,49 32,49 27,34" fill="#1E293B" />
          <path d="M40,25 L40,8 M53,34 L69,28 M48,49 L58,64 M32,49 L22,64 M27,34 L11,28" stroke="#1E293B" strokeWidth="3" />
        </svg>
      );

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

    // Animals
    case 'lion':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="30" fill="#EA580C" stroke="#9A3412" strokeWidth="3" />
          <circle cx="24" cy="20" r="8" fill="#F59E0B" stroke="#9A3412" strokeWidth="2.5" />
          <circle cx="56" cy="20" r="8" fill="#F59E0B" stroke="#9A3412" strokeWidth="2.5" />
          <circle cx="40" cy="42" r="21" fill="#FCD34D" />
          <circle cx="32" cy="38" r="3.5" fill="#1E293B" />
          <circle cx="48" cy="38" r="3.5" fill="#1E293B" />
          <polygon points="40,48 35,43 45,43" fill="#7C2D12" />
          <path d="M34 52 Q40 57 46 52" fill="none" stroke="#7C2D12" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'camel':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M16 50 Q20 28 34 28 Q44 28 48 40 L58 24 Q64 16 70 22 Q72 28 65 32 L60 50 V66 H53 V52 H27 V66 H20 V52 Z" fill="#D97706" stroke="#78350F" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="65" cy="23" r="2.2" fill="#1E293B" />
        </svg>
      );

    case 'elephant':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="20" cy="38" rx="12" ry="18" fill="#94A3B8" stroke="#475569" strokeWidth="3" />
          <ellipse cx="60" cy="38" rx="12" ry="18" fill="#94A3B8" stroke="#475569" strokeWidth="3" />
          <circle cx="40" cy="38" r="22" fill="#CBD5E1" stroke="#475569" strokeWidth="3" />
          <path d="M36 44 Q36 66 48 64 Q52 62 50 56" fill="none" stroke="#94A3B8" strokeWidth="8" strokeLinecap="round" />
          <circle cx="32" cy="34" r="3.5" fill="#1E293B" />
          <circle cx="48" cy="34" r="3.5" fill="#1E293B" />
        </svg>
      );

    case 'bee':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="32" cy="24" rx="12" ry="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          <ellipse cx="48" cy="24" rx="12" ry="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          <ellipse cx="40" cy="45" rx="22" ry="16" fill="#FACC15" stroke="#1E293B" strokeWidth="3.5" />
          <line x1="32" y1="30" x2="32" y2="60" stroke="#1E293B" strokeWidth="5" />
          <line x1="44" y1="29" x2="44" y2="61" stroke="#1E293B" strokeWidth="5" />
          <circle cx="54" cy="41" r="2.8" fill="#1E293B" />
        </svg>
      );

    case 'giraffe':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="33" y="24" width="14" height="44" rx="6" fill="#FBBF24" stroke="#92400E" strokeWidth="3" />
          <ellipse cx="40" cy="20" rx="14" ry="10" fill="#FCD34D" stroke="#92400E" strokeWidth="3" />
          <circle cx="35" cy="18" r="2.5" fill="#1E293B" />
          <circle cx="45" cy="18" r="2.5" fill="#1E293B" />
          <circle cx="40" cy="40" r="4" fill="#B45309" />
          <circle cx="40" cy="54" r="3.5" fill="#B45309" />
          <line x1="33" y1="11" x2="30" y2="5" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
          <line x1="47" y1="11" x2="50" y2="5" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'cat':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="18,34 22,12 36,26" fill="#FB923C" stroke="#9A3412" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="62,34 58,12 44,26" fill="#FB923C" stroke="#9A3412" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="40" cy="44" r="22" fill="#FDBA74" stroke="#9A3412" strokeWidth="3" />
          <circle cx="32" cy="41" r="3.5" fill="#1E293B" />
          <circle cx="48" cy="41" r="3.5" fill="#1E293B" />
          <polygon points="40,49 36,45 44,45" fill="#EF4444" />
          <path d="M16 46 H26 M16 52 H26 M54 46 H64 M54 52 H64" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'turtle':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M16 48 A22 22 0 0 1 60 48 Z" fill="#16A34A" stroke="#14532D" strokeWidth="3.5" />
          <circle cx="66" cy="44" r="9" fill="#86EFAC" stroke="#14532D" strokeWidth="3" />
          <circle cx="69" cy="42" r="2" fill="#0F172A" />
          <rect x="20" y="48" width="10" height="12" rx="4" fill="#86EFAC" stroke="#14532D" strokeWidth="2.5" />
          <rect x="46" y="48" width="10" height="12" rx="4" fill="#86EFAC" stroke="#14532D" strokeWidth="2.5" />
        </svg>
      );

    case 'fish':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="10,24 28,40 10,56" fill="#F97316" stroke="#9A3412" strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="46" cy="40" rx="24" ry="17" fill="#38BDF8" stroke="#0369A1" strokeWidth="3.5" />
          <circle cx="58" cy="36" r="3.5" fill="#0F172A" />
          <path d="M40 28 Q35 40 40 52" fill="none" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    // Fruits
    case 'apple':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 20 Q56 16 62 32 Q66 56 48 64 Q40 60 32 64 Q14 56 18 32 Q24 16 40 20 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="3.5" />
          <path d="M40 20 Q42 10 46 8" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="49" cy="14" rx="8" ry="4" fill="#22C55E" stroke="#14532D" strokeWidth="2" transform="rotate(-20 49 14)" />
        </svg>
      );

    case 'banana':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M18 54 Q40 64 62 36 Q66 24 58 18 Q50 40 20 44 Q14 48 18 54 Z" fill="#FACC15" stroke="#A16207" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'strawberry':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M22 30 Q40 22 58 30 Q62 52 40 66 Q18 52 22 30 Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="3.5" />
          <polygon points="28,24 40,14 52,24 40,28" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
          <circle cx="33" cy="40" r="2" fill="#FEF08A" />
          <circle cx="47" cy="40" r="2" fill="#FEF08A" />
          <circle cx="40" cy="52" r="2" fill="#FEF08A" />
        </svg>
      );

    case 'watermelon':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M12 34 A28 28 0 0 0 68 34 Z" fill="#16A34A" stroke="#14532D" strokeWidth="3.5" />
          <path d="M17 34 A23 23 0 0 0 63 34 Z" fill="#EF4444" />
          <circle cx="32" cy="42" r="2.2" fill="#1E293B" />
          <circle cx="40" cy="47" r="2.2" fill="#1E293B" />
          <circle cx="48" cy="42" r="2.2" fill="#1E293B" />
        </svg>
      );

    // Space & Weather
    case 'sun':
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

    case 'moon':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M48 14 A26 26 0 1 0 64 54 A20 20 0 1 1 48 14 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'planet':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="18" fill="#0EA5E9" stroke="#0369A1" strokeWidth="3" />
          <ellipse cx="40" cy="40" rx="34" ry="9" fill="none" stroke="#F59E0B" strokeWidth="5" transform="rotate(-20 40 40)" />
        </svg>
      );

    case 'rocket':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 10 Q56 26 54 52 H26 Q24 26 40 10 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="3.5" />
          <polygon points="26,42 14,56 26,52" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <polygon points="54,42 66,56 54,52" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <circle cx="40" cy="32" r="7" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
          <polygon points="33,52 40,68 47,52" fill="#F97316" />
        </svg>
      );

    case 'cloudRain':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M22 46 H58 A12 12 0 0 0 56 24 A16 16 0 0 0 26 22 A12 12 0 0 0 22 46 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3.5" />
          <line x1="28" y1="54" x2="24" y2="66" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
          <line x1="42" y1="54" x2="38" y2="66" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
          <line x1="56" y1="54" x2="52" y2="66" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    // Body Senses
    case 'eye':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M10 40 Q40 16 70 40 Q40 64 10 40 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="40" cy="40" r="13" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="6" fill="#0F172A" />
          <circle cx="43" cy="37" r="2.5" fill="#FFFFFF" />
        </svg>
      );

    case 'ear':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M32 16 A18 18 0 0 1 56 38 Q56 54 44 64 Q34 68 30 58" fill="#FDBA74" stroke="#9A3412" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M34 28 A8 8 0 0 1 44 40 Q42 48 36 50" fill="none" stroke="#9A3412" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    // Professions & Habitats
    case 'doctor':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="28" r="14" fill="#FDE68A" stroke="#78350F" strokeWidth="3" />
          <path d="M20 66 Q20 44 40 44 Q60 44 60 66 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" />
          <path d="M34 54 H46 M40 48 V60" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'firefighter':
    case 'firetruck':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="12" y="28" width="56" height="28" rx="6" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
          <rect x="46" y="34" width="16" height="12" rx="2" fill="#BAE6FD" />
          <rect x="28" y="20" width="12" height="8" rx="3" fill="#38BDF8" />
          <circle cx="24" cy="58" r="8" fill="#1E293B" />
          <circle cx="56" cy="58" r="8" fill="#1E293B" />
        </svg>
      );

    case 'savanna':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="8" y="12" width="64" height="56" rx="14" fill="#FEF3C7" />
          <rect x="8" y="48" width="64" height="20" rx="8" fill="#84CC16" />
          <rect x="36" y="28" width="8" height="24" fill="#78350F" />
          <ellipse cx="40" cy="24" rx="22" ry="8" fill="#16A34A" />
        </svg>
      );

    case 'desert':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="8" y="12" width="64" height="56" rx="14" fill="#BAE6FD" />
          <circle cx="58" cy="26" r="9" fill="#FACC15" />
          <path d="M8 52 Q28 38 44 50 Q58 60 72 46 V68 H8 Z" fill="#F59E0B" />
        </svg>
      );

    case 'sea':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="8" y="12" width="64" height="56" rx="14" fill="#0EA5E9" />
          <path d="M12 36 Q26 28 40 36 Q54 44 68 36" fill="none" stroke="#E0F2FE" strokeWidth="4" strokeLinecap="round" />
          <path d="M12 52 Q26 44 40 52 Q54 60 68 52" fill="none" stroke="#BAE6FD" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    // Shapes
    case 'starShape':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="40,10 49,30 70,32 54,46 58,68 40,56 22,68 26,46 10,32 31,30" fill="#FACC15" stroke="#B45309" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'heartShape':
    case 'parents':
    case 'hugParents':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 66 C40 66 12 48 12 28 A15 15 0 0 1 40 22 A15 15 0 0 1 68 28 C68 48 40 66 40 66 Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="3.5" />
        </svg>
      );

    case 'triangleShape':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="40,14 68,64 12,64" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );

    case 'circleShape':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="28" fill="#10B981" stroke="#065F46" strokeWidth="3.5" />
        </svg>
      );

    // Emotions & Manners
    case 'happyFace':
    case 'thanks':
    case 'truthful':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="28" fill="#FDE047" stroke="#B45309" strokeWidth="3.5" />
          <circle cx="30" cy="34" r="4" fill="#1E293B" />
          <circle cx="50" cy="34" r="4" fill="#1E293B" />
          <path d="M26 46 Q40 60 54 46" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'sadFace':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="28" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="3.5" />
          <circle cx="30" cy="34" r="4" fill="#1E293B" />
          <circle cx="50" cy="34" r="4" fill="#1E293B" />
          <path d="M28 54 Q40 44 52 54" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <path d="M54 41 Q58 49 54 52 Q50 49 54 41 Z" fill="#0284C7" />
        </svg>
      );

    case 'angryFace':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="28" fill="#FCA5A5" stroke="#B91C1C" strokeWidth="3.5" />
          <line x1="24" y1="26" x2="36" y2="32" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="56" y1="26" x2="44" y2="32" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="30" cy="36" r="3.5" fill="#1E293B" />
          <circle cx="50" cy="36" r="3.5" fill="#1E293B" />
          <path d="M28 53 Q40 46 52 53" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'shareToys':
    case 'helpFriend':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="28" cy="28" r="10" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.5" />
          <circle cx="52" cy="28" r="10" fill="#7DD3FC" stroke="#0369A1" strokeWidth="2.5" />
          <path d="M16 60 Q28 42 40 52 Q52 42 64 60" fill="none" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" />
          <circle cx="40" cy="44" r="6" fill="#FACC15" />
        </svg>
      );

    case 'knockDoor':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="20" y="12" width="40" height="56" rx="6" fill="#D97706" stroke="#78350F" strokeWidth="3.5" />
          <circle cx="50" cy="42" r="4" fill="#FACC15" />
          <path d="M10 34 L16 38 M10 44 L16 42" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    // Missions & Creative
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

    case 'teeth':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M22 20 Q40 14 58 20 Q64 36 56 60 Q48 64 44 46 Q40 42 36 46 Q32 64 24 60 Q16 36 22 20 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3.5" />
          <path d="M52 24 L62 14" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'palette':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 12 A28 28 0 1 0 66 48 Q66 38 56 38 Q48 38 48 30 A14 14 0 0 0 40 12 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="3.5" />
          <circle cx="27" cy="30" r="5" fill="#EF4444" />
          <circle cx="24" cy="46" r="5" fill="#0EA5E9" />
          <circle cx="38" cy="56" r="5" fill="#10B981" />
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
