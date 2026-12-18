import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Eraser,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  ALPHABET_WAGONS,
  buildLetterHuntRound,
  getLetterById,
  getWagonLetters,
} from '../engine/alphabet';
import {
  AlphabetHuntTile,
  AlphabetLetterDef,
  AlphabetQuizOption,
} from '../engine/types';
import { GameItemSVG } from './ShasGraphics';
import { TrainLocomotiveSVG, TrainWagonButton } from './TrainGraphics';
import { ConfettiBurst } from './ConfettiBurst';
import { playAudio, playDadPraiseOrSpeak, playSound } from '../engine/audio';

interface AlphabetTrainProps {
  masteredLetterIds: string[];
  level: number;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onMasterLetter: (letterId: string, coinsEarned: number) => void;
}

type StageId = 'story' | 'trace' | 'quiz' | 'hunt';

const STAGES: { id: StageId; label: string; shortNum: string }[] = [
  { id: 'story', label: '١. القصة والحركات', shortNum: '١' },
  { id: 'trace', label: '٢. التخطيط بالإصبع', shortNum: '٢' },
  { id: 'quiz', label: '٣. الصوت والصورة', shortNum: '٣' },
  { id: 'hunt', label: '٤. صيد الكنز', shortNum: '٤' },
];

const TRACE_COLORS = [
  { id: 'sky', hex: '#0284C7', label: 'أزرق' },
  { id: 'emerald', hex: '#059669', label: 'أخضر' },
  { id: 'rose', hex: '#E11D48', label: 'أحمر' },
  { id: 'amber', hex: '#D97706', label: 'ذهبي' },
];

const REQUIRED_TRACE_DISTANCE = 90;

export const AlphabetTrain: React.FC<AlphabetTrainProps> = ({
  masteredLetterIds,
  level,
  voiceEnabled,
  sfxEnabled,
  onMasterLetter,
}) => {
  const [selectedWagonId, setSelectedWagonId] = useState<string>(ALPHABET_WAGONS[0].id);
  const [selectedLetterId, setSelectedLetterId] = useState<string>(
    ALPHABET_WAGONS[0].letterIds[0]
  );
  const [stage, setStage] = useState<StageId>('story');
  const [locoPuffing, setLocoPuffing] = useState(false);

  // Stage 1: Harakat active highlight
  const [activeHaraka, setActiveHaraka] = useState<'fatha' | 'damma' | 'kasra' | null>(null);

  // Stage 2: Canvas tracing state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const traceDistanceRef = useRef(0);
  const [traceColor, setTraceColor] = useState<string>(TRACE_COLORS[0].hex);
  const [traceProgress, setTraceProgress] = useState(0);

  // Stage 3: Quiz state
  const [wrongQuizId, setWrongQuizId] = useState<string | null>(null);
  const [quizSolved, setQuizSolved] = useState(false);

  // Stage 4: Hunt state
  const [huntTiles, setHuntTiles] = useState<AlphabetHuntTile[]>(() =>
    buildLetterHuntRound(getLetterById(ALPHABET_WAGONS[0].letterIds[0]))
  );
  const [foundTileUids, setFoundTileUids] = useState<string[]>([]);
  const [wrongTileUid, setWrongTileUid] = useState<string | null>(null);
  const [celebrationCoins, setCelebrationCoins] = useState<number | null>(null);

  const wagon =
    ALPHABET_WAGONS.find((w) => w.id === selectedWagonId) ?? ALPHABET_WAGONS[0];
  const wagonLetters = getWagonLetters(wagon.id);
  const letter: AlphabetLetterDef = getLetterById(selectedLetterId);
  const isLetterMastered = masteredLetterIds.includes(letter.id);

  const resetForLetter = useCallback(
    (nextLetter: AlphabetLetterDef, nextStage: StageId = 'story') => {
      setStage(nextStage);
      setActiveHaraka(null);
      setWrongQuizId(null);
      setQuizSolved(false);
      setHuntTiles(buildLetterHuntRound(nextLetter));
      setFoundTileUids([]);
      setWrongTileUid(null);
      traceDistanceRef.current = 0;
      setTraceProgress(0);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
    },
    []
  );

  // Initial welcome audio on entering the Alphabet Train
  useEffect(() => {
    void playAudio(
      'letters_intro',
      'أهلاً يا أسامة البطل في قطار الحروف السريع! اختر عربة وحرفاً لنلعب ونجمّع العملات الذهبية!',
      voiceEnabled
    );
  }, [voiceEnabled]);

  const triggerPuff = () => {
    setLocoPuffing(true);
    window.setTimeout(() => setLocoPuffing(false), 1200);
  };

  const handleSelectWagon = (wagonId: string) => {
    setSelectedWagonId(wagonId);
    const nextLetters = getWagonLetters(wagonId);
    const firstUnmastered =
      nextLetters.find((l) => !masteredLetterIds.includes(l.id)) ?? nextLetters[0];
    setSelectedLetterId(firstUnmastered.id);
    resetForLetter(firstUnmastered, 'story');

    playSound('train_whistle', sfxEnabled);
    triggerPuff();
    const targetWagon = ALPHABET_WAGONS.find((w) => w.id === wagonId);
    if (targetWagon) {
      void playAudio(
        firstUnmastered.id,
        `${targetWagon.title}! هيا نتعلم حرف ${firstUnmastered.name}، ${firstUnmastered.exampleWord}!`,
        voiceEnabled
      );
    }
  };

  const handleSelectLetter = (targetLetter: AlphabetLetterDef) => {
    setSelectedLetterId(targetLetter.id);
    resetForLetter(targetLetter, 'story');
    playSound('chime', sfxEnabled);
    void playAudio(
      targetLetter.id,
      `حرف ${targetLetter.name}، ${targetLetter.exampleWord}! ${targetLetter.storyMnemonic}`,
      voiceEnabled
    );
  };

  const goToStage = (targetStage: StageId) => {
    setStage(targetStage);
    if (targetStage === 'trace') {
      traceDistanceRef.current = 0;
      setTraceProgress(0);
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
      void playAudio(
        'letters_stage_trace',
        `رائع! الآن مرّر إصبعك على حرف ${letter.name} لتكتبه بخط جميل!`,
        voiceEnabled
      );
    } else if (targetStage === 'quiz') {
      setWrongQuizId(null);
      setQuizSolved(false);
      void playAudio(
        'letters_stage_quiz',
        `أي صورة تبدأ بحرف ${letter.name}؟`,
        voiceEnabled
      );
    } else if (targetStage === 'hunt') {
      setHuntTiles(buildLetterHuntRound(letter));
      setFoundTileUids([]);
      setWrongTileUid(null);
      void playAudio(
        'letters_stage_hunt',
        `هيا لصيد الكنز! اضغط على حرف ${letter.name} ثلاث مرات!`,
        voiceEnabled
      );
    } else {
      void playAudio(
        letter.id,
        `حرف ${letter.name}، ${letter.exampleWord}. ${letter.storyMnemonic}`,
        voiceEnabled
      );
    }
  };

  // Stage 1: Harakat Tap
  const handleHarakaTap = (key: 'fatha' | 'damma' | 'kasra') => {
    setActiveHaraka(key);
    playSound('chime', sfxEnabled);
    const item = letter.harakat[key];
    void playAudio('', item.speak, true);
  };

  // Stage 2: Canvas Tracing Handlers
  const getCanvasCoordinates = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleTracePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasCoordinates(e);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!pt || !canvas || !ctx) return;

    e.currentTarget.setPointerCapture?.(e.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = pt;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = traceColor;
    ctx.fillStyle = traceColor;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 9, 0, Math.PI * 2);
    ctx.fill();
  };

  const handleTracePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const pt = getCanvasCoordinates(e);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!pt || !canvas || !ctx) return;

    const prev = lastPointRef.current;
    const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
    if (dist < 1) return;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = traceColor;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();

    lastPointRef.current = pt;
    traceDistanceRef.current += dist;
    const pct = Math.min(
      100,
      Math.round((traceDistanceRef.current / REQUIRED_TRACE_DISTANCE) * 100)
    );
    setTraceProgress(pct);
  };

  const handleTracePointerEnd = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleClearTrace = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    traceDistanceRef.current = 0;
    setTraceProgress(0);
    playSound('kick', sfxEnabled);
  };

  // Stage 3: Quiz Option Selection
  const handleQuizChoice = (opt: AlphabetQuizOption) => {
    if (quizSolved) return;
    if (opt.isCorrect) {
      setWrongQuizId(null);
      setQuizSolved(true);
      playSound('chime', sfxEnabled);
      void playAudio('', `أحسنت يا بطل! ${opt.word} تبدأ بحرف ${letter.name}!`, voiceEnabled);
      window.setTimeout(() => {
        goToStage('hunt');
      }, 650);
    } else {
      setWrongQuizId(opt.id);
      playSound('error', sfxEnabled);
      void playAudio('', `هذه صورة ${opt.word}. نبحث عن حرف ${letter.name}!`, voiceEnabled);
    }
  };

  // Stage 4: Hunt Tile Tap
  const handleHuntTileTap = (tile: AlphabetHuntTile) => {
    if (foundTileUids.includes(tile.uid) || celebrationCoins !== null) return;

    if (tile.isTarget) {
      const nextFound = [...foundTileUids, tile.uid];
      setFoundTileUids(nextFound);
      setWrongTileUid(null);
      playSound('coin_drop', sfxEnabled);

      if (nextFound.length >= 3) {
        const coinsEarned = isLetterMastered ? 2 : 6;
        playSound('fanfare', sfxEnabled);
        triggerPuff();
        void playDadPraiseOrSpeak(
          'letters_win',
          `ممتاز يا بطل الأبجدية! أتقنت حرف ${letter.name} وفزت بـ ${coinsEarned} عملات ذهبية!`,
          voiceEnabled
        );
        onMasterLetter(letter.id, coinsEarned);
        setCelebrationCoins(coinsEarned);
      }
    } else {
      setWrongTileUid(tile.uid);
      playSound('error', sfxEnabled);
      void playAudio(
        '',
        `هذا حرف ${tile.char}، نبحث عن حرف ${letter.name}!`,
        voiceEnabled
      );
    }
  };

  const handleAdvanceAfterCelebration = () => {
    setCelebrationCoins(null);
    const currentIdx = wagonLetters.findIndex((l) => l.id === letter.id);
    if (currentIdx >= 0 && currentIdx + 1 < wagonLetters.length) {
      const nextL = wagonLetters[currentIdx + 1];
      setSelectedLetterId(nextL.id);
      resetForLetter(nextL, 'story');
      return;
    }

    // Move to next wagon when current wagon finishes
    const wagonIdx = ALPHABET_WAGONS.findIndex((w) => w.id === wagon.id);
    const nextWagon = ALPHABET_WAGONS[(wagonIdx + 1) % ALPHABET_WAGONS.length];
    const nextLetters = getWagonLetters(nextWagon.id);
    const nextL = nextLetters[0];
    setSelectedWagonId(nextWagon.id);
    setSelectedLetterId(nextL.id);
    resetForLetter(nextL, 'story');
    playSound('train_whistle', sfxEnabled);
  };

  const remainingTargets = Math.max(0, 3 - foundTileUids.length);

  return (
    <section
      className="space-y-5"
      aria-label="قطار الحروف السريع"
      data-testid="alphabet-train-arena"
    >
      {/* Top Locomotive Header + 7 Railway Wagons Strip */}
      <div className="clay-card p-4 sm:p-6 bg-gradient-to-b from-sky-50/85 via-white to-amber-50/60 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playSound('train_whistle', sfxEnabled);
                triggerPuff();
                void playAudio(
                  letter.id,
                  `حرف ${letter.name}، ${letter.exampleWord}! ${letter.storyMnemonic}`,
                  true
                );
              }}
              aria-label="استمع لصوت الحرف وصفارة القطار"
              className="clay-btn flex h-14 w-14 items-center justify-center rounded-full bg-amber-400 text-stone-950 cursor-pointer shrink-0"
            >
              <Volume2 className="h-7 w-7" />
            </button>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
                قطار الحروف السريع
              </h2>
              <p className="text-xs sm:text-sm font-bold text-stone-500">
                مستوى {level} · رحلة الأبطال لإتقان ٢٨ حرفاً بالصوت والرسم والكنز
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              data-testid="letters-mastered-count"
              className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-100 px-3.5 py-2 font-display text-sm font-black text-emerald-800 tabular-nums"
            >
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span>أتقنت {masteredLetterIds.length} / ٢٨ حرفاً</span>
            </span>
          </div>
        </div>

        {/* Interactive Train Composition: Locomotive + Scrollable 7 Wagons */}
        <div className="clay-inset rounded-3xl p-3 sm:p-4 bg-gradient-to-b from-sky-100/55 to-amber-50/75 overflow-hidden">
          <div className="flex flex-col lg:flex-row items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playSound('train_whistle', sfxEnabled);
                triggerPuff();
              }}
              aria-label="أطلق صفارة قطار الحروف"
              className="w-[220px] sm:w-[250px] shrink-0 cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-transform"
            >
              <TrainLocomotiveSVG activeLetterChar={letter.char} puffing={locoPuffing} />
            </button>

            <div
              className="flex w-full items-end gap-3 overflow-x-auto pb-2 pt-2 px-1"
              aria-label="عربات قطار الحروف السبع"
            >
              {ALPHABET_WAGONS.map((w, idx) => {
                const masteredInWagon = w.letterIds.filter((id) =>
                  masteredLetterIds.includes(id)
                ).length;
                return (
                  <TrainWagonButton
                    key={w.id}
                    wagon={w}
                    index={idx}
                    isSelected={w.id === wagon.id}
                    masteredCount={masteredInWagon}
                    totalCount={w.letterIds.length}
                    onSelect={() => handleSelectWagon(w.id)}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* 4 Letters inside Selected Wagon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {wagonLetters.map((item) => {
            const selected = item.id === letter.id;
            const done = masteredLetterIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`letter-select-${item.id}`}
                onClick={() => handleSelectLetter(item)}
                className={`clay-tile relative flex min-h-[76px] items-center justify-between gap-2 px-4 py-2.5 cursor-pointer transition-all ${
                  selected
                    ? 'border-amber-500 bg-amber-100/90 ring-2 ring-amber-400'
                    : done
                      ? 'border-emerald-300 bg-emerald-50/75 hover:bg-emerald-100/70'
                      : 'hover:bg-sky-50/60'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white font-display text-3xl font-black text-stone-900 shadow-xs shrink-0">
                    {item.char}
                  </span>
                  <div className="text-right min-w-0">
                    <span className="block font-display text-sm font-black text-stone-900 truncate">
                      {item.name}
                    </span>
                    <span className="block text-xs font-bold text-stone-500 truncate">
                      {item.exampleEmoji} {item.exampleWord}
                    </span>
                  </div>
                </div>
                {done && (
                  <CheckCircle2
                    className="h-5 w-5 text-emerald-600 shrink-0"
                    aria-label="حرف متقن"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-Stage Stepper Bar */}
      <div className="clay-inset flex flex-wrap gap-2 p-2">
        {STAGES.map((st) => {
          const active = stage === st.id;
          return (
            <button
              key={st.id}
              type="button"
              data-testid={`stage-tab-${st.id}`}
              onClick={() => goToStage(st.id)}
              className={`min-h-[48px] flex-1 rounded-2xl px-3 py-2 font-display text-xs sm:text-sm font-black cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-sky-600 text-white shadow-md'
                  : 'text-stone-700 hover:bg-white/75'
              }`}
            >
              {st.label}
            </button>
          );
        })}
      </div>

      {/* STAGE 1: Story, Memory Hook & Harakat */}
      {stage === 'story' && (
        <div
          className="clay-card p-5 sm:p-7 space-y-6 bg-gradient-to-b from-white to-amber-50/40"
          data-testid="stage-panel-story"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Giant Letter Showcase */}
            <div className="lg:col-span-5 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playSound('chime', sfxEnabled);
                  void playAudio(
                    letter.id,
                    `حرف ${letter.name}، ${letter.exampleWord}. ${letter.storyMnemonic}`,
                    true
                  );
                }}
                aria-label={`استمع لنطق حرف ${letter.name}`}
                className="clay-surface-warm group relative flex h-48 w-48 sm:h-56 sm:w-56 flex-col items-center justify-center rounded-[36px] border-4 border-amber-300 shadow-lg cursor-pointer hover:scale-[1.03] active:scale-[0.97] transition-transform"
              >
                <span className="font-display text-[110px] sm:text-[128px] leading-none font-black text-stone-900 select-none">
                  {letter.displayForm}
                </span>
                <span className="mt-1 rounded-full bg-amber-400 px-3.5 py-0.5 font-display text-sm font-black text-stone-950">
                  {letter.name}
                </span>
              </button>
              <span className="text-xs font-extrabold text-stone-500">
                اضغط على الحرف لسماع اسمه وقصته!
              </span>
            </div>

            {/* Visual Anchor + Memory Story + Harakat */}
            <div className="lg:col-span-7 space-y-4">
              <div className="clay-inset flex items-center gap-4 rounded-3xl p-4 bg-white/90">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-sky-50 shrink-0 shadow-inner">
                  {letter.visualIcon ? (
                    <GameItemSVG icon={letter.visualIcon} className="w-16 h-16" />
                  ) : (
                    <span className="text-5xl" aria-hidden="true">
                      {letter.exampleEmoji}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-2xl font-black text-stone-900">
                      {letter.exampleWord}
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        void playAudio(
                          letter.id,
                          `حرف ${letter.name}، ${letter.exampleWord}. ${letter.storyMnemonic}`,
                          true
                        )
                      }
                      aria-label="إعادة سماع قصة الحرف"
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-amber-100 text-amber-800 hover:bg-amber-200 cursor-pointer shrink-0"
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>
                  </div>
                  <p className="text-sm sm:text-base font-bold text-stone-700 leading-relaxed">
                    {letter.storyMnemonic}
                  </p>
                </div>
              </div>

              {/* 3 Interactive Harakat Buttons */}
              <div className="space-y-2">
                <p className="font-display text-sm font-black text-stone-700">
                  جرّب أصوات الحرف بالحركات الثلاث:
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      { key: 'fatha', label: 'فَتْحَة', color: 'bg-rose-50 border-rose-300 text-rose-800' },
                      { key: 'damma', label: 'ضَمَّة', color: 'bg-sky-50 border-sky-300 text-sky-800' },
                      { key: 'kasra', label: 'كَسْرَة', color: 'bg-emerald-50 border-emerald-300 text-emerald-800' },
                    ] as const
                  ).map((h) => {
                    const data = letter.harakat[h.key];
                    const selected = activeHaraka === h.key;
                    return (
                      <button
                        key={h.key}
                        type="button"
                        data-testid={`haraka-${h.key}`}
                        onClick={() => handleHarakaTap(h.key)}
                        className={`clay-tile flex min-h-[92px] flex-col items-center justify-center gap-1 p-3 cursor-pointer transition-all ${
                          h.color
                        } ${selected ? 'ring-3 ring-amber-400 scale-[1.03]' : ''}`}
                      >
                        <span className="font-display text-4xl font-black leading-none">
                          {data.form}
                        </span>
                        <span className="text-xs font-extrabold opacity-85">{h.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                data-testid="letter-next-to-trace"
                onClick={() => goToStage('trace')}
                className="clay-btn flex min-h-[58px] w-full items-center justify-center gap-2 bg-emerald-600 px-6 py-3 font-display text-lg font-black text-white cursor-pointer"
              >
                <span>ابدأ التخطيط بالإصبع ✍️</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 2: Interactive Guided Letter Tracing Canvas */}
      {stage === 'trace' && (
        <div
          className="clay-card p-5 sm:p-6 space-y-4 bg-gradient-to-b from-white to-sky-50/40"
          data-testid="stage-panel-trace"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h3 className="font-display text-xl font-black text-stone-900">
                اكتب حرف «{letter.name}» بإصبعك
              </h3>
              <p className="text-xs sm:text-sm font-bold text-stone-600">
                {letter.traceHint}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {TRACE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={`لون القلم ${c.label}`}
                  onClick={() => setTraceColor(c.hex)}
                  className={`h-9 w-9 rounded-full border-2 cursor-pointer transition-transform ${
                    traceColor === c.hex
                      ? 'scale-115 border-stone-900 ring-2 ring-amber-300'
                      : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}

              <button
                type="button"
                onClick={handleClearTrace}
                data-testid="trace-clear-btn"
                className="clay-tile flex min-h-[44px] items-center gap-1.5 px-3 py-2 text-xs font-black text-stone-700 cursor-pointer hover:bg-stone-100"
              >
                <Eraser className="h-4 w-4" />
                <span>مسح</span>
              </button>
            </div>
          </div>

          {/* Ruled Guided Letter Tracing Board */}
          <div className="relative mx-auto w-full max-w-[560px] aspect-[7/4] overflow-hidden rounded-3xl border-4 border-sky-200 bg-[#FFFDF8] shadow-inner select-none">
            {/* Underlay Guide: Notebook Rules + Giant Dashed Letter Template */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="absolute inset-x-6 top-[32%] border-t-2 border-dashed border-sky-200/80" />
              <div className="absolute inset-x-6 top-[66%] border-t-2 border-sky-300/90" />
              <span
                className="font-display text-[170px] sm:text-[210px] leading-none font-black text-stone-200/90 select-none"
                style={{ WebkitTextStroke: '3px #94A3B8' }}
              >
                {letter.char}
              </span>
            </div>

            {/* Interactive Pointer Drawing Canvas */}
            <canvas
              ref={canvasRef}
              width={560}
              height={320}
              data-testid="letter-trace-canvas"
              onPointerDown={handleTracePointerDown}
              onPointerMove={handleTracePointerMove}
              onPointerUp={handleTracePointerEnd}
              onPointerCancel={handleTracePointerEnd}
              className="relative z-10 h-full w-full touch-none cursor-crosshair"
            />
          </div>

          {/* Trace Progress Meter & Advance CTA */}
          <div className="space-y-2 max-w-[560px] mx-auto">
            <div className="flex items-center justify-between text-xs font-extrabold text-stone-600">
              <span>تقدّم الكتابة</span>
              <span className="tabular-nums text-sky-700" data-testid="trace-progress-pct">
                {traceProgress}%
              </span>
            </div>
            <div className="clay-inset h-3.5 w-full overflow-hidden p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  traceProgress >= 100 ? 'bg-emerald-500' : 'bg-sky-500'
                }`}
                style={{ width: `${traceProgress}%` }}
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                data-testid="letter-next-to-quiz"
                onClick={() => {
                  playSound('chime', sfxEnabled);
                  goToStage('quiz');
                }}
                className={`clay-btn flex min-h-[56px] flex-1 items-center justify-center gap-2 px-6 py-3 font-display text-base sm:text-lg font-black cursor-pointer ${
                  traceProgress >= 100
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-400 text-stone-950'
                }`}
              >
                <span>
                  {traceProgress >= 100
                    ? 'خط جميل! انتقل للتحدي الصوتي ←'
                    : 'الانتقال للتحدي الصوتي ←'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 3: Phonics & Picture Word Quiz */}
      {stage === 'quiz' && (
        <div
          className="clay-card p-5 sm:p-7 space-y-5 bg-gradient-to-b from-white to-emerald-50/35"
          data-testid="stage-panel-quiz"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-black text-stone-900">
                أي صورة تبدأ بحرف «{letter.name}» ({letter.char})؟
              </h3>
              <p className="text-xs sm:text-sm font-bold text-stone-500">
                استمع واختر الصورة الصحيحة لتنتقل إلى صيد الكنز!
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                void playAudio(
                  'letters_stage_quiz',
                  `أي صورة تبدأ بحرف ${letter.name}؟`,
                  true
                )
              }
              aria-label="اسمع السؤال الصوتي"
              className="clay-btn flex min-h-[54px] min-w-[54px] items-center justify-center rounded-full bg-sky-500 text-white cursor-pointer shrink-0"
            >
              <Volume2 className="h-6 w-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {letter.quizOptions.map((opt) => (
              <motion.button
                key={opt.id}
                type="button"
                data-testid={`quiz-opt-${opt.id}`}
                whileTap={{ scale: 0.94 }}
                onClick={() => handleQuizChoice(opt)}
                className={`clay-tile flex min-h-[150px] flex-col items-center justify-center gap-3 p-5 cursor-pointer transition-all ${
                  wrongQuizId === opt.id
                    ? 'border-rose-400 bg-rose-50'
                    : quizSolved && opt.isCorrect
                      ? 'border-emerald-500 bg-emerald-50 ring-3 ring-emerald-300'
                      : 'hover:bg-amber-50/50'
                }`}
              >
                {opt.icon ? (
                  <GameItemSVG icon={opt.icon} className="w-20 h-20" />
                ) : (
                  <span className="text-6xl leading-none" aria-hidden="true">
                    {opt.emoji}
                  </span>
                )}
                <span className="font-display text-lg font-black text-stone-900">
                  {opt.word}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* STAGE 4: Rapid Look-Alike Treasure Hunt */}
      {stage === 'hunt' && (
        <div
          className="clay-card p-5 sm:p-7 space-y-5 bg-gradient-to-b from-white to-amber-50/55"
          data-testid="stage-panel-hunt"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-black text-stone-900">
                صيد الكنز: ابحث عن حرف «{letter.char}» ثلاث مرات!
              </h3>
              <p className="text-xs sm:text-sm font-bold text-stone-600 tabular-nums">
                {remainingTargets > 0
                  ? `باقي لك ${remainingTargets} فقط لتفوز بالعملات الذهبية!`
                  : 'ممتاز! جمعت الحروف الثلاثة كلها! 🎉'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-2xl bg-amber-100 px-3.5 py-2 font-display text-sm font-black text-amber-900 tabular-nums">
                {foundTileUids.length} / ٣
              </span>
              <button
                type="button"
                onClick={() =>
                  void playAudio(
                    'letters_stage_hunt',
                    `هيا لصيد الكنز! اضغط على حرف ${letter.name} ثلاث مرات!`,
                    true
                  )
                }
                aria-label="اسمع تعليمات صيد الكنز"
                className="clay-btn flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-amber-400 text-stone-950 cursor-pointer shrink-0"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-lg mx-auto">
            {huntTiles.map((tile) => {
              const found = foundTileUids.includes(tile.uid);
              const isWrong = wrongTileUid === tile.uid;

              return (
                <motion.button
                  key={tile.uid}
                  type="button"
                  data-testid={`hunt-tile-${tile.isTarget ? 'target' : 'distractor'}`}
                  whileTap={{ scale: 0.92 }}
                  animate={isWrong ? { x: [-5, 5, -4, 4, 0] } : { x: 0 }}
                  transition={{ duration: 0.28 }}
                  onClick={() => handleHuntTileTap(tile)}
                  disabled={found}
                  className={`clay-tile flex min-h-[96px] sm:min-h-[112px] flex-col items-center justify-center gap-1 p-3 cursor-pointer transition-all ${
                    found
                      ? 'border-emerald-500 bg-emerald-100 text-emerald-900 ring-3 ring-emerald-300'
                      : isWrong
                        ? 'border-rose-400 bg-rose-50 text-rose-800'
                        : 'bg-white hover:bg-amber-50/70 text-stone-900'
                  }`}
                >
                  <span className="font-display text-5xl sm:text-6xl font-black leading-none select-none">
                    {tile.char}
                  </span>
                  {found && (
                    <span className="text-[11px] font-black text-emerald-700">
                      ممتاز ✓
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* Gold Coin & Treasure Chest Celebration */}
      <ConfettiBurst
        visible={celebrationCoins !== null}
        starsEarned={celebrationCoins ?? 0}
        title="بطل الأبجدية!"
        subtitle={`أتقنت حرف ${letter.name} (${letter.char}) في قطار الحروف السريع!`}
        onContinue={handleAdvanceAfterCelebration}
      />
    </section>
  );
};
