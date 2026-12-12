import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Play, Volume2 } from 'lucide-react';
import { EXPLORE_CARDS } from '../engine/games';
import { ExploreCard, ExploreOption } from '../engine/types';
import { GameItemSVG } from './ShasGraphics';
import { OsamaHeroAvatar } from './OsamaHeroAvatar';
import { playAudio, playDadPraiseOrSpeak, playSound } from '../engine/audio';
import { ConfettiBurst } from './ConfettiBurst';

interface WhyRoadProps {
  completedExploreIds: string[];
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onCompleteCard: (cardId: string, starsEarned: number) => void;
}

const ExploreSceneDiagram: React.FC<{
  type: ExploreCard['diagramType'];
  active: boolean;
  onTrigger: () => void;
}> = ({ type, active, onTrigger }) => {
  return (
    <button
      type="button"
      onClick={onTrigger}
      aria-label="اضغط لتشغيل المشهد التفاعلي وسماع المعلومة"
      className="clay-inset group relative w-full overflow-hidden rounded-3xl p-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
    >
      <div className="mx-auto max-w-md flex items-center justify-center">
        {(type === 'savanna' || type === 'desert') && (
          <svg viewBox="0 0 300 140" className="w-full h-36">
            <rect x="8" y="8" width="284" height="124" rx="18" fill={type === 'savanna' ? '#DCFCE7' : '#FEF3C7'} />
            <circle cx="245" cy="36" r="18" fill="#FACC15" />
            <path
              d={type === 'savanna' ? 'M8 98 H292 V132 H8 Z' : 'M8 96 Q90 72 160 95 Q230 116 292 88 V132 H8 Z'}
              fill={type === 'savanna' ? '#22C55E' : '#F59E0B'}
            />
            <motion.g
              animate={active ? { x: [0, 14, 0], y: [0, -6, 0] } : { x: 0 }}
              transition={{ duration: 1.2, repeat: active ? Infinity : 0 }}
            >
              <foreignObject x="95" y="34" width="90" height="90">
                <GameItemSVG icon={type === 'savanna' ? 'lion' : 'camel'} className="w-20 h-20" />
              </foreignObject>
            </motion.g>
          </svg>
        )}

        {(type === 'sun_system' || type === 'moon_night') && (
          <svg viewBox="0 0 300 140" className="w-full h-36">
            <rect x="8" y="8" width="284" height="124" rx="18" fill={type === 'sun_system' ? '#0284C7' : '#0F172A'} />
            <motion.g
              animate={active ? { rotate: 360 } : { rotate: 0 }}
              transition={{ duration: 4, repeat: active ? Infinity : 0, ease: 'linear' }}
              style={{ originX: '150px', originY: '70px' }}
            >
              <circle cx="150" cy="70" r="46" fill="none" stroke="rgba(255,255,255,0.28)" strokeDasharray="6 6" strokeWidth="2.5" />
              <circle cx="196" cy="70" r="11" fill="#38BDF8" />
            </motion.g>
            <foreignObject x="112" y="32" width="76" height="76">
              <GameItemSVG icon={type === 'sun_system' ? 'sun' : 'moon'} className="w-18 h-18" />
            </foreignObject>
          </svg>
        )}

        {(type === 'sense_eye' || type === 'sense_ear') && (
          <svg viewBox="0 0 300 140" className="w-full h-36">
            <rect x="8" y="8" width="284" height="124" rx="18" fill="#E0F2FE" />
            <motion.g
              animate={active ? { scale: [1, 1.12, 1] } : { scale: 1 }}
              transition={{ duration: 1, repeat: active ? Infinity : 0 }}
              style={{ originX: '150px', originY: '70px' }}
            >
              <foreignObject x="106" y="26" width="88" height="88">
                <GameItemSVG icon={type === 'sense_eye' ? 'eye' : 'ear'} className="w-22 h-22" />
              </foreignObject>
            </motion.g>
          </svg>
        )}

        {(type === 'rain_cycle' || type === 'summer_sun') && (
          <svg viewBox="0 0 300 140" className="w-full h-36">
            <rect x="8" y="8" width="284" height="124" rx="18" fill={type === 'rain_cycle' ? '#BAE6FD' : '#FEF9C3'} />
            <motion.g
              animate={active ? { y: [0, -8, 0] } : { y: 0 }}
              transition={{ duration: 1.3, repeat: active ? Infinity : 0 }}
            >
              <foreignObject x="106" y="24" width="88" height="88">
                <GameItemSVG icon={type === 'rain_cycle' ? 'cloudRain' : 'sun'} className="w-22 h-22" />
              </foreignObject>
            </motion.g>
          </svg>
        )}

        {(type === 'orchard_apple' || type === 'banana_tree' || type === 'clinic' || type === 'fire_station') && (
          <svg viewBox="0 0 300 140" className="w-full h-36">
            <rect x="8" y="8" width="284" height="124" rx="18" fill="#FFF7ED" />
            <motion.g
              animate={active ? { scale: [1, 1.1, 1], rotate: [0, 3, -3, 0] } : { scale: 1 }}
              transition={{ duration: 1.1, repeat: active ? Infinity : 0 }}
              style={{ originX: '150px', originY: '70px' }}
            >
              <foreignObject x="105" y="24" width="90" height="90">
                <GameItemSVG
                  icon={
                    type === 'orchard_apple'
                      ? 'apple'
                      : type === 'banana_tree'
                        ? 'banana'
                        : type === 'clinic'
                          ? 'doctor'
                          : 'firefighter'
                  }
                  className="w-22 h-22"
                />
              </foreignObject>
            </motion.g>
          </svg>
        )}
      </div>

      <div className="mt-2 inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2 text-xs font-extrabold text-sky-700 shadow-sm">
        <Play className="h-4 w-4 fill-sky-600" />
        <span>اضغط للمشاهدة والاستماع</span>
      </div>
    </button>
  );
};

export const WhyRoad: React.FC<WhyRoadProps> = ({
  completedExploreIds,
  voiceEnabled,
  sfxEnabled,
  onCompleteCard,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [diagramActive, setDiagramActive] = useState(false);
  const [wrongQuizId, setWrongQuizId] = useState<string | null>(null);
  const [celebrationStars, setCelebrationStars] = useState<number | null>(null);

  const card = EXPLORE_CARDS[selectedIndex];
  const isAlreadyLearned = completedExploreIds.includes(card.id);

  // Auto-narrate immediately upon entering or switching card
  useEffect(() => {
    setDiagramActive(true);
    void playAudio(
      card.explanationAudioId,
      `${card.title}. ${card.explanationAudio}`,
      voiceEnabled
    );
  }, [card.id, card.title, card.explanationAudio, card.explanationAudioId, voiceEnabled]);

  const handleTriggerLesson = () => {
    setDiagramActive(true);
    playSound('chime', sfxEnabled);
    void playAudio(card.explanationAudioId, `${card.title}. ${card.explanationAudio}`, true);
  };

  const handleQuizOption = (opt: ExploreOption) => {
    if (opt.isCorrect) {
      setWrongQuizId(null);
      playSound('fanfare', sfxEnabled);
      void playDadPraiseOrSpeak(
        'encourage_1',
        `ممتاز يا أسامة! إجابة صحيحة: ${opt.label}!`,
        voiceEnabled
      );
      const earned = isAlreadyLearned ? 2 : 5;
      setCelebrationStars(earned);
      onCompleteCard(card.id, earned);
    } else {
      setWrongQuizId(opt.id);
      playSound('error', sfxEnabled);
      void playAudio('', `هذه صورة ${opt.label}. حاول مرة أخرى يا بطل!`, voiceEnabled);
    }
  };

  return (
    <section className="space-y-5" aria-label="عالم الاستكشاف">
      {/* Voice-First Header & 12-Card Progress Strip */}
      <div className="clay-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleTriggerLesson}
              aria-label="إعادة سماع المعلومة"
              className="clay-btn flex h-14 w-14 items-center justify-center rounded-full bg-sky-500 text-white cursor-pointer shrink-0"
            >
              <Volume2 className="h-7 w-7" />
            </button>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
                عالم الاستكشاف
              </h2>
              <p className="text-sm font-bold text-stone-500">
                {card.topicLabel} · بطاقة {selectedIndex + 1} من {EXPLORE_CARDS.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <OsamaHeroAvatar mode="explorer" className="w-16 h-16 sm:w-20 sm:h-20 shrink-0" />
            <span className="font-display text-sm font-extrabold text-sky-700 tabular-nums">
              المكتشف: {completedExploreIds.length} / {EXPLORE_CARDS.length}
            </span>
          </div>
        </div>

        {/* 12 Visual Card Selector Buttons */}
        <div className="flex flex-wrap gap-2">
          {EXPLORE_CARDS.map((c, idx) => {
            const done = completedExploreIds.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                aria-label={`بطاقة ${c.title}`}
                onClick={() => {
                  setSelectedIndex(idx);
                  setWrongQuizId(null);
                }}
                className={`min-h-[48px] min-w-[48px] flex items-center justify-center gap-1 rounded-2xl px-3 py-2 font-display text-sm font-black cursor-pointer transition-all tabular-nums ${
                  idx === selectedIndex
                    ? 'bg-sky-600 text-white shadow-md'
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

      {/* Main Encyclopedia Stage + Picture Choice Quiz */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="clay-card p-6 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-2xl font-black text-stone-900">
              {card.title}
            </h3>
            <button
              type="button"
              onClick={handleTriggerLesson}
              aria-label="اسمع القصة"
              className="clay-btn flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full bg-amber-400 text-stone-950 cursor-pointer shrink-0"
            >
              <Volume2 className="h-7 w-7" />
            </button>
          </div>

          <ExploreSceneDiagram
            type={card.diagramType}
            active={diagramActive}
            onTrigger={handleTriggerLesson}
          />
        </div>

        {/* Picture-First Comprehension Game */}
        <div className="clay-card p-6 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-display text-xl font-black text-stone-900">
              {card.quizQuestion}
            </h4>
            <button
              type="button"
              onClick={() => void playAudio(card.quizAudioId, card.quizAudio, true)}
              aria-label="اسمع السؤال"
              className="clay-btn flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full bg-sky-500 text-white cursor-pointer shrink-0"
            >
              <Volume2 className="h-7 w-7" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {card.quizOptions.map((opt) => (
              <motion.button
                key={opt.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => handleQuizOption(opt)}
                aria-label={opt.label}
                className={`clay-tile flex min-h-[140px] flex-col items-center justify-center gap-3 p-4 cursor-pointer ${
                  wrongQuizId === opt.id ? 'bg-rose-50 border-rose-400' : 'hover:bg-sky-50/50'
                }`}
              >
                <GameItemSVG icon={opt.icon} className="w-20 h-20" />
                <span className="font-display text-sm font-extrabold text-stone-800">
                  {opt.label}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      <ConfettiBurst
        visible={celebrationStars !== null}
        starsEarned={celebrationStars ?? 0}
        title="أحسنت يا مستكشف!"
        subtitle={`تعلّمت اليوم: ${card.title}`}
        onContinue={() => {
          setCelebrationStars(null);
          setSelectedIndex((idx) => (idx + 1) % EXPLORE_CARDS.length);
        }}
      />
    </section>
  );
};
