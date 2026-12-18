import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Eye, Lightbulb, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { createDisappearedRound, createMemoryDeck } from '../engine/games';
import { DisappearedRound, MemoryCardItem } from '../engine/types';
import { GameItemSVG } from './ShasGraphics';
import { OsamaHeroAvatar } from './OsamaHeroAvatar';
import { playAudio, playDadPraiseOrSpeak, playSound } from '../engine/audio';
import { ConfettiBurst } from './ConfettiBurst';

interface MemoryArenaProps {
  level: number;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onCompleteRound: (starsEarned: number, success: boolean) => void;
}

type MemorySubMode = 'cards' | 'disappeared';

export const MemoryArena: React.FC<MemoryArenaProps> = ({
  level,
  voiceEnabled,
  sfxEnabled,
  onCompleteRound,
}) => {
  const [subMode, setSubMode] = useState<MemorySubMode>('cards');

  // Card Match State
  const [deck, setDeck] = useState<MemoryCardItem[]>(() => createMemoryDeck(level));
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [hintPairId, setHintPairId] = useState<string | null>(null);
  const [celebrationStars, setCelebrationStars] = useState<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);

  // What Disappeared State
  const [dRound, setDRound] = useState<DisappearedRound>(() => createDisappearedRound(level));
  const [dPhase, setDPhase] = useState<'memorize' | 'guess'>('memorize');
  const [dWrongId, setDWrongId] = useState<string | null>(null);

  const resetCardGame = () => {
    setDeck(createMemoryDeck(level));
    setFlippedIndices([]);
    setLocked(false);
    setHintPairId(null);
    setCelebrationStars(null);
  };

  const startNewDisappeared = () => {
    const next = createDisappearedRound(level);
    setDRound(next);
    setDPhase('memorize');
    setDWrongId(null);
    setCelebrationStars(null);
    void playAudio(
      'memory_disappeared_memorize',
      'ركّز جيداً في الصور يا أسامة! بعد قليل سيختفي واحد منها!',
      voiceEnabled
    );
  };

  useEffect(() => {
    if (subMode === 'cards') {
      void playAudio(
        'memory_cards_intro',
        'ملعب الذاكرة! اقلب بطاقتين متشابهتين يا أسامة!',
        voiceEnabled
      );
    } else {
      void playAudio(
        'memory_disappeared_intro',
        'لعبة ماذا اختفى؟ ركّز في الصور ثم اضغط زر ابدأ الاختبار!',
        voiceEnabled
      );
    }
  }, [subMode, voiceEnabled]);

  useEffect(() => {
    if (subMode !== 'cards' || celebrationStars !== null) return;
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);

    idleTimerRef.current = window.setTimeout(() => {
      const unmatched = deck.find((c) => !c.matched);
      if (unmatched) setHintPairId(unmatched.pairId);
    }, 8500);

    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [deck, flippedIndices, subMode, celebrationStars]);

  const handleCardFlip = (index: number) => {
    if (locked || celebrationStars !== null) return;
    const card = deck[index];
    if (card.matched || flippedIndices.includes(index)) return;

    setHintPairId(null);
    playSound('kick', sfxEnabled);
    void playAudio('', card.label, voiceEnabled);

    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      setLocked(true);
      const [firstIdx, secondIdx] = nextFlipped;
      const firstCard = deck[firstIdx];
      const secondCard = deck[secondIdx];

      if (firstCard.pairId === secondCard.pairId) {
        window.setTimeout(() => {
          playSound('chime', sfxEnabled);
          const updated = deck.map((c, idx) =>
            idx === firstIdx || idx === secondIdx ? { ...c, matched: true } : c
          );
          setDeck(updated);
          setFlippedIndices([]);
          setLocked(false);

          if (updated.every((c) => c.matched)) {
            const reward = 4 + level;
            playSound('fanfare', sfxEnabled);
            void playDadPraiseOrSpeak(
              'win_memory',
              'أحسنت يا أسامة! ذاكرتك قوية مثل الصقر!',
              voiceEnabled
            );
            setCelebrationStars(reward);
            onCompleteRound(reward, true);
          }
        }, 420);
      } else {
        window.setTimeout(() => {
          playSound('error', sfxEnabled);
          setFlippedIndices([]);
          setLocked(false);
        }, 820);
      }
    }
  };

  const handleHideOne = () => {
    playSound('whistle', sfxEnabled);
    setDPhase('guess');
    void playAudio(
      'memory_disappeared_guess',
      'توقّف! ماذا اختفى من الصور يا أسامة؟',
      voiceEnabled
    );
  };

  const handleDisappearedGuess = (choice: DisappearedRound['choices'][number]) => {
    if (choice.isCorrect) {
      playSound('fanfare', sfxEnabled);
      void playDadPraiseOrSpeak(
        'win_memory',
        `رائع يا أسامة! لقد اختفى ${choice.label}!`,
        voiceEnabled
      );
      const reward = 4 + level;
      setCelebrationStars(reward);
      onCompleteRound(reward, true);
    } else {
      setDWrongId(choice.id);
      playSound('error', sfxEnabled);
      void playAudio('', `لا، هذه ${choice.label}. حاول تذكّر الصورة التي اختفت!`, voiceEnabled);
      onCompleteRound(0, false);
    }
  };

  const gridColsClass = deck.length <= 6 ? 'grid-cols-3' : 'grid-cols-4';

  return (
    <section className="space-y-5" aria-label="ملعب الذاكرة والتركيز">
      {/* Header Strip */}
      <div className="clay-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <OsamaHeroAvatar mode="footballer" className="w-16 h-16 sm:w-20 sm:h-20 shrink-0" />
          <button
            type="button"
            onClick={() => {
              if (subMode === 'cards') {
                void playAudio('memory_cards_intro', 'اقلب بطاقتين متشابهتين لتفوز بالعملات الذهبية!', true);
              } else if (dPhase === 'memorize') {
                void playAudio(
                  'memory_disappeared_memorize',
                  'احفظ الصور جيداً ثم اضغط إخفاء صورة!',
                  true
                );
              } else {
                void playAudio(
                  'memory_disappeared_guess',
                  'ماذا اختفى من الصور؟ اضغط على الصورة الصحيحة!',
                  true
                );
              }
            }}
            aria-label="إعادة نطق التعليمات"
            className="clay-btn flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white cursor-pointer shrink-0"
          >
            <Volume2 className="h-7 w-7" />
          </button>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
              ملعب الذاكرة والتركيز
            </h2>
            <p className="text-sm font-bold text-stone-500">
              المستوى {level} · حيوانات وفواكه وفضاء
            </p>
          </div>
        </div>

        {/* Mode Segmented Buttons */}
        <div className="clay-inset flex items-center gap-1.5 p-1.5">
          <button
            type="button"
            onClick={() => {
              setSubMode('cards');
              resetCardGame();
            }}
            className={`min-h-[48px] rounded-2xl px-4 py-2 text-sm font-extrabold transition-all whitespace-nowrap cursor-pointer ${
              subMode === 'cards'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-stone-700 hover:bg-white/60'
            }`}
          >
            تطابق البطاقات
          </button>
          <button
            type="button"
            onClick={() => {
              setSubMode('disappeared');
              startNewDisappeared();
            }}
            className={`min-h-[48px] rounded-2xl px-4 py-2 text-sm font-extrabold transition-all whitespace-nowrap cursor-pointer ${
              subMode === 'disappeared'
                ? 'bg-sky-600 text-white shadow-md'
                : 'text-stone-700 hover:bg-white/60'
            }`}
          >
            ماذا اختفى؟
          </button>
        </div>
      </div>

      {/* Mode 1: Matching Cards */}
      {subMode === 'cards' && (
        <div className="clay-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm font-bold text-stone-600 tabular-nums">
              المتطابق: {deck.filter((c) => c.matched).length / 2} / {deck.length / 2}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const unmatched = deck.find((c) => !c.matched);
                  if (unmatched) setHintPairId(unmatched.pairId);
                }}
                aria-label="تلميح"
                className="clay-tile flex min-h-[48px] items-center gap-1.5 px-4 py-2 text-xs font-extrabold text-amber-700 cursor-pointer"
              >
                <Lightbulb className="h-4 w-4" />
                <span>تلميح</span>
              </button>
              <button
                type="button"
                onClick={resetCardGame}
                className="clay-tile flex min-h-[48px] items-center gap-1.5 px-4 py-2 text-xs font-extrabold text-stone-700 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>جولة جديدة</span>
              </button>
            </div>
          </div>

          <div className={`grid ${gridColsClass} gap-3 sm:gap-4 max-w-2xl mx-auto`}>
            {deck.map((card, idx) => {
              const isRevealed = card.matched || flippedIndices.includes(idx);
              const isHinted = !isRevealed && hintPairId === card.pairId;

              return (
                <motion.button
                  key={card.uid}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleCardFlip(idx)}
                  aria-label={isRevealed ? card.label : `بطاقة رقم ${idx + 1}`}
                  className={`clay-tile relative flex aspect-square min-h-[88px] flex-col items-center justify-center p-2 cursor-pointer transition-colors ${
                    card.matched
                      ? 'bg-emerald-50 border-emerald-400'
                      : isRevealed
                        ? 'bg-amber-50 border-amber-400'
                        : 'bg-gradient-to-br from-emerald-500 to-teal-600 border-emerald-700'
                  } ${isHinted ? 'hint-pulse' : ''}`}
                >
                  {isRevealed ? (
                    <motion.div
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="flex flex-col items-center gap-1"
                    >
                      <GameItemSVG icon={card.icon} className="w-14 h-14 sm:w-16 sm:h-16" />
                      <span className="text-xs font-extrabold text-stone-800 leading-none">
                        {card.label}
                      </span>
                    </motion.div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-white/95">
                      <Sparkles className="h-7 w-7" />
                      <span className="mt-1 font-display text-lg font-black tabular-nums">
                        {idx + 1}
                      </span>
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode 2: What Disappeared? */}
      {subMode === 'disappeared' && (
        <div className="clay-card p-6 text-center max-w-2xl mx-auto space-y-6">
          {dPhase === 'memorize' ? (
            <>
              <div className="flex items-center justify-center gap-2 text-sky-700">
                <Eye className="h-6 w-6" />
                <h3 className="font-display text-xl font-black">
                  احفظ هذه الصور جيداً!
                </h3>
              </div>

              <div className="clay-inset flex flex-wrap items-center justify-center gap-4 p-6">
                {dRound.shownItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void playAudio('', item.label, true)}
                    aria-label={item.label}
                    className="clay-tile flex h-24 w-24 flex-col items-center justify-center gap-1 p-3 cursor-pointer"
                  >
                    <GameItemSVG icon={item.icon} className="w-14 h-14" />
                    <span className="text-xs font-extrabold text-stone-700">{item.label}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleHideOne}
                className="clay-btn min-h-[56px] bg-sky-600 px-8 py-3.5 font-display text-lg font-black text-white cursor-pointer"
              >
                جاهز! أخفِ صورة واحدة
              </button>
            </>
          ) : (
            <>
              <h3 className="font-display text-2xl font-black text-stone-900">
                ماذا اختفى يا أسامة؟
              </h3>

              {/* Remaining items + Mystery box */}
              <div className="clay-inset flex flex-wrap items-center justify-center gap-3 p-5">
                {dRound.shownItems.map((item) =>
                  item.id === dRound.missingItem.id ? (
                    <div
                      key={item.id}
                      className="flex h-20 w-20 items-center justify-center rounded-2xl border-3 border-dashed border-amber-500 bg-amber-100"
                    >
                      <span className="font-display text-4xl font-black text-amber-600">؟</span>
                    </div>
                  ) : (
                    <div
                      key={item.id}
                      className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-2 shadow-sm"
                    >
                      <GameItemSVG icon={item.icon} className="w-14 h-14" />
                    </div>
                  )
                )}
              </div>

              {/* 3 Visual Choices */}
              <div className="grid grid-cols-3 gap-4">
                {dRound.choices.map((choice) => (
                  <motion.button
                    key={choice.id}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleDisappearedGuess(choice)}
                    aria-label={choice.label}
                    className={`clay-tile flex min-h-[130px] flex-col items-center justify-center gap-2 p-4 cursor-pointer ${
                      dWrongId === choice.id ? 'bg-rose-50 border-rose-400' : 'hover:bg-sky-50'
                    }`}
                  >
                    <GameItemSVG icon={choice.icon} className="w-18 h-18" />
                    <span className="font-display text-sm font-extrabold text-stone-800">
                      {choice.label}
                    </span>
                  </motion.button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <ConfettiBurst
        visible={celebrationStars !== null}
        starsEarned={celebrationStars ?? 0}
        title="تركيز بطل خارق!"
        subtitle="فزت بعملات ذهبية جديدة من ملعب الذاكرة والتركيز!"
        onContinue={() => {
          if (subMode === 'cards') {
            resetCardGame();
          } else {
            startNewDisappeared();
          }
        }}
      />
    </section>
  );
};
