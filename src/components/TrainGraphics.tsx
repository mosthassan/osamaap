import React, { useEffect, useId, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { AlphabetWagonDef } from '../engine/types';
import { AVATAR_CHANGED_EVENT, loadOsamaAvatar } from '../engine/storage';

interface TrainLocomotiveSVGProps {
  activeLetterChar?: string;
  puffing?: boolean;
  className?: string;
}

export const TrainLocomotiveSVG: React.FC<TrainLocomotiveSVGProps> = ({
  activeLetterChar = 'أ',
  puffing = false,
  className = 'w-full max-w-[300px] h-auto',
}) => {
  const uniqueId = useId().replace(/:/g, '');
  const [photoUrl, setPhotoUrl] = useState<string | null>(() => loadOsamaAvatar());

  useEffect(() => {
    const sync = () => setPhotoUrl(loadOsamaAvatar());
    window.addEventListener(AVATAR_CHANGED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(AVATAR_CHANGED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return (
    <motion.svg
      viewBox="0 0 360 190"
      className={className}
      aria-label="قاطرة قطار الحروف السريع بقيادة البطل أسامة"
      animate={puffing ? { y: [0, -5, 0, -3, 0] } : { y: [0, -2, 0] }}
      transition={{ duration: puffing ? 0.65 : 2.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <defs>
        <linearGradient id={`locoRed-${uniqueId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="45%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#9F1239" />
        </linearGradient>
        <linearGradient id={`locoGold-${uniqueId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`locoTeal-${uniqueId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <clipPath id={`conductorClip-${uniqueId}`}>
          <circle cx="92" cy="76" r="21" />
        </clipPath>
      </defs>

      {/* Railway Track Base */}
      <rect x="8" y="168" width="344" height="8" rx="4" fill="#78716C" />
      <g fill="#A8A29E">
        {[24, 60, 96, 132, 168, 204, 240, 276, 312].map((rx) => (
          <rect key={rx} x={rx} y="166" width="18" height="12" rx="3" />
        ))}
      </g>

      {/* Animated Steam Puffs */}
      <motion.g
        animate={{ y: [0, -14, -24], opacity: [0.85, 0.55, 0], scale: [0.85, 1.15, 1.3] }}
        transition={{ duration: puffing ? 0.9 : 1.9, repeat: Infinity, ease: 'easeOut' }}
        style={{ transformOrigin: '264px 36px' }}
      >
        <circle cx="264" cy="34" r="11" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        <circle cx="248" cy="24" r="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <circle cx="228" cy="18" r="11" fill="#F1F5F9" opacity="0.85" />
      </motion.g>

      {/* Rear Coupling Hook */}
      <rect x="14" y="128" width="22" height="10" rx="4" fill="#334155" />

      {/* Smokestack */}
      <path
        d="M250 76 L245 46 L283 46 L278 76 Z"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect x="242" y="40" width="44" height="10" rx="5" fill={`url(#locoGold-${uniqueId})`} stroke="#78350F" strokeWidth="2.5" />

      {/* Golden Brass Dome */}
      <path
        d="M180 78 Q196 52 212 78 Z"
        fill={`url(#locoGold-${uniqueId})`}
        stroke="#78350F"
        strokeWidth="3"
      />

      {/* Cab Roof */}
      <path
        d="M40 36 Q96 22 148 36 L144 48 L44 48 Z"
        fill={`url(#locoGold-${uniqueId})`}
        stroke="#78350F"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Conductor Cab */}
      <rect
        x="48"
        y="48"
        width="90"
        height="88"
        rx="12"
        fill={`url(#locoTeal-${uniqueId})`}
        stroke="#064E3B"
        strokeWidth="3.5"
      />

      {/* Cab Window with Conductor Osama */}
      <rect x="61" y="54" width="62" height="46" rx="14" fill="#E0F2FE" stroke="#064E3B" strokeWidth="3" />
      {photoUrl ? (
        <g>
          <circle cx="92" cy="76" r="22" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.5" />
          <image
            href={photoUrl}
            x="71"
            y="55"
            width="42"
            height="42"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#conductorClip-${uniqueId})`}
          />
          {/* Conductor Cap */}
          <path d="M72 62 Q92 48 112 62 Z" fill="#1D4ED8" stroke="#0F172A" strokeWidth="2" />
          <rect x="70" y="60" width="44" height="5" rx="2.5" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
        </g>
      ) : (
        <g>
          <circle cx="92" cy="78" r="19" fill="#FAD6B8" stroke="#1E293B" strokeWidth="2.4" />
          <circle cx="85" cy="76" r="2.5" fill="#0F172A" />
          <circle cx="99" cy="76" r="2.5" fill="#0F172A" />
          <path d="M85 84 Q92 90 99 84" fill="none" stroke="#9A3412" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M73 68 Q92 52 111 68 Z" fill="#1D4ED8" stroke="#0F172A" strokeWidth="2" />
          <rect x="71" y="66" width="42" height="5" rx="2.5" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
        </g>
      )}

      {/* Main Engine Boiler */}
      <rect
        x="136"
        y="74"
        width="160"
        height="62"
        rx="16"
        fill={`url(#locoRed-${uniqueId})`}
        stroke="#4C0519"
        strokeWidth="3.5"
      />
      {/* Brass Boiler Bands */}
      <rect x="172" y="74" width="8" height="62" fill="#FACC15" stroke="#78350F" strokeWidth="1.5" />
      <rect x="234" y="74" width="8" height="62" fill="#FACC15" stroke="#78350F" strokeWidth="1.5" />

      {/* Active Letter Badge Plate on Locomotive */}
      <circle cx="206" cy="105" r="20" fill="#FFFBEB" stroke="#B45309" strokeWidth="3" />
      <text
        x="206"
        y="113"
        textAnchor="middle"
        fontSize="22"
        fontWeight="900"
        fill="#0F172A"
        fontFamily="Cairo, sans-serif"
      >
        {activeLetterChar}
      </text>

      {/* Nose Cone & Friendly Headlight */}
      <path
        d="M294 78 Q316 84 316 105 Q316 126 294 132 Z"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth="3"
      />
      <circle cx="312" cy="96" r="8" fill="#FEF08A" stroke="#B45309" strokeWidth="2.5" />

      {/* Cowcatcher Front Bumper */}
      <path
        d="M296 134 L340 156 L296 156 Z"
        fill={`url(#locoGold-${uniqueId})`}
        stroke="#78350F"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Chassis Bar */}
      <rect x="34" y="132" width="268" height="14" rx="7" fill="#1E293B" stroke="#0F172A" strokeWidth="2.5" />

      {/* Three Wheels with Connecting Rod */}
      {[78, 166, 250].map((cx, i) => (
        <g key={cx} transform={`translate(${cx}, ${i === 0 ? 148 : 150})`}>
          <circle cx="0" cy="0" r={i === 0 ? 22 : 19} fill="#1E293B" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="0" cy="0" r={i === 0 ? 12 : 10} fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
          <circle cx="0" cy="0" r="4.5" fill="#1E293B" />
        </g>
      ))}
      <motion.rect
        x="76"
        y="145"
        width="176"
        height="7"
        rx="3.5"
        fill="#E2E8F0"
        stroke="#475569"
        strokeWidth="2"
        animate={puffing ? { x: [-4, 4, -4], y: [0, -2, 0] } : { x: [-2, 2, -2] }}
        transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }}
      />
    </motion.svg>
  );
};

interface TrainWagonButtonProps {
  wagon: AlphabetWagonDef;
  index: number;
  isSelected: boolean;
  masteredCount: number;
  totalCount: number;
  onSelect: () => void;
}

export const TrainWagonButton: React.FC<TrainWagonButtonProps> = ({
  wagon,
  index,
  isSelected,
  masteredCount,
  totalCount,
  onSelect,
}) => {
  const allDone = masteredCount >= totalCount;

  return (
    <button
      type="button"
      onClick={onSelect}
      data-testid={`wagon-btn-${wagon.id}`}
      aria-pressed={isSelected}
      className={`group relative flex flex-col items-center shrink-0 min-w-[152px] sm:min-w-[166px] cursor-pointer transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-amber-500 ${
        isSelected ? '-translate-y-1' : 'hover:-translate-y-0.5'
      }`}
    >
      {/* Wagon Roof Strip */}
      <div
        className={`h-2.5 w-[88%] rounded-t-xl border-2 border-b-0 ${
          isSelected ? 'border-amber-500 bg-amber-300' : 'border-stone-300 bg-stone-200'
        }`}
      />

      {/* Wagon Main Body */}
      <div
        className={`relative w-full rounded-2xl border-2 p-2.5 text-center transition-all shadow-sm ${
          isSelected
            ? 'border-amber-500 bg-white ring-3 ring-amber-300/70 shadow-md'
            : allDone
              ? 'border-emerald-400 bg-emerald-50/85'
              : 'border-stone-200 bg-white/95 hover:border-amber-300'
        }`}
      >
        <div className="flex items-center justify-between gap-1.5 mb-1">
          <span
            className={`inline-flex h-6 items-center justify-center rounded-full bg-gradient-to-l ${wagon.themeColor} px-2 font-display text-[11px] font-black text-white whitespace-nowrap`}
          >
            عربة {index + 1}
          </span>
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-black tabular-nums whitespace-nowrap ${
              allDone ? 'text-emerald-700' : 'text-stone-600'
            }`}
          >
            {allDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />}
            <span>
              {masteredCount}/{totalCount}
            </span>
          </span>
        </div>

        <div className="flex items-center justify-center gap-1.5 py-0.5">
          <span className="text-2xl leading-none" aria-hidden="true">
            {wagon.emoji}
          </span>
          <span className="font-display text-xs font-black text-stone-900 truncate">
            {wagon.title}
          </span>
        </div>
      </div>

      {/* Twin Railway Wheels */}
      <div className="flex w-[76%] items-center justify-between -mt-1.5 px-2 pointer-events-none">
        {[0, 1].map((w) => (
          <span
            key={w}
            className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-stone-800 bg-stone-700 shadow-xs"
          >
            <span className="h-2 w-2 rounded-full bg-amber-300" />
          </span>
        ))}
      </div>
    </button>
  );
};

export const AlphabetPillarTrainSVG: React.FC<{ className?: string }> = ({
  className = 'w-16 h-16',
}) => (
  <svg viewBox="0 0 110 80" className={className} aria-hidden="true">
    <rect x="6" y="66" width="98" height="5" rx="2.5" fill="#78716C" />
    <path d="M68 24 L66 13 L82 13 L80 24 Z" fill="#1E293B" />
    <rect x="64" y="10" width="20" height="4.5" rx="2" fill="#F59E0B" />
    <rect x="14" y="20" width="30" height="34" rx="5" fill="#10B981" stroke="#064E3B" strokeWidth="2.5" />
    <rect x="19" y="24" width="20" height="14" rx="4" fill="#BAE6FD" stroke="#064E3B" strokeWidth="2" />
    <rect x="42" y="26" width="48" height="28" rx="8" fill="#E11D48" stroke="#4C0519" strokeWidth="2.5" />
    <circle cx="67" cy="40" r="10" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
    <text x="67" y="44" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0F172A" fontFamily="Cairo, sans-serif">
      أ
    </text>
    <path d="M90 42 L102 54 L90 54 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
    {[26, 56, 78].map((wx) => (
      <g key={wx} transform={`translate(${wx}, 58)`}>
        <circle cx="0" cy="0" r="8" fill="#1E293B" />
        <circle cx="0" cy="0" r="3.8" fill="#FACC15" />
      </g>
    ))}
  </svg>
);
