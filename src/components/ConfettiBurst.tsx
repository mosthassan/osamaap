import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Volume2 } from 'lucide-react';
import { OsamaHeroAvatar } from './OsamaHeroAvatar';
import { GoldCoinSVG, TreasureChestSVG } from './CoinChestGraphics';
import { useRewardWallet } from '../engine/walletContext';
import { playAudio, playDadPraiseOrSpeak, playSound } from '../engine/audio';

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
  const { coins, savingsGoal, voiceEnabled, sfxEnabled } = useRewardWallet();

  const [deposited, setDeposited] = useState(starsEarned <= 0);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [hoverChest, setHoverChest] = useState(false);

  const chestRef = useRef<HTMLDivElement | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const movedDistanceRef = useRef(0);

  useEffect(() => {
    if (!visible) return;
    setDeposited(starsEarned <= 0);
    setDragOffset({ x: 0, y: 0 });
    setIsDragging(false);
    setHoverChest(false);
  }, [visible, starsEarned]);

  if (!visible) return null;

  const beforeCoins = Math.max(0, coins - starsEarned);
  const displayedCoins = deposited ? coins : beforeCoins;

  const isOverChest = (clientX: number, clientY: number): boolean => {
    const rect = chestRef.current?.getBoundingClientRect();
    if (!rect) return false;
    const pad = 34;
    return (
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad
    );
  };

  const triggerCoinDeposit = () => {
    if (deposited) return;
    setDeposited(true);
    setIsDragging(false);
    setHoverChest(false);
    setDragOffset({ x: 0, y: 0 });

    playSound('coin_drop', sfxEnabled);
    window.setTimeout(() => playSound('chest_open', sfxEnabled), 160);

    if (savingsGoal && savingsGoal.readyToBuy) {
      void playDadPraiseOrSpeak(
        'savings_goal_ready',
        `مبروك يا بطل! صندوق الادخار امتلأ! يمكنك شراء ${savingsGoal.title} الآن!`,
        voiceEnabled
      );
    } else {
      void playDadPraiseOrSpeak(
        'coin_drop_saved',
        'أحسنت يا بطل! تم حفظ العملة الذهبية في صندوق الكنز!',
        voiceEnabled
      );
    }
  };

  const handleCoinPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (deposited) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    movedDistanceRef.current = 0;
    setIsDragging(true);
  };

  const handleCoinPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isDragging || !pointerStartRef.current || deposited) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    movedDistanceRef.current = Math.hypot(dx, dy);
    setDragOffset({ x: dx, y: dy });
    setHoverChest(isOverChest(e.clientX, e.clientY));
  };

  const handleCoinPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isDragging || deposited) return;
    const tapped = movedDistanceRef.current < 14;
    const droppedOnChest = isOverChest(e.clientX, e.clientY);

    if (tapped || droppedOnChest) {
      triggerCoinDeposit();
    } else {
      setIsDragging(false);
      setHoverChest(false);
      setDragOffset({ x: 0, y: 0 });
    }
    pointerStartRef.current = null;
  };

  const goalFillRatio = savingsGoal ? savingsGoal.progressPct / 100 : 0.6;
  const displayedGoalPct = savingsGoal
    ? deposited
      ? savingsGoal.progressPct
      : Math.min(100, Math.round((beforeCoins / Math.max(1, savingsGoal.cost)) * 100))
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-testid="coin-celebration-modal"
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
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        className="clay-card relative z-10 w-full max-w-md p-6 text-center my-auto space-y-4 bg-gradient-to-b from-amber-50/90 via-white to-emerald-50/60"
      >
        {/* Top Hero + Voice Replay */}
        <div className="flex items-start justify-between gap-2">
          <div className="w-11 shrink-0" />
          <div className="mx-auto flex h-24 w-24 items-center justify-center">
            <OsamaHeroAvatar mode="celebrate" className="w-full h-full" />
          </div>
          <button
            type="button"
            onClick={() =>
              void playAudio(
                deposited ? 'coin_drop_saved' : 'coin_drop_prompt',
                deposited
                  ? 'أحسنت يا بطل! تم حفظ العملة الذهبية في صندوق الكنز!'
                  : 'رائع! اسحب العملة الذهبية أو اضغط عليها لتضعها في صندوق الكنز!',
                true
              )
            }
            aria-label="استمع لتعليمات العملة الذهبية"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-amber-100 text-amber-800 hover:bg-amber-200 cursor-pointer shrink-0"
          >
            <Volume2 className="h-5 w-5" />
          </button>
        </div>

        <div>
          <h2 className="font-display text-2xl font-black text-stone-900">
            {title}
          </h2>
          <p className="mt-1 text-sm font-bold text-stone-600">
            {subtitle}
          </p>
        </div>

        {/* Interactive Coin-to-Chest Drop Stage */}
        {starsEarned > 0 && (
          <div className="clay-inset rounded-3xl p-4 space-y-3 bg-gradient-to-b from-amber-50/80 to-amber-100/50">
            {!deposited ? (
              <div className="space-y-3">
                <p className="font-display text-sm font-black text-amber-900">
                  اسحب العملة الذهبية إلى الصندوق أو اضغط عليها!
                </p>

                {/* Draggable / Tappable Gold Coin */}
                <div className="flex justify-center py-1">
                  <button
                    type="button"
                    data-testid="collect-coin-btn"
                    onPointerDown={handleCoinPointerDown}
                    onPointerMove={handleCoinPointerMove}
                    onPointerUp={handleCoinPointerUp}
                    onPointerCancel={() => {
                      setIsDragging(false);
                      setHoverChest(false);
                      setDragOffset({ x: 0, y: 0 });
                    }}
                    style={{
                      transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) scale(${
                        isDragging ? 1.12 : 1
                      })`,
                      zIndex: isDragging ? 40 : 10,
                    }}
                    aria-label={`اضغط أو اسحب لأخذ ${starsEarned} عملة ذهبية ووضعها في الصندوق`}
                    className="relative flex items-center gap-2 rounded-full bg-white/95 px-5 py-2.5 shadow-lg border-2 border-amber-400 cursor-grab active:cursor-grabbing touch-none select-none transition-shadow hover:shadow-xl"
                  >
                    <GoldCoinSVG className="h-12 w-12 drop-shadow-sm" />
                    <span className="font-display text-2xl font-black tabular-nums text-amber-800">
                      +{starsEarned} عملة
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5 font-display text-sm font-black text-white shadow-sm"
                data-testid="coin-deposited-badge"
              >
                <Sparkles className="h-4 w-4" />
                <span>تم حفظ +{starsEarned} عملة في الصندوق!</span>
              </motion.div>
            )}

            {/* Treasure Chest Drop Zone */}
            <div
              ref={chestRef}
              onClick={triggerCoinDeposit}
              role={!deposited ? 'button' : undefined}
              tabIndex={!deposited ? 0 : undefined}
              onKeyDown={(e) => {
                if (!deposited && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  triggerCoinDeposit();
                }
              }}
              aria-label="صندوق الكنز"
              className={`mx-auto flex flex-col items-center justify-center rounded-2xl p-2 transition-transform ${
                hoverChest ? 'scale-108 ring-4 ring-amber-400 bg-amber-100/80' : ''
              } ${!deposited ? 'cursor-pointer' : ''}`}
            >
              <TreasureChestSVG
                state={deposited ? 'bouncing' : 'open'}
                fillRatio={goalFillRatio}
                highlighted={hoverChest}
                className="w-36 h-28"
              />
              <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 shadow-xs border border-amber-200">
                <GoldCoinSVG className="h-5 w-5" />
                <span className="font-display text-sm font-black text-stone-800 tabular-nums">
                  رصيد الصندوق: {displayedCoins} عملة
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Smart Savings Goal Progress Strip inside Celebration */}
        {savingsGoal && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-3 text-right space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-stone-800">
              <span className="truncate">
                🎯 هدف الادخار: {savingsGoal.emoji} {savingsGoal.title}
              </span>
              <span className="tabular-nums text-amber-800 shrink-0">
                {displayedCoins} / {savingsGoal.cost}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white p-0.5 shadow-inner">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  deposited && savingsGoal.readyToBuy ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
                style={{ width: `${displayedGoalPct}%` }}
              />
            </div>
            {deposited && savingsGoal.readyToBuy && (
              <p className="text-center font-display text-xs font-black text-emerald-700">
                مبروك! صندوق الادخار جاهز لشراء هدفك الآن! 🎉
              </p>
            )}
          </div>
        )}

        {/* Primary Action Button */}
        {!deposited ? (
          <div className="space-y-2">
            <button
              type="button"
              onClick={triggerCoinDeposit}
              data-testid="deposit-coin-action-btn"
              className="clay-btn flex min-h-[54px] w-full items-center justify-center gap-2 bg-amber-400 py-3 font-display text-lg font-black text-stone-950 cursor-pointer"
            >
              <GoldCoinSVG className="h-6 w-6" />
              <span>ضع العملة في الصندوق</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onContinue}
            data-testid="confetti-continue-btn"
            className="clay-btn min-h-[54px] w-full bg-emerald-600 py-3 font-display text-lg font-extrabold text-white cursor-pointer"
          >
            متابعة المغامرة
          </button>
        )}
      </motion.div>
    </div>
  );
};
