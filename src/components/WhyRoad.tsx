import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Play, Sparkles, Volume2 } from 'lucide-react';
import { WHY_CARDS } from '../engine/games';
import { WhyCard, WhyQuizOption } from '../engine/types';
import { GameItemSVG } from './ShasGraphics';
import { playSound, speakArabic } from '../engine/audio';
import { ConfettiBurst } from './ConfettiBurst';

interface WhyRoadProps {
  completedWhyIds: string[];
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onCompleteCard: (cardId: string, starsEarned: number) => void;
}

const InteractiveDiagram: React.FC<{
  type: WhyCard['diagramType'];
  active: boolean;
  onTrigger: () => void;
}> = ({ type, active, onTrigger }) => {
  return (
    <button
      type="button"
      onClick={onTrigger}
      aria-label="اضغط لتشغيل الرسم التفاعلي"
      className="clay-inset group relative w-full overflow-hidden rounded-3xl p-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600"
    >
      <div className="mx-auto max-w-md">
        {type === 'engine' && (
          <svg viewBox="0 0 320 150" className="w-full h-36">
            <rect x="20" y="20" width="280" height="110" rx="20" fill="#1E293B" />
            {/* Cylinders & Pistons */}
            {[95, 160, 225].map((cx, i) => (
              <g key={cx}>
                <rect x={cx - 18} y="34" width="36" height="72" rx="6" fill="#334155" />
                <motion.rect
                  x={cx - 14}
                  y="55"
                  width="28"
                  height="26"
                  rx="4"
                  fill="#F59E0B"
                  animate={active ? { y: [40, 74, 40] } : { y: 55 }}
                  transition={{ duration: 0.55, delay: i * 0.16, repeat: active ? Infinity : 0 }}
                />
                {active && (
                  <motion.circle
                    cx={cx}
                    cy="42"
                    r="8"
                    fill="#FDE047"
                    animate={{ opacity: [0, 1, 0], scale: [0.6, 1.3, 0.6] }}
                    transition={{ duration: 0.55, delay: i * 0.16, repeat: Infinity }}
                  />
                )}
              </g>
            ))}
            {/* Spinning Wheel */}
            <motion.g
              style={{ originX: '48px', originY: '115px' }}
              animate={active ? { rotate: 360 } : { rotate: 0 }}
              transition={{ duration: 1.2, repeat: active ? Infinity : 0, ease: 'linear' }}
            >
              <circle cx="48" cy="115" r="22" fill="#0F172A" stroke="#E2E8F0" strokeWidth="4" />
              <line x1="48" y1="98" x2="48" y2="132" stroke="#F59E0B" strokeWidth="4" />
              <line x1="31" y1="115" x2="65" y2="115" stroke="#F59E0B" strokeWidth="4" />
            </motion.g>
          </svg>
        )}

        {type === 'bounce' && (
          <svg viewBox="0 0 320 150" className="w-full h-36">
            <rect x="20" y="122" width="280" height="12" rx="6" fill="#16A34A" />
            <motion.g
              animate={
                active
                  ? { y: [0, 78, 0], scaleX: [1, 1.22, 1], scaleY: [1, 0.78, 1] }
                  : { y: 10 }
              }
              transition={{ duration: 0.9, repeat: active ? Infinity : 0, ease: 'easeInOut' }}
            >
              <circle cx="160" cy="40" r="26" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
              <polygon points="160,28 171,36 167,49 153,49 149,36" fill="#1E293B" />
            </motion.g>
          </svg>
        )}

        {type === 'sky' && (
          <svg viewBox="0 0 320 150" className="w-full h-36">
            <rect x="10" y="10" width="300" height="130" rx="20" fill="#0EA5E9" />
            <circle cx="62" cy="48" r="24" fill="#FDE047" />
            {[0, 1, 2, 3].map((i) => (
              <motion.circle
                key={i}
                cx={125 + i * 42}
                cy={50 + (i % 2) * 35}
                r="10"
                fill="#BAE6FD"
                animate={active ? { scale: [1, 1.6, 1], opacity: [0.5, 1, 0.5] } : { scale: 1 }}
                transition={{ duration: 1.1, delay: i * 0.2, repeat: active ? Infinity : 0 }}
              />
            ))}
            <path d="M90 50 L280 95" stroke="#FEF08A" strokeWidth="4" strokeDasharray="8 6" />
          </svg>
        )}

        {type === 'wing' && (
          <svg viewBox="0 0 320 150" className="w-full h-36">
            <rect x="10" y="10" width="300" height="130" rx="20" fill="#E0F2FE" />
            <motion.g
              animate={active ? { y: [0, -14, 0] } : { y: 0 }}
              transition={{ duration: 1.6, repeat: active ? Infinity : 0, ease: 'easeInOut' }}
            >
              <path d="M90 82 Q155 48 235 78 Q160 92 90 82 Z" fill="#0284C7" stroke="#0F172A" strokeWidth="3" />
              <path d="M120 108 L145 92 M165 112 L185 92 M210 108 L225 90" stroke="#10B981" strokeWidth="4" strokeLinecap="round" />
            </motion.g>
          </svg>
        )}

        {type === 'ship' && (
          <svg viewBox="0 0 320 150" className="w-full h-36">
            <rect x="10" y="10" width="300" height="130" rx="20" fill="#BAE6FD" />
            <motion.g
              animate={active ? { y: [-4, 5, -4], rotate: [-2, 2, -2] } : { y: 0 }}
              transition={{ duration: 2, repeat: active ? Infinity : 0, ease: 'easeInOut' }}
            >
              <path d="M95 78 H225 L208 106 H112 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
              <rect x="130" y="52" width="60" height="26" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
            </motion.g>
            <path d="M10 104 Q55 94 100 104 Q145 114 190 104 Q235 94 280 104 L310 104 V140 H10 Z" fill="#0284C7" opacity="0.85" />
          </svg>
        )}
      </div>

      <div className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-sky-700 shadow-sm">
        <Play className="h-3.5 w-3.5 fill-sky-600" />
        <span>{active ? 'شاهد كيف يعمل!' : 'اضغط لتشغيل التجربة'}</span>
      </div>
    </button>
  );
};

export const WhyRoad: React.FC<WhyRoadProps> = ({
  completedWhyIds,
  voiceEnabled,
  sfxEnabled,
  onCompleteCard,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [diagramActive, setDiagramActive] = useState(false);
  const [wrongQuizId, setWrongQuizId] = useState<string | null>(null);
  const [celebrationStars, setCelebrationStars] = useState<number | null>(null);

  const card = WHY_CARDS[selectedIndex];
  const isAlreadyLearned = completedWhyIds.includes(card.id);

  const handleTriggerLesson = () => {
    setDiagramActive(true);
    playSound('engine', sfxEnabled);
    speakArabic(card.explanationAudio, voiceEnabled);
  };

  const handleQuizOption = (opt: WhyQuizOption) => {
    if (opt.isCorrect) {
      setWrongQuizId(null);
      playSound('fanfare', sfxEnabled);
      speakArabic('ممتاز! عرفت السر العلمي يا مستكشف!', voiceEnabled);
      const earned = isAlreadyLearned ? 2 : 5;
      setCelebrationStars(earned);
      onCompleteCard(card.id, earned);
    } else {
      setWrongQuizId(opt.id);
      playSound('error', sfxEnabled);
      speakArabic('استمع للشرح مرة أخرى واختر الإجابة الصحيحة!', voiceEnabled);
    }
  };

  return (
    <section className="space-y-5" aria-label="طريق لماذا">
      {/* Header & Card Selector */}
      <div className="clay-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => speakArabic(card.explanationAudio, true)}
            aria-label="استمع للشرح"
            className="clay-btn flex h-12 w-12 items-center justify-center bg-sky-500 text-white cursor-pointer shrink-0"
          >
            <Volume2 className="h-6 w-6" />
          </button>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
              طريق &quot;لماذا؟&quot;
            </h2>
            <p className="text-sm font-bold text-stone-500">
              اكتشف أسرار السيارات والملعب والطبيعة
            </p>
          </div>
        </div>

        {/* Question Selector Buttons */}
        <div className="flex flex-wrap gap-2">
          {WHY_CARDS.map((c, idx) => {
            const done = completedWhyIds.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedIndex(idx);
                  setDiagramActive(false);
                  setWrongQuizId(null);
                }}
                className={`min-h-[44px] flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-extrabold cursor-pointer transition-all ${
                  idx === selectedIndex
                    ? 'bg-sky-600 text-white shadow-md'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {done && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                <span>سؤال {idx + 1}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Curiosity Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="clay-card p-6 lg:col-span-7 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl font-black text-stone-900">
                {card.title}
              </h3>
              <p className="mt-1 text-base font-bold text-stone-600">
                {card.shortQuestion}
              </p>
            </div>
            <button
              type="button"
              onClick={handleTriggerLesson}
              className="clay-btn flex min-h-[44px] items-center gap-1.5 bg-amber-400 px-4 py-2 text-sm font-black text-stone-950 cursor-pointer shrink-0"
            >
              <Sparkles className="h-4 w-4" />
              <span>اشرح لي!</span>
            </button>
          </div>

          <InteractiveDiagram
            type={card.diagramType}
            active={diagramActive}
            onTrigger={handleTriggerLesson}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {card.explanationSteps.map((step, idx) => (
              <div key={idx} className="clay-surface-warm p-3.5">
                <span className="font-display text-xs font-black text-sky-700">
                  خطوة {idx + 1}
                </span>
                <p className="mt-1 text-sm font-bold text-stone-800 leading-snug">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Visual Comprehension Quiz */}
        <div className="clay-card p-6 lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-display text-lg font-black text-stone-900">
              اختبر فهمك يا بطل!
            </h4>
            <button
              type="button"
              onClick={() => speakArabic(card.quizQuestion, true)}
              aria-label="استمع لسؤال الفهم"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-sky-100 text-sky-700 cursor-pointer"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>

          <p className="text-base font-extrabold text-stone-700">
            {card.quizQuestion}
          </p>

          <div className="grid grid-cols-1 gap-3">
            {card.quizOptions.map((opt) => (
              <motion.button
                key={opt.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleQuizOption(opt)}
                className={`clay-tile flex min-h-[72px] items-center gap-4 px-4 py-3 text-right cursor-pointer ${
                  wrongQuizId === opt.id ? 'bg-rose-50 border-rose-400' : 'hover:bg-sky-50/50'
                }`}
              >
                <GameItemSVG icon={opt.icon} className="w-12 h-12 shrink-0" />
                <span className="font-display text-base font-extrabold text-stone-900">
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
        title="عالم صغير ذكي!"
        subtitle={`اكتشفت: ${card.title}`}
        onContinue={() => {
          setCelebrationStars(null);
          setSelectedIndex((idx) => (idx + 1) % WHY_CARDS.length);
          setDiagramActive(false);
        }}
      />
    </section>
  );
};
