import React from 'react';
import { motion } from 'motion/react';
import { Star } from 'lucide-react';
import { OsamaHeroAvatar } from './OsamaHeroAvatar';

interface ConfettiBurstProps {
  visible: boolean;
  starsEarned: number;
  title: string;
  subtitle: string;
  onContinue: () => void;
}

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  left: ((idx * 17 + 7) % 92) + 4,
  delay: (idx % 6) * 0.08,
  color: ['#F59E0B', '#16A34A', '#0EA5E9', '#EF4444', '#FACC15'][idx % 5],
  rotate: (idx * 47) % 360,
}));

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({
  visible,
  starsEarned,
  title,
  subtitle,
  onContinue,
}) => {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Falling Confetti */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {CONFETTI_PIECES.map((piece) => (
          <motion.div
            key={piece.id}
            initial={{ y: -30, opacity: 1, rotate: piece.rotate }}
            animate={{ y: 900, opacity: 0, rotate: piece.rotate + 320 }}
            transition={{
              duration: 2.1,
              delay: piece.delay,
              ease: 'easeIn',
            }}
            style={{
              left: `${piece.left}%`,
              backgroundColor: piece.color,
            }}
            className="absolute top-0 h-4 w-3 rounded-sm"
          />
        ))}
      </div>

      <motion.div
        initial={{ scale: 0.78, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        className="clay-card relative z-10 w-full max-w-sm p-7 text-center"
      >
        <div className="mx-auto mb-2 flex h-32 w-32 items-center justify-center">
          <OsamaHeroAvatar mode="celebrate" className="w-full h-full" />
        </div>
        <h2 className="font-display text-2xl font-black text-stone-900">
          {title}
        </h2>
        <p className="mt-2 text-base font-medium text-stone-600">
          {subtitle}
        </p>

        <div className="clay-inset mx-auto mt-5 flex w-fit items-center gap-2 px-5 py-2.5">
          <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
          <span className="font-display text-2xl font-black tabular-nums text-amber-700">
            +{starsEarned}
          </span>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="clay-btn mt-6 w-full bg-emerald-600 py-3.5 font-display text-lg font-extrabold text-white cursor-pointer"
        >
          متابعة المغامرة
        </button>
      </motion.div>
    </div>
  );
};
