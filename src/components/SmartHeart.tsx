import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Volume2 } from 'lucide-react';
import { SMART_HEART_SCENARIOS } from '../engine/games';
import { SmartHeartOption } from '../engine/types';
import { GameItemSVG } from './ShasGraphics';
import { playAudio, playDadPraiseOrSpeak, playSound } from '../engine/audio';
import { ConfettiBurst } from './ConfettiBurst';

interface SmartHeartProps {
  completedHeartIds: string[];
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onCompleteScenario: (scenarioId: string, starsEarned: number) => void;
}

export const SmartHeart: React.FC<SmartHeartProps> = ({
  completedHeartIds,
  voiceEnabled,
  sfxEnabled,
  onCompleteScenario,
}) => {
  const [index, setIndex] = useState(0);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [celebrationStars, setCelebrationStars] = useState<number | null>(null);

  const scenario = SMART_HEART_SCENARIOS[index];
  const isAlreadyDone = completedHeartIds.includes(scenario.id);

  useEffect(() => {
    setWrongId(null);
    void playAudio(scenario.promptAudioId, scenario.promptAudio, voiceEnabled);
  }, [scenario.id, scenario.promptAudioId, scenario.promptAudio, voiceEnabled]);

  const handleOptionSelect = (opt: SmartHeartOption) => {
    if (opt.isCorrect) {
      setWrongId(null);
      playSound('fanfare', sfxEnabled);
      void playDadPraiseOrSpeak(
        opt.feedbackAudioId || 'encourage_2',
        opt.feedbackAudio,
        voiceEnabled
      );
      const earned = isAlreadyDone ? 2 : 5;
      setCelebrationStars(earned);
      onCompleteScenario(scenario.id, earned);
    } else {
      setWrongId(opt.id);
      playSound('error', sfxEnabled);
      void playAudio('', opt.feedbackAudio, voiceEnabled);
    }
  };

  return (
    <section className="space-y-5" aria-label="القلب الذكي">
      {/* Header & Scenario Progress */}
      <div className="clay-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void playAudio(scenario.promptAudioId, scenario.promptAudio, true)}
              aria-label="إعادة سماع الموقف"
              className="clay-btn flex h-14 w-14 items-center justify-center rounded-full bg-rose-500 text-white cursor-pointer shrink-0"
            >
              <Volume2 className="h-7 w-7" />
            </button>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
                القلب الذكي
              </h2>
              <p className="text-sm font-bold text-stone-500">
                {scenario.category === 'emotions' ? 'المشاعر الجميلة' : 'الآداب والأخلاق'} · موقف {index + 1} من {SMART_HEART_SCENARIOS.length}
              </p>
            </div>
          </div>

          <span className="font-display text-sm font-extrabold text-rose-700 tabular-nums">
            المواقف المكتملة: {completedHeartIds.length} / {SMART_HEART_SCENARIOS.length}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {SMART_HEART_SCENARIOS.map((sc, idx) => {
            const done = completedHeartIds.includes(sc.id);
            return (
              <button
                key={sc.id}
                type="button"
                aria-label={`موقف ${sc.title}`}
                onClick={() => setIndex(idx)}
                className={`min-h-[48px] min-w-[48px] flex items-center justify-center gap-1 rounded-2xl px-3 py-2 font-display text-sm font-black cursor-pointer tabular-nums ${
                  idx === index
                    ? 'bg-rose-500 text-white shadow-md'
                    : done
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {done && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                <span>{idx + 1}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Scenario Card */}
      <div className="clay-card p-6 sm:p-8 max-w-3xl mx-auto space-y-6 text-center">
        <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-3xl bg-rose-50 p-4 shadow-inner">
          <GameItemSVG icon={scenario.sceneIcon} className="w-full h-full" />
        </div>

        <div className="flex items-center justify-center gap-3">
          <h3 className="font-display text-2xl font-black text-stone-900">
            {scenario.title}
          </h3>
          <button
            type="button"
            onClick={() => void playAudio(scenario.promptAudioId, scenario.promptAudio, true)}
            aria-label="استمع للموقف"
            className="clay-btn flex h-12 w-12 items-center justify-center rounded-full bg-amber-400 text-stone-950 cursor-pointer shrink-0"
          >
            <Volume2 className="h-6 w-6" />
          </button>
        </div>

        <div
          className={`grid gap-4 ${
            scenario.options.length === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {scenario.options.map((opt) => (
            <motion.button
              key={opt.id}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => handleOptionSelect(opt)}
              aria-label={opt.label}
              className={`clay-tile flex min-h-[150px] flex-col items-center justify-center gap-3 p-5 cursor-pointer ${
                wrongId === opt.id ? 'bg-rose-50 border-rose-400' : 'hover:bg-rose-50/40'
              }`}
            >
              <GameItemSVG icon={opt.icon} className="w-20 h-20" />
              <span className="font-display text-base font-extrabold text-stone-900">
                {opt.label}
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      <ConfettiBurst
        visible={celebrationStars !== null}
        starsEarned={celebrationStars ?? 0}
        title="قلب ذكي ورحيم!"
        subtitle={`أحسنت يا أسامة في: ${scenario.title}`}
        onContinue={() => {
          setCelebrationStars(null);
          setIndex((i) => (i + 1) % SMART_HEART_SCENARIOS.length);
        }}
      />
    </section>
  );
};
