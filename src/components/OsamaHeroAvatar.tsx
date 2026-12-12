import React, { useEffect, useId, useState } from 'react';
import { motion } from 'motion/react';
import { CompanionConfig, ShasColorId, ShasMood } from '../engine/types';
import { AVATAR_CHANGED_EVENT, loadOsamaAvatar } from '../engine/storage';

export type OsamaAvatarMode = 'driver' | 'footballer' | 'explorer' | 'celebrate';

interface OsamaHeroAvatarProps {
  mode: OsamaAvatarMode;
  companion?: CompanionConfig;
  mood?: ShasMood;
  headlightsOn?: boolean;
  avatarDataUrl?: string | null;
  className?: string;
}

const DEFAULT_COMPANION: CompanionConfig = {
  vehicle: 'shas',
  color: 'sand',
  tire: 'standard',
  decal: 'none',
  roof: 'none',
  unlockedIds: ['vehicle-shas', 'color-sand', 'tire-standard', 'decal-none', 'roof-none'],
};

const COLOR_MAP: Record<ShasColorId, { main: string; shade: string; highlight: string; stripe: string }> = {
  sand: { main: '#F5C451', shade: '#D99B26', highlight: '#FDE68A', stripe: '#92400E' },
  crimson: { main: '#EF4444', shade: '#B91C1C', highlight: '#FCA5A5', stripe: '#FEF3C7' },
  sky: { main: '#0EA5E9', shade: '#0369A1', highlight: '#7DD3FC', stripe: '#FDE047' },
  emerald: { main: '#10B981', shade: '#047857', highlight: '#6EE7B7', stripe: '#FFFFFF' },
  rally: { main: '#F97316', shade: '#C2410C', highlight: '#FDBA74', stripe: '#1E293B' },
};

const AvatarHead: React.FC<{
  cx: number;
  cy: number;
  r: number;
  photoUrl: string | null;
  clipId: string;
  hat?: 'cap' | 'explorer' | 'celebrate' | 'none';
  mood?: ShasMood;
}> = ({ cx, cy, r, photoUrl, clipId, hat = 'cap', mood = 'happy' }) => {
  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>

      {/* Subtle warm neck & collar */}
      <rect
        x={cx - r * 0.28}
        y={cy + r * 0.72}
        width={r * 0.56}
        height={r * 0.4}
        rx={r * 0.16}
        fill="#F4C7A1"
      />

      {/* Head Base Circle */}
      <circle
        cx={cx}
        cy={cy}
        r={r + 2}
        fill="#FAD6B8"
        stroke="#1E293B"
        strokeWidth="3"
      />

      {photoUrl ? (
        <image
          href={photoUrl}
          x={cx - r}
          y={cy - r}
          width={r * 2}
          height={r * 2}
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${clipId})`}
        />
      ) : (
        /* Cute Default Cartoon Face for Osama */
        <g>
          {/* Hair */}
          <path
            d={`M${cx - r * 0.92} ${cy - r * 0.12} Q${cx - r * 0.85} ${cy - r * 1.05} ${cx} ${cy - r * 1.02} Q${cx + r * 0.85} ${cy - r * 1.05} ${cx + r * 0.92} ${cy - r * 0.12} Q${cx + r * 0.5} ${cy - r * 0.55} ${cx} ${cy - r * 0.45} Q${cx - r * 0.5} ${cy - r * 0.55} ${cx - r * 0.92} ${cy - r * 0.12} Z`}
            fill="#292524"
          />
          {/* Rosy cheeks */}
          <circle cx={cx - r * 0.52} cy={cy + r * 0.18} r={r * 0.16} fill="#FCA5A5" opacity="0.65" />
          <circle cx={cx + r * 0.52} cy={cy + r * 0.18} r={r * 0.16} fill="#FCA5A5" opacity="0.65" />
          {/* Eyes */}
          {mood === 'sleepy' ? (
            <g stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none">
              <path d={`M${cx - r * 0.45} ${cy - r * 0.05} Q${cx - r * 0.3} ${cy + r * 0.08} ${cx - r * 0.15} ${cy - r * 0.05}`} />
              <path d={`M${cx + r * 0.15} ${cy - r * 0.05} Q${cx + r * 0.3} ${cy + r * 0.08} ${cx + r * 0.45} ${cy - r * 0.05}`} />
            </g>
          ) : (
            <g>
              <circle cx={cx - r * 0.32} cy={cy - r * 0.06} r={r * 0.13} fill="#0F172A" />
              <circle cx={cx - r * 0.28} cy={cy - r * 0.1} r={r * 0.045} fill="#FFFFFF" />
              <circle cx={cx + r * 0.32} cy={cy - r * 0.06} r={r * 0.13} fill="#0F172A" />
              <circle cx={cx + r * 0.36} cy={cy - r * 0.1} r={r * 0.045} fill="#FFFFFF" />
            </g>
          )}
          {/* Happy Smile */}
          <path
            d={
              mood === 'excited' || mood === 'cheering'
                ? `M${cx - r * 0.34} ${cy + r * 0.26} Q${cx} ${cy + r * 0.65} ${cx + r * 0.34} ${cy + r * 0.26}`
                : `M${cx - r * 0.28} ${cy + r * 0.28} Q${cx} ${cy + r * 0.52} ${cx + r * 0.28} ${cy + r * 0.28}`
            }
            fill="none"
            stroke="#9A3412"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Smooth Circular Frame Border */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="#1E293B"
        strokeWidth="2.8"
      />

      {/* Mode Hats / Helmets */}
      {hat === 'cap' && (
        <g>
          <path
            d={`M${cx - r * 0.98} ${cy - r * 0.42} Q${cx - r * 0.8} ${cy - r * 1.25} ${cx + r * 0.06} ${cy - r * 1.2} Q${cx + r * 0.92} ${cy - r * 1.15} ${cx + r * 0.96} ${cy - r * 0.42} Z`}
            fill="#EF4444"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          <path
            d={`M${cx + r * 0.1} ${cy - r * 0.48} Q${cx + r * 0.95} ${cy - r * 0.52} ${cx + r * 1.38} ${cy - r * 0.32} Q${cx + r * 0.9} ${cy - r * 0.22} ${cx + r * 0.1} ${cy - r * 0.34} Z`}
            fill="#FACC15"
            stroke="#1E293B"
            strokeWidth="2.2"
          />
          <circle cx={cx} cy={cy - r * 0.84} r={r * 0.14} fill="#FACC15" />
        </g>
      )}

      {hat === 'explorer' && (
        <g>
          {/* Space / Adventure Explorer Helmet Rim & Hat */}
          <ellipse
            cx={cx}
            cy={cy - r * 0.56}
            rx={r * 1.26}
            ry={r * 0.26}
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="2.4"
          />
          <path
            d={`M${cx - r * 0.88} ${cy - r * 0.56} Q${cx - r * 0.68} ${cy - r * 1.32} ${cx} ${cy - r * 1.32} Q${cx + r * 0.68} ${cy - r * 1.32} ${cx + r * 0.88} ${cy - r * 0.56} Z`}
            fill="#FBBF24"
            stroke="#78350F"
            strokeWidth="2.5"
          />
          <circle cx={cx} cy={cy - r * 0.92} r={r * 0.18} fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="1.8" />
        </g>
      )}

      {hat === 'celebrate' && (
        <g>
          {/* Golden Champion Crown */}
          <path
            d={`M${cx - r * 0.72} ${cy - r * 0.78} L${cx - r * 0.85} ${cy - r * 1.32} L${cx - r * 0.32} ${cy - r * 1.05} L${cx} ${cy - r * 1.45} L${cx + r * 0.32} ${cy - r * 1.05} L${cx + r * 0.85} ${cy - r * 1.32} L${cx + r * 0.72} ${cy - r * 0.78} Z`}
            fill="#FACC15"
            stroke="#B45309"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx={cx} cy={cy - r * 1.02} r={r * 0.11} fill="#EF4444" />
        </g>
      )}
    </g>
  );
};

export const OsamaHeroAvatar: React.FC<OsamaHeroAvatarProps> = ({
  mode,
  companion = DEFAULT_COMPANION,
  mood = 'happy',
  headlightsOn = false,
  avatarDataUrl,
  className = 'w-full h-auto',
}) => {
  const uniqueId = useId().replace(/:/g, '');
  const [storedPhoto, setStoredPhoto] = useState<string | null>(() => loadOsamaAvatar());

  useEffect(() => {
    const sync = () => setStoredPhoto(loadOsamaAvatar());
    window.addEventListener(AVATAR_CHANGED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(AVATAR_CHANGED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const photoUrl = avatarDataUrl !== undefined ? avatarDataUrl : storedPhoto;

  // MODE 1: DRIVER (Inside customized Shas pickup or Racecar)
  if (mode === 'driver') {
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
        aria-label="أسامة يقود مركبة الأبطال"
        animate={
          mood === 'excited' || mood === 'cheering'
            ? { y: [0, -8, 0, -5, 0], rotate: [0, -1.2, 1.2, 0] }
            : mood === 'sleepy'
              ? { y: [0, 2, 0] }
              : { y: [0, -3, 0] }
        }
        transition={{
          duration: mood === 'excited' || mood === 'cheering' ? 0.75 : 2.6,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <defs>
          <linearGradient id={`bodyGrad-${uniqueId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.highlight} />
            <stop offset="30%" stopColor={palette.main} />
            <stop offset="100%" stopColor={palette.shade} />
          </linearGradient>
          <linearGradient id={`glassGrad-${uniqueId}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="55%" stopColor="#BAE6FD" />
            <stop offset="100%" stopColor="#7DD3FC" />
          </linearGradient>
          <radialGradient id={`beamGrad-${uniqueId}`} cx="0" cy="0.5" r="1">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="190" cy="228" rx="145" ry="12" fill="rgba(95, 70, 35, 0.16)" />

        {(headlightsOn || mood === 'excited') && (
          <polygon points="344,142 380,122 380,175 344,158" fill={`url(#beamGrad-${uniqueId})`} />
        )}

        {(mood === 'excited' || mood === 'cheering') && (
          <g opacity="0.75">
            <circle cx="32" cy="184" r="10" fill="#E7DFD1" />
            <circle cx="16" cy="172" r="13" fill="#EFE9DD" />
            <circle cx="44" cy="190" r="7" fill="#D6CCBA" />
          </g>
        )}

        <g transform={`translate(0, ${bodyLift})`}>
          {/* Roof Accessories */}
          {companion.roof === 'lightbar' && (
            <g>
              <rect x="208" y={isRacecar ? 66 : 42} width="66" height="14" rx="6" fill="#1E293B" />
              <circle cx="220" cy={isRacecar ? 73 : 49} r="4.5" fill="#FDE047" />
              <circle cx="234" cy={isRacecar ? 73 : 49} r="4.5" fill="#FEF9C3" />
              <circle cx="248" cy={isRacecar ? 73 : 49} r="4.5" fill="#FEF9C3" />
              <circle cx="262" cy={isRacecar ? 73 : 49} r="4.5" fill="#FDE047" />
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
            <g transform={`translate(236, ${isRacecar ? 38 : 16})`}>
              <path d="M-16,10 L16,10 L12,28 Q0,36 -12,28 Z" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
              <path d="M-16,13 Q-26,13 -24,22 Q-22,28 -12,26" fill="none" stroke="#F59E0B" strokeWidth="3" />
              <path d="M16,13 Q26,13 24,22 Q22,28 12,26" fill="none" stroke="#F59E0B" strokeWidth="3" />
              <rect x="-5" y="31" width="10" height="8" fill="#D97706" />
              <rect x="-12" y="38" width="24" height="5" rx="2" fill="#92400E" />
            </g>
          )}

          {isRacecar ? (
            <g>
              <path d="M46 118 L34 86 L66 86 L74 118 Z" fill={palette.shade} stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
              <rect x="26" y="80" width="48" height="10" rx="4" fill={palette.main} stroke="#1E293B" strokeWidth="3.5" />
              <path
                d="M44 134 Q68 114 148 114 L188 70 Q204 62 258 66 L302 112 L346 124 Q360 130 356 156 Q354 184 338 184 L54 184 Q40 184 40 160 Z"
                fill={`url(#bodyGrad-${uniqueId})`}
                stroke="#1E293B"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              <path d="M52 150 L340 150" stroke={palette.stripe} strokeWidth="6" strokeLinecap="round" />
              <path
                d="M174 114 L196 76 Q210 70 256 74 L290 114 Z"
                fill={`url(#glassGrad-${uniqueId})`}
                stroke="#1E293B"
                strokeWidth="4"
                strokeLinejoin="round"
              />
            </g>
          ) : (
            <g>
              <path d="M286 112 L286 64 Q286 56 278 56 L272 56" fill="none" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
              <path
                d="M46 115 L182 115 L196 58 Q202 49 218 49 L276 49 Q288 49 296 63 L317 113 L338 118 Q350 121 350 135 L350 175 Q350 185 336 185 L58 185 Q42 185 42 170 L42 126 Q42 115 46 115 Z"
                fill={`url(#bodyGrad-${uniqueId})`}
                stroke="#451A03"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              <rect x="44" y="109" width="142" height="9" rx="4.5" fill={palette.shade} stroke="#451A03" strokeWidth="3" />
              <path d="M54 146 L176 146 L186 138 L302 138" stroke={palette.stripe} strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.85" />
              <path
                d="M204 62 L270 62 Q280 62 286 72 L301 114 L193 114 Z"
                fill={`url(#glassGrad-${uniqueId})`}
                stroke="#1E293B"
                strokeWidth="4"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Osama Driving Inside Cabin + Steering Wheel */}
          <g transform={isRacecar ? 'translate(-6, 4)' : 'translate(0, 0)'}>
            {/* Driver shoulders */}
            <path
              d="M222 113 Q226 98 242 98 Q258 98 264 113 Z"
              fill="#0284C7"
              stroke="#1E293B"
              strokeWidth="2.2"
            />
            {/* Steering Wheel */}
            <path d="M268 112 L284 95" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="284" cy="96" rx="5" ry="12" transform="rotate(-25 284 96)" fill="none" stroke="#1E293B" strokeWidth="3.5" />
            {/* Hand on wheel */}
            <circle cx="277" cy="100" r="4.5" fill="#F4C7A1" stroke="#1E293B" strokeWidth="1.8" />

            {/* Osama's Head */}
            <AvatarHead
              cx={244}
              cy={87}
              r={18}
              photoUrl={photoUrl}
              clipId={`driver-face-${uniqueId}`}
              hat="cap"
              mood={mood}
            />
          </g>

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

          {/* Headlight & Bumpers */}
          <rect x="334" y="132" width="16" height="22" rx="5" fill={mood === 'sleepy' ? '#94A3B8' : '#FEF08A'} stroke="#451A03" strokeWidth="2.5" />
          <rect x="328" y="166" width="28" height="16" rx="7" fill="#334155" stroke="#0F172A" strokeWidth="3" />
          <rect x="30" y="166" width="22" height="16" rx="6" fill="#334155" stroke="#0F172A" strokeWidth="3" />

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
  }

  // MODE 2: FOOTBALLER (Little soccer star with animated bouncing ball)
  if (mode === 'footballer') {
    return (
      <motion.svg
        viewBox="0 0 220 230"
        className={className}
        aria-label="أسامة لاعب كرة القدم"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ellipse cx="105" cy="212" rx="68" ry="10" fill="rgba(16, 185, 129, 0.2)" />

        {/* Left & Right Arms */}
        <motion.path
          d="M72 114 Q45 128 38 145"
          fill="none"
          stroke="#F4C7A1"
          strokeWidth="12"
          strokeLinecap="round"
          style={{ transformOrigin: '72px 114px' }}
          animate={{ rotate: [0, -6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
        <motion.path
          d="M138 114 Q162 104 172 90"
          fill="none"
          stroke="#F4C7A1"
          strokeWidth="12"
          strokeLinecap="round"
          style={{ transformOrigin: '138px 114px' }}
          animate={{ rotate: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />

        {/* Legs & Boots */}
        <rect x="80" y="160" width="16" height="36" rx="7" fill="#F4C7A1" stroke="#1E293B" strokeWidth="2.5" />
        <rect x="114" y="160" width="16" height="36" rx="7" fill="#F4C7A1" stroke="#1E293B" strokeWidth="2.5" />
        <rect x="74" y="188" width="26" height="14" rx="7" fill="#0F172A" />
        <rect x="112" y="188" width="26" height="14" rx="7" fill="#0F172A" />

        {/* Shorts */}
        <path d="M74 148 H136 L140 172 H112 L105 162 L98 172 H70 Z" fill="#0F172A" stroke="#1E293B" strokeWidth="2.5" />

        {/* Green & Gold #10 Jersey */}
        <path
          d="M68 106 Q105 94 142 106 L150 124 L136 128 L136 152 H74 V128 L60 124 Z"
          fill="#10B981"
          stroke="#064E3B"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <text x="105" y="140" textAnchor="middle" fontSize="20" fontWeight="900" fill="#FEF08A" fontFamily="Cairo, sans-serif">
          ١٠
        </text>

        {/* Osama's Head */}
        <AvatarHead
          cx={105}
          cy={68}
          r={32}
          photoUrl={photoUrl}
          clipId={`footballer-face-${uniqueId}`}
          hat="cap"
          mood={mood}
        />

        {/* Animated Football */}
        <g transform="translate(176, 184)">
          <motion.g
            animate={{ y: [0, -14, 0], rotate: [0, 180, 360] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="0" cy="0" r="21" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
            <polygon points="0,-9 8,-3 5,7 -5,7 -8,-3" fill="#1E293B" />
            <path d="M0,-9 L0,-21 M8,-3 L19,-7 M5,7 L13,16 M-5,7 L-13,16 M-8,-3 L-19,-7" stroke="#1E293B" strokeWidth="2.2" />
          </motion.g>
        </g>
      </motion.svg>
    );
  }

  // MODE 3: EXPLORER (Young adventurer with explorer hat & compass/stars)
  if (mode === 'explorer') {
    return (
      <motion.svg
        viewBox="0 0 220 225"
        className={className}
        aria-label="أسامة المستكشف الصغير"
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ellipse cx="110" cy="208" rx="64" ry="10" fill="rgba(14, 165, 233, 0.18)" />

        {/* Sparkle Stars */}
        <motion.path
          d="M34 52 L38 62 L48 64 L40 71 L42 81 L34 76 L26 81 L28 71 L20 64 L30 62 Z"
          fill="#FACC15"
          animate={{ scale: [0.9, 1.15, 0.9], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />
        <motion.path
          d="M184 44 L187 51 L195 53 L189 58 L190 66 L184 62 L178 66 L179 58 L173 53 L181 51 Z"
          fill="#38BDF8"
          animate={{ scale: [1.1, 0.85, 1.1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2.1, repeat: Infinity }}
        />

        {/* Explorer Backpack */}
        <rect x="64" y="108" width="92" height="52" rx="18" fill="#D97706" stroke="#78350F" strokeWidth="3" />

        {/* Legs & Boots */}
        <rect x="84" y="156" width="18" height="36" rx="8" fill="#1E3A8A" stroke="#0F172A" strokeWidth="2.5" />
        <rect x="118" y="156" width="18" height="36" rx="8" fill="#1E3A8A" stroke="#0F172A" strokeWidth="2.5" />
        <rect x="78" y="185" width="26" height="14" rx="7" fill="#78350F" />
        <rect x="116" y="185" width="26" height="14" rx="7" fill="#78350F" />

        {/* Explorer Jacket */}
        <path
          d="M72 106 Q110 95 148 106 L154 156 H66 Z"
          fill="#0EA5E9"
          stroke="#0369A1"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="98" y="104" width="24" height="52" fill="#E0F2FE" />
        {/* Compass Badge on chest */}
        <circle cx="85" cy="128" r="9" fill="#FACC15" stroke="#78350F" strokeWidth="2" />

        {/* Arms + Magnifying Glass */}
        <path d="M70 114 Q48 128 45 142" fill="none" stroke="#F4C7A1" strokeWidth="11" strokeLinecap="round" />
        <path d="M148 114 Q170 112 178 96" fill="none" stroke="#F4C7A1" strokeWidth="11" strokeLinecap="round" />
        <g transform="translate(182, 82)">
          <line x1="-6" y1="14" x2="-14" y2="26" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <circle cx="0" cy="0" r="14" fill="#BAE6FD" stroke="#0284C7" strokeWidth="3.5" />
        </g>

        {/* Osama's Head */}
        <AvatarHead
          cx={110}
          cy={72}
          r={32}
          photoUrl={photoUrl}
          clipId={`explorer-face-${uniqueId}`}
          hat="explorer"
          mood={mood}
        />
      </motion.svg>
    );
  }

  // MODE 4: CELEBRATE (Jumping & cheering hero with raised arms and golden crown)
  return (
    <motion.svg
      viewBox="0 0 220 225"
      className={className}
      aria-label="أسامة يحتفل بالفوز"
      animate={{ y: [0, -14, 0], scale: [1, 1.04, 1] }}
      transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Golden Glory Halo */}
      <circle cx="110" cy="108" r="76" fill="#FEF3C7" opacity="0.7" />
      <circle cx="110" cy="108" r="58" fill="#FDE68A" opacity="0.55" />

      {/* Superhero Cape */}
      <motion.path
        d="M72 110 Q42 150 38 184 Q110 172 182 184 Q178 150 148 110 Z"
        fill="#EF4444"
        stroke="#991B1B"
        strokeWidth="3"
        style={{ transformOrigin: '110px 110px' }}
        animate={{ scaleX: [1, 1.06, 1] }}
        transition={{ duration: 0.8, repeat: Infinity }}
      />

      {/* Raised Cheering Arms */}
      <motion.path
        d="M74 118 Q48 92 44 64"
        fill="none"
        stroke="#F4C7A1"
        strokeWidth="12"
        strokeLinecap="round"
        style={{ transformOrigin: '74px 118px' }}
        animate={{ rotate: [0, -8, 0] }}
        transition={{ duration: 0.6, repeat: Infinity }}
      />
      <motion.path
        d="M146 118 Q172 92 176 64"
        fill="none"
        stroke="#F4C7A1"
        strokeWidth="12"
        strokeLinecap="round"
        style={{ transformOrigin: '146px 118px' }}
        animate={{ rotate: [0, 8, 0] }}
        transition={{ duration: 0.6, repeat: Infinity }}
      />

      {/* Jumping Legs */}
      <path d="M88 156 L76 192" stroke="#1E3A8A" strokeWidth="16" strokeLinecap="round" />
      <path d="M132 156 L144 192" stroke="#1E3A8A" strokeWidth="16" strokeLinecap="round" />
      <ellipse cx="72" cy="196" rx="13" ry="7" fill="#0F172A" />
      <ellipse cx="148" cy="196" rx="13" ry="7" fill="#0F172A" />

      {/* Hero Suit */}
      <path
        d="M74 108 Q110 98 146 108 L142 160 H78 Z"
        fill="#0EA5E9"
        stroke="#0369A1"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Star Emblem on Chest */}
      <polygon
        points="110,118 114,127 124,128 117,134 119,144 110,139 101,144 103,134 96,128 106,127"
        fill="#FACC15"
        stroke="#B45309"
        strokeWidth="1.5"
      />

      {/* Osama's Head with Golden Crown */}
      <AvatarHead
        cx={110}
        cy={76}
        r={33}
        photoUrl={photoUrl}
        clipId={`celebrate-face-${uniqueId}`}
        hat="celebrate"
        mood="cheering"
      />
    </motion.svg>
  );
};
