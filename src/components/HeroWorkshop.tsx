import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Lightbulb, Volume2 } from 'lucide-react';
import { generateGeniusPuzzle } from '../engine/games';
import { GeniusMode, GeniusOption } from '../engine/types';
import { GameItemSVG } from './ShasGraphics';
import { playAudio, playDadPraiseOrSpeak, playSound } from '../engine/audio';
import { ConfettiBurst } from './ConfettiBurst';

interface HeroWorkshopProps {
  level: number;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onSolved: (starsEarned: number, isCorrect: boolean) => void;
}

const MODE_LABELS: { id: GeniusMode; label: string }[] = [
  { id: 'counting', label: 'العدّ البصري' },
  { id: 'compare', label: 'المقارنات' },
  { id: 'logic', label: 'الأنماط والمنطق' },
];

export const HeroWorkshop: React.FC<HeroWorkshopProps> = ({
  level,
  voiceEnabled,
  sfxEnabled,
  onSolved,
}) => {
  const [mode, setMode] = useState<GeniusMode>('counting');
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [solvedInRound, setSolvedInRound] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [celebrationStars, setCelebrationStars] = useState<number | null>(null);

  const puzzle = generateGeniusPuzzle(mode, level, puzzleIndex);

  useEffect(() => {
    setSelectedId(null);
    setWrongId(null);
    setShowHint(false);
    void playAudio(puzzle.promptAudioId, puzzle.promptAudio, voiceEnabled);

    const timer = window.setTimeout(() => {
      setShowHint(true);
    }, 9000);
    return () => window.clearTimeout(timer);
  }, [puzzle.id, puzzle.promptAudioId, puzzle.promptAudio, voiceEnabled]);

  const handleOptionClick = (opt: GeniusOption) => {
    if (selectedId) return;

    if (opt.isCorrect) {
      setSelectedId(opt.id);
      setWrongId(null);
      playSound('chime', sfxEnabled);
      onSolved(3, true);

      const nextCount = solvedInRound + 1;
      if (nextCount >= 2) {
        window.setTimeout(() => {
          playSound('fanfare', sfxEnabled);
          void playDadPraiseOrSpeak('win_genius', 'عبقري يا أسامة! ذكاؤك رائع جداً!', voiceEnabled);
          setCelebrationStars(6);
          setSolvedInRound(0);
        }, 500);
      } else {
        void playAudio('', `أحسنت يا أسامة! ${opt.voiceLabel}!`, voiceEnabled);
        setSolvedInRound(nextCount);
        window.setTimeout(() => {
          setPuzzleIndex((i) => i + 1);
        }, 850);
      }
    } else {
      setWrongId(opt.id);
      playSound('error', sfxEnabled);
      void playAudio('', `${opt.voiceLabel}. فكّر قليلاً وجرّب خياراً آخر يا بطل!`, voiceEnabled);
      onSolved(0, false);
    }
  };

  return (
    <section className="space-y-5" aria-label="العبقري الصغير">
      {/* Header & Mode Switch */}
      <div className="clay-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void playAudio(puzzle.promptAudioId, puzzle.promptAudio, true)}
            aria-label="إعادة نطق السؤال"
            className="clay-btn flex h-14 w-14 items-center justify-center rounded-full bg-orange-500 text-white cursor-pointer shrink-0"
          >
            <Volume2 className="h-7 w-7" />
          </button>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
              العبقري الصغير
            </h2>
            <p className="text-sm font-bold text-stone-500">
              مستوى {level} · تدرّج تلقائي
            </p>
          </div>
        </div>

        <div className="clay-inset flex flex-wrap items-center gap-1.5 p-1.5">
          {MODE_LABELS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id);
                setPuzzleIndex(0);
                setSolvedInRound(0);
              }}
              className={`min-h-[48px] rounded-2xl px-4 py-2 text-sm font-extrabold transition-all whitespace-nowrap cursor-pointer ${
                mode === tab.id
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'text-stone-700 hover:bg-white/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Puzzle Stage */}
      <div className="clay-card p-6 sm:p-8 max-w-3xl mx-auto">
        <div className="flex items-center justify-between gap-3 mb-5">
          <h3 className="font-display text-xl sm:text-2xl font-black text-stone-900">
            {puzzle.promptTitle}
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void playAudio(puzzle.promptAudioId, puzzle.promptAudio, true)}
              aria-label="استمع للسؤال"
              className="clay-btn flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full bg-amber-400 text-stone-950 cursor-pointer shrink-0"
            >
              <Volume2 className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => setShowHint(true)}
              aria-label="تلميح"
              className="clay-tile flex min-h-[56px] items-center gap-1.5 px-4 py-2 text-sm font-extrabold text-amber-700 cursor-pointer shrink-0"
            >
              <Lightbulb className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Visual Counting Grid */}
        {puzzle.mode === 'counting' && puzzle.countItems && (
          <div className="clay-inset mb-7 flex flex-wrap items-center justify-center gap-3 p-6">
            {Array.from({ length: puzzle.countItems.count }, (_, idx) => (
              <motion.div
                key={idx}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: idx * 0.06 }}
                className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-white shadow-sm p-2"
              >
                <GameItemSVG icon={puzzle.countItems!.icon} className="w-full h-full" />
              </motion.div>
            ))}
          </div>
        )}

        {/* Pattern Sequence Visual */}
        {puzzle.mode === 'logic' && puzzle.sequenceIcons && (
          <div className="clay-inset mb-7 flex flex-wrap items-center justify-center gap-3 p-5">
            {puzzle.sequenceIcons.map((item, idx) => (
              <div
                key={idx}
                className={`flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl ${
                  item === 'mystery'
                    ? 'border-3 border-dashed border-amber-500 bg-amber-100/70'
                    : 'bg-white shadow-sm'
                }`}
              >
                {item === 'mystery' ? (
                  <span className="font-display text-3xl font-black text-amber-600">؟</span>
                ) : (
                  <GameItemSVG icon={item} className="w-14 h-14" />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Tactile Answer Options (Large >= 56px Visual Targets) */}
        <div
          className={`grid gap-4 ${
            puzzle.options.length === 4
              ? 'grid-cols-2 sm:grid-cols-4'
              : puzzle.options.length === 2
                ? 'grid-cols-2'
                : 'grid-cols-3'
          }`}
        >
          {puzzle.options.map((opt, idx) => {
            const isCorrectPicked = selectedId === opt.id;
            const isWrongPicked = wrongId === opt.id;
            const isHintTarget = showHint && idx === puzzle.hintIndex;

            return (
              <motion.button
                key={opt.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => handleOptionClick(opt)}
                aria-label={opt.label}
                className={`clay-tile flex min-h-[140px] flex-col items-center justify-center gap-3 p-4 cursor-pointer transition-all ${
                  isCorrectPicked
                    ? 'bg-emerald-50 border-emerald-500 ring-4 ring-emerald-200'
                    : isWrongPicked
                      ? 'bg-rose-50 border-rose-400'
                      : 'hover:bg-amber-50/40'
                } ${isHintTarget && !selectedId ? 'hint-pulse border-amber-400' : ''}`}
              >
                {opt.displayNumber && (
                  <span className="font-display text-5xl sm:text-6xl font-black text-orange-600 tabular-nums">
                    {opt.displayNumber}
                  </span>
                )}

                {opt.icon && (
                  <GameItemSVG icon={opt.icon} className="w-20 h-20" />
                )}

                {opt.compareVisual && !opt.compareVisual.count && (
                  <div className="flex items-center justify-center h-24">
                    <GameItemSVG
                      icon={opt.compareVisual.icon}
                      className={
                        opt.compareVisual.scale === 'big' || opt.compareVisual.scale === 'tall'
                          ? 'w-24 h-24'
                          : 'w-12 h-12'
                      }
                    />
                  </div>
                )}

                {opt.compareVisual && opt.compareVisual.count && (
                  <div className="flex flex-wrap items-center justify-center gap-1 max-w-[140px]">
                    {Array.from({ length: opt.compareVisual.count }, (_, cIdx) => (
                      <GameItemSVG key={cIdx} icon={opt.compareVisual!.icon} className="w-8 h-8" />
                    ))}
                  </div>
                )}

                <span className="font-display text-base font-extrabold text-stone-800">
                  {opt.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <ConfettiBurst
        visible={celebrationStars !== null}
        starsEarned={celebrationStars ?? 0}
        title="أحسنت يا عبقري!"
        subtitle="فزت بعملات ذهبية جديدة من ركن العبقري الصغير!"
        onContinue={() => {
          setCelebrationStars(null);
          setPuzzleIndex((i) => i + 1);
        }}
      />
    </section>
  );
};
