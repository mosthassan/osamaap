import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Lightbulb, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { createMemoryDeck, generateLightSequence } from '../engine/games';
import { MemoryCardItem } from '../engine/types';
import { GameItemSVG } from './ShasGraphics';
import { playSound, speakArabic } from '../engine/audio';
import { ConfettiBurst } from './ConfettiBurst';

interface MemoryArenaProps {
  level: number;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onCompleteRound: (starsEarned: number, success: boolean) => void;
}

type MemorySubMode = 'cards' | 'lights';

const LIGHT_PADS = [
  { id: 0, label: 'مصباح ذهبي', bg: 'bg-amber-400', activeBg: 'bg-amber-200 ring-4 ring-amber-300', border: 'border-amber-600' },
  { id: 1, label: 'كشاف أزرق', bg: 'bg-sky-500', activeBg: 'bg-sky-300 ring-4 ring-sky-200', border: 'border-sky-700' },
  { id: 2, label: 'ضوء أخضر', bg: 'bg-emerald-500', activeBg: 'bg-emerald-300 ring-4 ring-emerald-200', border: 'border-emerald-700' },
  { id: 3, label: 'تيربو أحمر', bg: 'bg-rose-500', activeBg: 'bg-rose-300 ring-4 ring-rose-200', border: 'border-rose-700' },
];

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

  // Light Sequence State
  const [sequence, setSequence] = useState<number[]>(() => generateLightSequence(level));
  const [playerStep, setPlayerStep] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [isShowingSeq, setIsShowingSeq] = useState(false);
  const [lightStatus, setLightStatus] = useState<'ready' | 'watching' | 'playing' | 'won'>('ready');

  const resetCardGame = () => {
    setDeck(createMemoryDeck(level));
    setFlippedIndices([]);
    setLocked(false);
    setHintPairId(null);
    setCelebrationStars(null);
  };

  useEffect(() => {
    if (subMode === 'cards') {
      speakArabic('ملعب الذاكرة! اقلب بطاقتين متشابهتين لتفوز بالنجوم!', voiceEnabled);
    } else {
      speakArabic('لعبة أضواء الشاص! راقب ترتيب الأضواء ثم اضغط مثلها!', voiceEnabled);
    }
  }, [subMode, voiceEnabled]);

  // Smart 8-second visual hint if child pauses in card game
  useEffect(() => {
    if (subMode !== 'cards' || celebrationStars !== null) return;
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);

    idleTimerRef.current = window.setTimeout(() => {
      const unmatched = deck.find((c) => !c.matched);
      if (unmatched) {
        setHintPairId(unmatched.pairId);
      }
    }, 8000);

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
            speakArabic('أحسنت يا بطل! ذاكرتك قوية مثل الصقر!', voiceEnabled);
            setCelebrationStars(reward);
            onCompleteRound(reward, true);
          }
        }, 380);
      } else {
        window.setTimeout(() => {
          playSound('error', sfxEnabled);
          setFlippedIndices([]);
          setLocked(false);
        }, 780);
      }
    }
  };

  // Light Sequence Playback
  const startLightSequence = (customSeq?: number[]) => {
    const seqToPlay = customSeq || generateLightSequence(level);
    setSequence(seqToPlay);
    setPlayerStep(0);
    setLightStatus('watching');
    setIsShowingSeq(true);

    seqToPlay.forEach((padId, i) => {
      window.setTimeout(() => {
        setActivePad(padId);
        playSound(`light_${padId}` as 'light_0', sfxEnabled);
        window.setTimeout(() => {
          setActivePad(null);
          if (i === seqToPlay.length - 1) {
            setIsShowingSeq(false);
            setLightStatus('playing');
          }
        }, 420);
      }, i * 680 + 250);
    });
  };

  const handlePadTap = (padId: number) => {
    if (isShowingSeq || lightStatus !== 'playing') return;

    setActivePad(padId);
    playSound(`light_${padId}` as 'light_0', sfxEnabled);
    window.setTimeout(() => setActivePad(null), 240);

    if (sequence[playerStep] === padId) {
      const nextStep = playerStep + 1;
      if (nextStep >= sequence.length) {
        const reward = 4 + level;
        setLightStatus('won');
        playSound('fanfare', sfxEnabled);
        speakArabic('رائع! أضواء الشاص تلمع بذكائك!', voiceEnabled);
        setCelebrationStars(reward);
        onCompleteRound(reward, true);
      } else {
        setPlayerStep(nextStep);
      }
    } else {
      playSound('error', sfxEnabled);
      speakArabic('قريباً يا بطل! لنشاهد الأضواء مرة أخرى!', voiceEnabled);
      onCompleteRound(0, false);
      window.setTimeout(() => startLightSequence(sequence), 700);
    }
  };

  const gridColsClass =
    deck.length <= 6
      ? 'grid-cols-3'
      : deck.length <= 8
        ? 'grid-cols-4'
        : 'grid-cols-4';

  return (
    <section className="space-y-5" aria-label="ملعب الذاكرة">
      {/* Header Strip */}
      <div className="clay-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              speakArabic(
                subMode === 'cards'
                  ? 'اقلب بطاقتين متشابهتين لتفوز بالنجوم!'
                  : 'اضغط ابدأ وراقب ترتيب أضواء الشاص!',
                true
              )
            }
            aria-label="استمع للتعليمات"
            className="clay-btn flex h-12 w-12 items-center justify-center bg-amber-400 text-stone-900 cursor-pointer shrink-0"
          >
            <Volume2 className="h-6 w-6" />
          </button>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
              ملعب الذاكرة
            </h2>
            <p className="text-sm font-bold text-stone-500">
              المستوى الذكي {level} · تدرّج تلقائي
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
            className={`min-h-[44px] rounded-2xl px-4 py-2 text-sm font-extrabold transition-all whitespace-nowrap cursor-pointer ${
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
              setSubMode('lights');
              setLightStatus('ready');
              setSequence(generateLightSequence(level));
            }}
            className={`min-h-[44px] rounded-2xl px-4 py-2 text-sm font-extrabold transition-all whitespace-nowrap cursor-pointer ${
              subMode === 'lights'
                ? 'bg-sky-600 text-white shadow-md'
                : 'text-stone-700 hover:bg-white/60'
            }`}
          >
            أضواء الشاص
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
                className="clay-tile flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold text-amber-700 cursor-pointer"
              >
                <Lightbulb className="h-4 w-4" />
                <span>تلميح</span>
              </button>
              <button
                type="button"
                onClick={resetCardGame}
                className="clay-tile flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 text-xs font-extrabold text-stone-700 cursor-pointer"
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
                  className={`clay-tile relative flex aspect-square min-h-[82px] flex-col items-center justify-center p-2 cursor-pointer transition-colors ${
                    card.matched
                      ? 'bg-emerald-50 border-emerald-400'
                      : isRevealed
                        ? 'bg-amber-50 border-amber-400'
                        : 'bg-gradient-to-br from-amber-400 to-orange-500 border-amber-600'
                  } ${isHinted ? 'hint-pulse' : ''}`}
                >
                  {isRevealed ? (
                    <motion.div
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="flex flex-col items-center gap-1"
                    >
                      <GameItemSVG icon={card.icon} className="w-12 h-12 sm:w-14 sm:h-14" />
                      <span className="text-[11px] font-extrabold text-stone-700 leading-none">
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

      {/* Mode 2: Light & Sound Sequence */}
      {subMode === 'lights' && (
        <div className="clay-card p-6 text-center max-w-xl mx-auto">
          <div className="mb-5 flex flex-col items-center gap-2">
            <p className="font-display text-lg font-extrabold text-stone-800">
              {lightStatus === 'ready' && 'اضغط "شغّل الأضواء" وركّز جيداً!'}
              {lightStatus === 'watching' && 'راقب تسلسل الأضواء والأصوات...'}
              {lightStatus === 'playing' && `دورك الآن! (${playerStep} / ${sequence.length})`}
              {lightStatus === 'won' && 'بطل الأضواء!'}
            </p>
            {lightStatus === 'ready' && (
              <button
                type="button"
                onClick={() => startLightSequence()}
                className="clay-btn bg-sky-600 px-8 py-3 font-display text-lg font-black text-white cursor-pointer"
              >
                شغّل الأضواء!
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
            {LIGHT_PADS.map((pad) => {
              const isLit = activePad === pad.id;
              return (
                <motion.button
                  key={pad.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  disabled={isShowingSeq || lightStatus === 'ready'}
                  onClick={() => handlePadTap(pad.id)}
                  aria-label={pad.label}
                  className={`clay-btn flex min-h-[115px] flex-col items-center justify-center gap-2 border-b-4 p-4 text-white cursor-pointer disabled:opacity-75 ${
                    isLit ? pad.activeBg : pad.bg
                  } ${pad.border}`}
                >
                  <div
                    className={`h-9 w-9 rounded-full border-2 border-white/80 transition-transform ${
                      isLit ? 'scale-125 bg-white' : 'bg-white/30'
                    }`}
                  />
                  <span className="font-display text-sm font-black drop-shadow-sm">
                    {pad.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      <ConfettiBurst
        visible={celebrationStars !== null}
        starsEarned={celebrationStars ?? 0}
        title="ذاكرة بطل خارق!"
        subtitle="لقد اجتزت تحدي ملعب الذاكرة بنجاح!"
        onContinue={() => {
          if (subMode === 'cards') {
            resetCardGame();
          } else {
            setCelebrationStars(null);
            setLightStatus('ready');
            setSequence(generateLightSequence(level));
          }
        }}
      />
    </section>
  );
};
