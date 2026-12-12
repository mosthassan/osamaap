import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { BatteryLow, Lock, Moon, Volume2 } from 'lucide-react';
import { CompanionConfig } from '../engine/types';
import { CaptainShasSVG } from './ShasGraphics';
import { playAudio, playSound } from '../engine/audio';

interface SleepModeOverlayProps {
  companion: CompanionConfig;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onRequestParentUnlock: () => void;
}

export const SleepModeOverlay: React.FC<SleepModeOverlayProps> = ({
  companion,
  voiceEnabled,
  sfxEnabled,
  onRequestParentUnlock,
}) => {
  useEffect(() => {
    playSound('sleep', sfxEnabled);
    void playAudio(
      'sleep_mode_msg',
      'تعب البطل أسامة اليوم ونفد الوقود! هيا نرتاح ونشحن طاقتنا لنلعب غداً.',
      voiceEnabled
    );
  }, [voiceEnabled, sfxEnabled]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950 p-6 text-center text-white"
      role="dialog"
      aria-modal="true"
      aria-label="وضع الراحة ونفاد الوقود"
    >
      {/* Night Stars */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-75">
        <Moon className="absolute top-10 left-10 h-14 w-14 text-amber-200" />
        <div className="absolute top-20 right-16 h-2.5 w-2.5 rounded-full bg-amber-100" />
        <div className="absolute top-32 left-1/3 h-2 w-2 rounded-full bg-sky-100" />
        <div className="absolute top-16 left-2/3 h-3 w-3 rounded-full bg-amber-200" />
      </div>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative z-10 w-full max-w-md rounded-3xl border border-white/15 bg-slate-900/85 p-7 shadow-2xl"
      >
        <div className="mx-auto mb-2 flex items-center justify-center gap-2 text-amber-300">
          <BatteryLow className="h-7 w-7" />
          <span className="font-display text-lg font-extrabold">نفد الوقود · وقت النوم</span>
        </div>

        <div className="mx-auto max-w-[270px] my-2">
          <CaptainShasSVG companion={companion} mood="sleepy" headlightsOn={false} />
        </div>

        {/* Floating Zzz */}
        <motion.div
          animate={{ y: [0, -10, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="font-display text-xl font-black text-sky-300"
        >
          Zzz ...
        </motion.div>

        <h2 className="mt-2 font-display text-2xl font-black text-white">
          تصبح على خير يا بطل!
        </h2>
        <p className="mt-2 text-base text-slate-300 leading-relaxed">
          البطل أسامة وسيارته متعبان الآن ويحتاجان للشحن والراحة حتى الغد. أحسنت اليوم!
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={() =>
              void playAudio(
                'sleep_mode_msg',
                'تعب البطل أسامة اليوم ونفد الوقود! هيا نرتاح ونشحن طاقتنا لنلعب غداً.',
                true
              )
            }
            className="clay-btn flex items-center justify-center gap-2 bg-indigo-600 py-3 text-sm font-bold text-white cursor-pointer"
          >
            <Volume2 className="h-5 w-5" />
            <span>استمع لرسالة الراحة</span>
          </button>

          <button
            type="button"
            onClick={onRequestParentUnlock}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-white/15 cursor-pointer"
          >
            <Lock className="h-4 w-4" />
            <span>بوابة الأب (تمديد أو فتح)</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
