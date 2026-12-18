import React, { useEffect, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Gift,
  Lock,
  PiggyBank,
  ShoppingBag,
  Sparkles,
  Target,
  Ticket,
  Volume2,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  GARAGE_ITEMS,
  getAllMotivationalRewards,
  getSavingsGoalSummary,
} from '../engine/progression';
import { AppState, GarageCategory } from '../engine/types';
import { GameItemSVG } from './ShasGraphics';
import { OsamaHeroAvatar } from './OsamaHeroAvatar';
import { GoldCoinSVG, TreasureChestSVG } from './CoinChestGraphics';
import { ParentGateModal } from './ParentGateModal';
import { playAudio, playDadPraiseOrSpeak, playSound } from '../engine/audio';

interface HeroesGarageProps {
  appState: AppState;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onSelectGarageItem: (itemId: string) => 'equipped' | 'unlocked' | 'insufficient_stars' | 'not_found';
  onBuyCoupon: (rewardId: string) => 'purchased' | 'insufficient_coins' | 'not_found';
  onRedeemCoupon: (couponUid: string) => boolean;
  onSetSavingsGoal: (targetId: string | null) => void;
}

type TreasureTab = 'rewards' | 'tickets' | GarageCategory | 'achievements';

const TABS: { id: TreasureTab; label: string }[] = [
  { id: 'rewards', label: 'مكافآت بابا وماما' },
  { id: 'tickets', label: 'تذاكر البطل' },
  { id: 'vehicle', label: 'السيارات' },
  { id: 'color', label: 'الألوان' },
  { id: 'roof', label: 'الكؤوس والكرات' },
  { id: 'tire', label: 'الإطارات' },
  { id: 'decal', label: 'الملصقات' },
  { id: 'achievements', label: 'الأوسمة' },
];

export const HeroesGarage: React.FC<HeroesGarageProps> = ({
  appState,
  voiceEnabled,
  sfxEnabled,
  onSelectGarageItem,
  onBuyCoupon,
  onRedeemCoupon,
  onSetSavingsGoal,
}) => {
  const [activeTab, setActiveTab] = useState<TreasureTab>('rewards');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pendingRedeemUid, setPendingRedeemUid] = useState<string | null>(null);

  const coins = appState.stars;
  const { companion, unlockedAchievements } = appState;
  const rewards = getAllMotivationalRewards(appState);
  const savingsGoal = getSavingsGoalSummary(appState);
  const coupons = appState.purchasedCoupons || [];
  const activeCoupons = coupons.filter((c) => !c.redeemed);
  const redeemedCoupons = coupons.filter((c) => c.redeemed);

  useEffect(() => {
    void playAudio(
      'treasure_intro',
      'صندوق الكنز والمتجر التحفيزي! افتح سيارات الشاص والسباق أو اشترِ مكافآت رائعة بعملاتك الذهبية يا أسامة!',
      voiceEnabled
    );
  }, [voiceEnabled]);

  const isEquipped = (item: (typeof GARAGE_ITEMS)[number]) => {
    if (item.category === 'vehicle') return companion.vehicle === item.value;
    if (item.category === 'color') return companion.color === item.value;
    if (item.category === 'tire') return companion.tire === item.value;
    if (item.category === 'decal') return companion.decal === item.value;
    if (item.category === 'roof') return companion.roof === item.value;
    return false;
  };

  const handleItemClick = (item: (typeof GARAGE_ITEMS)[number]) => {
    const result = onSelectGarageItem(item.id);
    if (result === 'unlocked') {
      playSound('coin_drop', sfxEnabled);
      window.setTimeout(() => playSound('fanfare', sfxEnabled), 180);
      void playDadPraiseOrSpeak(
        'win_treasure',
        `مبروك يا أسامة! فتحت جائزة ${item.name}!`,
        voiceEnabled
      );
      setFeedback(`تم فتح وتجهيز: ${item.name}`);
    } else if (result === 'equipped') {
      playSound('engine', sfxEnabled);
      void playAudio('', `رائع! ${item.name}!`, voiceEnabled);
      setFeedback(`تم اختيار: ${item.name}`);
    } else if (result === 'insufficient_stars') {
      playSound('error', sfxEnabled);
      void playAudio(
        'treasure_need_stars',
        'نحتاج عملات ذهبية أكثر يا أسامة! العب وتعلم لتربح عملات جديدة وتملأ صندوقك!',
        voiceEnabled
      );
      setFeedback(`تحتاج إلى ${item.cost} عملة ذهبية`);
    }
  };

  const handleBuyCouponClick = (reward: (typeof rewards)[number]) => {
    const result = onBuyCoupon(reward.id);
    if (result === 'purchased') {
      playSound('coin_drop', sfxEnabled);
      window.setTimeout(() => playSound('fanfare', sfxEnabled), 180);
      void playDadPraiseOrSpeak(
        'coupon_bought',
        `مبروك يا أسامة! اشتريت مكافأة ${reward.title}! أخبر بابا أو ماما لتفعيلها!`,
        voiceEnabled
      );
      setFeedback(`تم شراء تذكرة: ${reward.title}! تجدها في تبويب «تذاكر البطل»`);
      setActiveTab('tickets');
    } else if (result === 'insufficient_coins') {
      playSound('error', sfxEnabled);
      void playAudio(
        'treasure_need_stars',
        'نحتاج عملات ذهبية أكثر يا أسامة! العب وتعلم لتربح عملات جديدة وتملأ صندوقك!',
        voiceEnabled
      );
      setFeedback(`تحتاج إلى ${reward.cost} عملة ذهبية لشراء ${reward.title}`);
    }
  };

  const handleBuySavingsGoalNow = () => {
    if (!savingsGoal || !savingsGoal.readyToBuy) return;
    if (savingsGoal.kind === 'coupon') {
      const target = rewards.find((r) => r.id === savingsGoal.id);
      if (target) handleBuyCouponClick(target);
    } else {
      const target = GARAGE_ITEMS.find((g) => g.id === savingsGoal.id);
      if (target) handleItemClick(target);
    }
  };

  const handleToggleGoal = (targetId: string, title: string) => {
    const isSame = appState.savingsGoalId === targetId;
    onSetSavingsGoal(isSame ? null : targetId);
    playSound('chime', sfxEnabled);
    if (!isSame) {
      setFeedback(`تم تحديد هدف الادخار الذكي: ${title}`);
      void playAudio('', `هدف رائع يا أسامة! سنجمع العملات الذهبية لـ ${title}!`, voiceEnabled);
    } else {
      setFeedback('تم إلغاء هدف الادخار');
    }
  };

  const speakSavingsStatus = () => {
    if (!savingsGoal) {
      void playAudio(
        'treasure_intro',
        'اختر أي مكافأة أو سيارة واجعلها هدفك في صندوق الادخار الذكي!',
        true
      );
      return;
    }
    if (savingsGoal.readyToBuy) {
      void playAudio(
        'savings_goal_ready',
        `مبروك يا بطل! صندوق الادخار امتلأ! يمكنك شراء ${savingsGoal.title} الآن!`,
        true
      );
    } else {
      void playAudio(
        '',
        `هدفك هو ${savingsGoal.title}. معك ${savingsGoal.currentCoins} عملة، وباقي لك ${savingsGoal.remainingCoins} عملة ذهبية لتشتريها!`,
        true
      );
    }
  };

  const filteredGarageItems = GARAGE_ITEMS.filter((item) => item.category === activeTab);
  const pendingCoupon = coupons.find((c) => c.uid === pendingRedeemUid) ?? null;

  return (
    <section className="space-y-5" aria-label="صندوق الكنز والمتجر التحفيزي" data-testid="treasure-shop">
      {/* Top Hero Showcase & Live Gold Coin Balance */}
      <div className="clay-card p-5 sm:p-6 bg-gradient-to-b from-amber-50/80 to-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                void playAudio(
                  'treasure_intro',
                  'صندوق الكنز والمتجر التحفيزي! افتح سيارات الشاص والسباق أو اشترِ مكافآت رائعة بعملاتك الذهبية يا أسامة!',
                  true
                )
              }
              aria-label="استمع لوصف صندوق الكنز والمتجر"
              className="clay-btn flex h-12 w-12 items-center justify-center rounded-full bg-amber-400 text-stone-950 cursor-pointer shrink-0"
            >
              <Volume2 className="h-6 w-6" />
            </button>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
                صندوق الكنز والمتجر
              </h2>
              <p className="text-xs sm:text-sm font-bold text-stone-500">
                ادّخر عملاتك الذهبية واشترِ سيارات جديدة ومكافآت من بابا وماما!
              </p>
            </div>
          </div>

          <div className="clay-inset flex items-center gap-2 px-4 py-2 bg-amber-50/70">
            <GoldCoinSVG className="h-7 w-7 shrink-0" />
            <div className="text-right">
              <span className="block text-[10px] font-extrabold text-stone-500">رصيد الكنز</span>
              <span
                data-testid="shop-coin-balance"
                className="font-display text-xl font-black tabular-nums text-amber-800"
              >
                {coins} عملة
              </span>
            </div>
          </div>
        </div>

        {/* Smart Savings Goal Chest + Osama Driver Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Smart Savings Goal Chest Card */}
          <div
            data-testid="smart-savings-chest"
            className="lg:col-span-7 clay-surface-warm p-4 sm:p-5 border-2 border-amber-300/80 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PiggyBank className="h-5 w-5 text-amber-700 shrink-0" />
                <h3 className="font-display text-base sm:text-lg font-black text-stone-900">
                  صندوق الادخار الذكي
                </h3>
              </div>
              <button
                type="button"
                onClick={speakSavingsStatus}
                aria-label="استمع لحالة صندوق الادخار"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full bg-white text-amber-800 shadow-xs hover:bg-amber-100 cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <TreasureChestSVG
                state={savingsGoal?.readyToBuy ? 'bouncing' : 'open'}
                fillRatio={savingsGoal ? savingsGoal.progressPct / 100 : 0.4}
                className="w-28 h-24 shrink-0"
              />

              {savingsGoal ? (
                <div className="flex-1 w-full space-y-2 text-right">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-black text-stone-900 truncate">
                      {savingsGoal.emoji} {savingsGoal.title}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-black text-amber-800 tabular-nums shrink-0 shadow-xs">
                      {savingsGoal.currentCoins} / {savingsGoal.cost} 🪙
                    </span>
                  </div>

                  <div className="h-3.5 w-full overflow-hidden rounded-full bg-white p-0.5 shadow-inner">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        savingsGoal.readyToBuy ? 'bg-emerald-500' : 'bg-amber-400'
                      }`}
                      style={{ width: `${savingsGoal.progressPct}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-extrabold text-stone-600 tabular-nums">
                      {savingsGoal.readyToBuy
                        ? 'مبروك! صندوق الادخار ممتلئ وجاهز للشراء! 🎉'
                        : `باقي لك ${savingsGoal.remainingCoins} عملة ذهبية لتحقيق هدفك!`}
                    </p>
                    {savingsGoal.readyToBuy && (
                      <button
                        type="button"
                        onClick={handleBuySavingsGoalNow}
                        data-testid="buy-savings-goal-btn"
                        className="clay-btn flex min-h-[42px] items-center gap-1.5 bg-emerald-600 px-3.5 py-1.5 font-display text-xs font-black text-white cursor-pointer whitespace-nowrap"
                      >
                        <ShoppingBag className="h-4 w-4" />
                        <span>اشترِ الآن!</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex-1 text-center sm:text-right space-y-1">
                  <p className="font-display text-sm font-black text-stone-800">
                    لم تختر هدف ادخار بعد!
                  </p>
                  <p className="text-xs font-bold text-stone-600">
                    اضغط «اجعلها هدفي» على أي مكافأة أو سيارة ليمتلئ الصندوق تدريجياً عند كل فوز!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Vehicle Preview */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="w-full max-w-[290px]">
              <OsamaHeroAvatar mode="driver" companion={companion} mood="excited" headlightsOn />
            </div>
          </div>
        </div>

        {feedback && (
          <p
            data-testid="shop-feedback"
            className="text-center font-display text-sm font-extrabold text-emerald-700"
          >
            {feedback}
          </p>
        )}
      </div>

      {/* Category Tabs */}
      <div className="clay-inset flex flex-wrap gap-1.5 p-1.5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-testid={`treasure-tab-${tab.id}`}
            onClick={() => {
              setActiveTab(tab.id);
              setFeedback(null);
            }}
            className={`min-h-[48px] flex-1 rounded-2xl px-3 py-2 text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap shrink-0 transition-all ${
              activeTab === tab.id
                ? 'bg-amber-400 text-stone-950 shadow-md'
                : 'text-stone-700 hover:bg-white/60'
            }`}
          >
            {tab.label}
            {tab.id === 'tickets' && activeCoupons.length > 0 && (
              <span className="ms-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1 text-[11px] font-black text-white tabular-nums">
                {activeCoupons.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: Real-Life Motivational Coupons from Parents */}
      {activeTab === 'rewards' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rewards.map((reward) => {
            const isGoal = appState.savingsGoalId === reward.id;
            const canAfford = coins >= reward.cost;

            return (
              <article
                key={reward.id}
                data-testid={`reward-card-${reward.id}`}
                className={`clay-card p-5 flex flex-col justify-between gap-4 ${
                  isGoal ? 'border-2 border-amber-400 bg-amber-50/50' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-3xl shrink-0 shadow-inner">
                    <span aria-hidden="true">{reward.emoji}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <h3 className="font-display text-base font-black text-stone-900">
                        {reward.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          void playAudio(
                            '',
                            `${reward.title}. ${reward.description}. سعرها ${reward.cost} عملة ذهبية.`,
                            true
                          )
                        }
                        aria-label={`استمع لوصف ${reward.title}`}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-amber-800 hover:bg-amber-100 cursor-pointer shrink-0"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs font-bold text-stone-500 leading-relaxed">
                      {reward.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between rounded-2xl bg-amber-50/80 px-3 py-2">
                    <span className="text-xs font-extrabold text-stone-600">التكلفة:</span>
                    <span className="inline-flex items-center gap-1.5 font-display text-base font-black text-amber-800 tabular-nums">
                      <GoldCoinSVG className="h-5 w-5" />
                      <span>{reward.cost} عملة</span>
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      data-testid={`buy-coupon-${reward.id}`}
                      onClick={() => handleBuyCouponClick(reward)}
                      className={`clay-btn flex min-h-[48px] flex-1 items-center justify-center gap-1.5 px-3 py-2 font-display text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap ${
                        canAfford
                          ? 'bg-emerald-600 text-white'
                          : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      <Gift className="h-4 w-4 shrink-0" />
                      <span>شراء المكافأة</span>
                    </button>

                    <button
                      type="button"
                      data-testid={`goal-btn-${reward.id}`}
                      onClick={() => handleToggleGoal(reward.id, reward.title)}
                      aria-label={`اجعل ${reward.title} هدفي`}
                      className={`clay-tile flex min-h-[48px] items-center justify-center gap-1 px-3 py-2 text-xs font-black cursor-pointer whitespace-nowrap shrink-0 ${
                        isGoal
                          ? 'bg-amber-400 border-amber-500 text-stone-950'
                          : 'text-amber-800 hover:bg-amber-50'
                      }`}
                    >
                      <Target className="h-4 w-4" />
                      <span>{isGoal ? 'هدفي ✓' : 'اجعلها هدفي'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 2: Hero Coupons / Tickets Wallet */}
      {activeTab === 'tickets' && (
        <div className="space-y-4" data-testid="hero-tickets-panel">
          {coupons.length === 0 ? (
            <div className="clay-card p-8 text-center space-y-3">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-700">
                <Ticket className="h-8 w-8" />
              </div>
              <h3 className="font-display text-lg font-black text-stone-900">
                لا توجد تذاكر مكافآت بعد!
              </h3>
              <p className="text-sm font-bold text-stone-500">
                اجمع العملات الذهبية واشترِ مكافآت رائعة من تبويب «مكافآت بابا وماما»!
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('rewards')}
                className="clay-btn inline-flex min-h-[48px] items-center gap-2 bg-amber-400 px-6 py-2.5 font-display text-sm font-black text-stone-950 cursor-pointer"
              >
                <Gift className="h-4 w-4" />
                <span>تصفح المكافآت</span>
              </button>
            </div>
          ) : (
            <>
              {activeCoupons.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-display text-base font-black text-stone-800">
                    تذاكر جاهزة للاستخدام مع بابا وماما ({activeCoupons.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeCoupons.map((cpn) => (
                      <div
                        key={cpn.uid}
                        data-testid={`ticket-active-${cpn.uid}`}
                        className="clay-card p-5 border-2 border-emerald-400 bg-gradient-to-br from-emerald-50/75 to-white flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm shrink-0">
                            {cpn.emoji}
                          </span>
                          <div className="min-w-0">
                            <p className="font-display text-base font-black text-stone-900 truncate">
                              {cpn.title}
                            </p>
                            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 tabular-nums">
                              <GoldCoinSVG className="h-4 w-4" />
                              <span>{cpn.cost} عملة</span>
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          data-testid={`redeem-ticket-${cpn.uid}`}
                          onClick={() => setPendingRedeemUid(cpn.uid)}
                          className="clay-btn flex min-h-[48px] items-center gap-1.5 bg-amber-400 px-3.5 py-2 font-display text-xs sm:text-sm font-black text-stone-950 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Lock className="h-4 w-4" />
                          <span>تفعيل الآن</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {redeemedCoupons.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h3 className="font-display text-sm font-black text-stone-600">
                    مكافآت تم الاستمتاع بها ({redeemedCoupons.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {redeemedCoupons.map((cpn) => (
                      <div
                        key={cpn.uid}
                        className="clay-tile p-4 bg-stone-50/80 opacity-80 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-2xl shrink-0">{cpn.emoji}</span>
                          <span className="font-display text-sm font-black text-stone-700 truncate">
                            {cpn.title}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-800 shrink-0">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>مُفعّلة</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 3..7: Vehicles & Garage Customization */}
      {activeTab !== 'rewards' && activeTab !== 'tickets' && activeTab !== 'achievements' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGarageItems.map((item) => {
            const unlocked = companion.unlockedIds.includes(item.id);
            const active = isEquipped(item);
            const isGoal = appState.savingsGoalId === item.id;

            return (
              <div
                key={item.id}
                className={`clay-tile flex flex-col justify-between gap-3 p-4 ${
                  active
                    ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-300'
                    : isGoal
                      ? 'border-amber-400 bg-amber-50/40'
                      : ''
                }`}
              >
                <button
                  type="button"
                  aria-label={`${item.name} - ${active ? 'مجهز حاليا' : unlocked ? 'مفتوح' : `${item.cost} عملة ذهبية`}`}
                  onClick={() => handleItemClick(item)}
                  className="flex w-full items-center justify-between gap-3 text-right cursor-pointer min-h-[64px]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {item.previewHex ? (
                      <span
                        className="h-12 w-12 rounded-2xl border-2 border-stone-800/20 shadow-inner shrink-0"
                        style={{ backgroundColor: item.previewHex }}
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 shrink-0">
                        <GameItemSVG
                          icon={
                            item.category === 'vehicle'
                              ? item.value === 'racecar'
                                ? 'racecar'
                                : 'shas'
                              : item.category === 'tire'
                                ? 'tire'
                                : item.value === 'football'
                                  ? 'football'
                                  : item.value === 'trophy'
                                    ? 'trophy'
                                    : 'shas'
                          }
                          className="w-11 h-11"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-display text-base font-black text-stone-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs font-bold text-stone-500 tabular-nums">
                        {active
                          ? 'مجهّز حالياً'
                          : unlocked
                            ? 'مفتوح'
                            : `${item.cost} عملة ذهبية`}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {active ? (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
                        <Check className="h-5 w-5" />
                      </span>
                    ) : unlocked ? (
                      <span className="rounded-xl bg-stone-100 px-3 py-2 text-xs font-extrabold text-stone-700">
                        اختر
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 rounded-xl bg-amber-100 px-2.5 py-2 text-xs font-black text-amber-800 tabular-nums">
                        <Lock className="h-3.5 w-3.5" />
                        <GoldCoinSVG className="h-4 w-4" />
                        <span>{item.cost}</span>
                      </span>
                    )}
                  </div>
                </button>

                {!unlocked && (
                  <button
                    type="button"
                    onClick={() => handleToggleGoal(item.id, item.name)}
                    className={`flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                      isGoal
                        ? 'border-amber-500 bg-amber-400 text-stone-950'
                        : 'border-amber-200 bg-white text-amber-800 hover:bg-amber-50'
                    }`}
                  >
                    <Target className="h-3.5 w-3.5" />
                    <span>{isGoal ? 'هدفي الحالي في الصندوق ✓' : 'اجعلها هدفي للادخار'}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 8: Achievements */}
      {activeTab === 'achievements' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((badge) => {
            const isEarned = unlockedAchievements.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`clay-card p-5 flex items-center gap-4 ${
                  isEarned ? 'bg-amber-50/70 border-amber-300' : 'opacity-65'
                }`}
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl shrink-0 ${
                    isEarned ? 'bg-amber-400 text-stone-950' : 'bg-stone-200 text-stone-500'
                  }`}
                >
                  {badge.icon === 'coin' ? (
                    <GoldCoinSVG className="h-9 w-9" />
                  ) : badge.icon === 'saver' ? (
                    <Sparkles className="h-7 w-7" />
                  ) : badge.icon === 'letters' ? (
                    <span className="font-display text-xl font-black tracking-tight">أ ب</span>
                  ) : (
                    <Award className="h-7 w-7" />
                  )}
                </div>
                <div>
                  <h3 className="font-display text-base font-black text-stone-900">
                    {badge.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-bold text-stone-600">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Parent Verification Gate for Coupon Redemption */}
      <ParentGateModal
        open={pendingCoupon !== null}
        title="تفعيل مكافأة البطل"
        description={
          pendingCoupon ? `هل حصل أسامة على مكافأة: ${pendingCoupon.title}؟` : undefined
        }
        onClose={() => setPendingRedeemUid(null)}
        onSuccess={() => {
          if (!pendingCoupon) return;
          const uid = pendingCoupon.uid;
          const title = pendingCoupon.title;
          setPendingRedeemUid(null);
          const ok = onRedeemCoupon(uid);
          if (ok) {
            playSound('fanfare', sfxEnabled);
            void playDadPraiseOrSpeak(
              'coupon_redeemed',
              `مبارك يا أسامة البطل! استمتع بمكافأتك: ${title}!`,
              voiceEnabled
            );
            setFeedback(`تم تفعيل مكافأة: ${title}! بالهناء والسعادة يا بطل!`);
          }
        }}
      />
    </section>
  );
};
