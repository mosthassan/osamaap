import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Lightbulb, Volume2 } from 'lucide-react';
import { generateLogicPuzzle } from '../engine/games';
import { LogicOption, WorkshopMode } from '../engine/types';
import { GameItemSVG } from './ShasGraphics';
import { playSound, speakArabic } from '../engine/audio';
import { ConfettiBurst } from './ConfettiBurst';

interface HeroWorkshopProps {
  level: number;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onSolved: (starsEarned: number, isCorrect: boolean) => void;
}

const MODE_LABELS: { id: WorkshopMode; label: string }[] = [
  { id: 'pattern', label: 'أكمل النمط' },
  { id: 'odd_one', label: 'اكتشف المختلف' },
  { id: 'cause_effect', label: 'السبب والنتيجة' },
];

export const HeroWorkshop: React.FC<HeroWorkshopProps> = ({
  level,
  voiceEnabled,
  sfxEnabled,
  onSolved,
}) => {
  const [mode, setMode] = useState<WorkshopMode>('pattern');
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [solvedInRound, setSolvedInRound] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [celebrationStars, setCelebrationStars] = useState<number | null>(null);

  const puzzle = generateLogicPuzzle(mode, level, puzzleIndex);

  useEffect(() => {
    setSelectedId(null);
    setWrongId(null);
    setShowHint(false);
    speakArabic(puzzle.promptAudio, voiceEnabled);

    const timer = window.setTimeout(() => {
      setShowHint(true);
    }, 8500);
    return () => window.clearTimeout(timer);
  }, [puzzle.id, puzzle.promptAudio, voiceEnabled]);

  const handleOptionClick = (opt: LogicOption) => {
    if (selectedId) return;

    if (opt.isCorrect) {
      setSelectedId(opt.id);
      setWrongId(null);
      playSound('chime', sfxEnabled);
      const earned = 3;
      onSolved(earned, true);

      const nextCount = solvedInRound + 1;
      if (nextCount >= 2) {
        window.setTimeout(() => {
          playSound('fanfare', sfxEnabled);
          speakArabic('عبقري يا بطل الورشة! إجابة ممتازة!', voiceEnabled);
          setCelebrationStars(6);
          setSolvedInRound(0);
        }, 480);
      } else {
        speakArabic('أحسنت! رائع جداً!', voiceEnabled);
        setSolvedInRound(nextCount);
        window.setTimeout(() => {
          setPuzzleIndex((i) => i + 1);
        }, 700);
      }
    } else {
      setWrongId(opt.id);
      playSound('error', sfxEnabled);
      speakArabic('فكر قليلاً وحاول اختياراً آخر يا بطل!', voiceEnabled);
      onSolved(0, false);
    }
  };

  return (
    <section className="space-y-5" aria-label="ورشة الأبطال">
      {/* Header & Mode Switch */}
      <div className="clay-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => speakArabic(puzzle.promptAudio, true)}
            aria-label="استمع للغز"
            className="clay-btn flex h-12 w-12 items-center justify-center bg-orange-500 text-white cursor-pointer shrink-0"
          >
            <Volume2 className="h-6 w-6" />
          </button>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
              ورشة الأبطال
            </h2>
            <p className="text-sm font-bold text-stone-500">
              تحدي الذكاء والمنطق · المستوى {level}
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
              className={`min-h-[44px] rounded-2xl px-3.5 py-2 text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap cursor-pointer ${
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
          <button
            type="button"
            onClick={() => setShowHint(true)}
            className="clay-tile flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold text-amber-700 cursor-pointer shrink-0"
          >
            <Lightbulb className="h-4 w-4" />
            <span>تلميح</span>
          </button>
        </div>

        {/* Pattern Sequence Visual */}
        {puzzle.mode === 'pattern' && puzzle.sequenceIcons && (
          <div className="clay-inset mb-7 flex flex-wrap items-center justify-center gap-3 p-4 sm:p-5">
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
                  <GameItemSVG icon={item} className="w-12 h-12 sm:w-14 sm:h-14" />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Cause & Effect Stimulus */}
        {puzzle.mode === 'cause_effect' && puzzle.stimulusIcon && (
          <div className="clay-inset mb-7 flex items-center justify-center gap-5 p-5">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white shadow-sm p-3">
              <GameItemSVG icon={puzzle.stimulusIcon} className="w-full h-full" />
            </div>
            <ArrowLeft className="h-8 w-8 text-orange-500 shrink-0" />
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-3 border-dashed border-orange-400 bg-orange-50">
              <span className="font-display text-4xl font-black text-orange-500">؟</span>
            </div>
          </div>
        )}

        {/* Tactile Answer Options */}
        <div
          className={`grid gap-4 ${
            puzzle.options.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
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
                className={`clay-tile flex min-h-[124px] flex-col items-center justify-center gap-2.5 p-4 cursor-pointer transition-all ${
                  isCorrectPicked
                    ? 'bg-emerald-50 border-emerald-500 ring-4 ring-emerald-200'
                    : isWrongPicked
                      ? 'bg-rose-50 border-rose-400'
                      : 'hover:bg-amber-50/40'
                } ${isHintTarget && !selectedId ? 'hint-pulse border-amber-400' : ''}`}
              >
                <GameItemSVG icon={opt.icon} className="w-16 h-16 sm:w-20 sm:h-20" />
                <span className="font-display text-sm sm:text-base font-extrabold text-stone-800">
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
        title="مهندس الورشة الذكي!"
        subtitle="أحسنت في حل ألغاز الذكاء والمنطق!"
        onContinue={() => {
          setCelebrationStars(null);
          setPuzzleIndex((i) => i + 1);
        }}
      />
    </section>
  );
};
