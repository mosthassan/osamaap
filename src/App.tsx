import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Brain,
  Compass,
  Flag,
  Fuel,
  Heart,
  Home,
  Palette,
  Settings,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  addCustomMotivationalReward,
  buyMotivationalCoupon,
  computeNextAdaptiveProgress,
  deleteCustomMotivationalReward,
  evaluateAchievements,
  getSavingsGoalSummary,
  redeemPurchasedCoupon,
  setSavingsGoal,
  tickDailyUsage,
  unlockOrEquipGarageItem,
} from './engine/progression';
import {
  deleteCustomCar,
  deleteOsamaAvatar,
  loadAppState,
  mergeAppState,
  saveAppState,
  saveCustomCar,
  saveOsamaAvatar,
} from './engine/storage';
import {
  clearSyncCode,
  CloudSyncStatus,
  isFirebaseConfigured,
  loadSyncCode,
  subscribeToFamilySync,
} from './engine/firebase';
import { AppState, AppView, GameItemIcon, ShasMood } from './engine/types';
import {
  deleteDadVoiceClip,
  playAudio,
  playDadPraiseOrSpeak,
  playSound,
  saveDadVoiceClip,
  stopAllAudio,
  unlockMobileAudio,
} from './engine/audio';
import { GameItemSVG } from './components/ShasGraphics';
import { OsamaHeroAvatar } from './components/OsamaHeroAvatar';
import { GoldCoinSVG } from './components/CoinChestGraphics';
import { RewardWalletProvider } from './engine/walletContext';
import { MemoryArena } from './components/MemoryArena';
import { HeroWorkshop } from './components/HeroWorkshop';
import { WhyRoad } from './components/WhyRoad';
import { SmartHeart } from './components/SmartHeart';
import { CreativeStudio } from './components/CreativeStudio';
import { RealMissions } from './components/RealMissions';
import { HeroesGarage } from './components/HeroesGarage';
import { PalestineRoadTrip } from './components/PalestineRoadTrip';
import { AlphabetTrain } from './components/AlphabetTrain';
import { AlphabetPillarTrainSVG } from './components/TrainGraphics';
import { ParentGateModal } from './components/ParentGateModal';
import { ParentSettingsModal } from './components/ParentSettingsModal';
import { SleepModeOverlay } from './components/SleepModeOverlay';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallBanner';

const COMPANION_PHRASES = [
  { id: 'welcome_main', text: 'أهلاً يا أسامة البطل! هيا نلعب ونتعلم في جزيرة المغامرات!' },
  { id: 'welcome_ready', text: 'سيارتك جاهزة يا أسامة! أي ركن سنستكشف الآن؟' },
  { id: 'welcome_smart', text: 'أنت ذكي ومبدع يا أسامة! اجمع العملات الذهبية لتفتح الكنوز والمكافآت!' },
  { id: 'welcome_creative', text: 'هل جربت الرسم في ركن الإبداع أو تحدي الذاكرة؟' },
  { id: 'welcome_manners', text: 'الأبطال يحبون العلم والأخلاق الجميلة ومساعدة بابا وماما!' },
];

interface PillarCardDef {
  id: AppView;
  title: string;
  subtitle: string;
  voiceIntroAudioId: string;
  voiceIntro: string;
  icon: GameItemIcon;
  ctaLabel: string;
  cardBg: string;
  iconBg: string;
  ctaClass: string;
}

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState());
  const [view, setView] = useState<AppView>('home');
  const [companionMood, setCompanionMood] = useState<ShasMood>('happy');
  const [headlightsOn, setHeadlightsOn] = useState(false);
  const [bubbleText, setBubbleText] = useState<string>(COMPANION_PHRASES[0].text);
  const [phraseIdx, setPhraseIdx] = useState(0);

  // Parent Gate & Settings modals
  const [parentGateAction, setParentGateAction] = useState<'settings' | 'unlock_sleep' | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Cloud Firestore Cross-Device Sync State
  const [syncCode, setSyncCode] = useState<string | null>(() => loadSyncCode());
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>(() =>
    loadSyncCode() && isFirebaseConfigured() ? 'syncing' : 'local'
  );
  const skipNextCloudPushRef = useRef(false);

  // Unlock mobile SpeechSynthesis & AudioContext on first user touch/click
  useEffect(() => {
    const onFirstTap = () => unlockMobileAudio();
    window.addEventListener('pointerdown', onFirstTap, { once: true, passive: true });
    window.addEventListener('touchstart', onFirstTap, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstTap);
      window.removeEventListener('touchstart', onFirstTap);
    };
  }, []);

  // Persist every state change to localStorage & push to Firestore in background
  useEffect(() => {
    if (skipNextCloudPushRef.current) {
      skipNextCloudPushRef.current = false;
      saveAppState(appState, { skipCloudSync: true });
    } else {
      saveAppState(appState);
    }
  }, [appState]);

  // Real-time Firestore listener (onSnapshot) for cross-device live updates
  useEffect(() => {
    if (!syncCode || !isFirebaseConfigured()) {
      setSyncStatus('local');
      return;
    }

    const unsubscribe = subscribeToFamilySync(syncCode, {
      onRemoteState: (remoteState) => {
        skipNextCloudPushRef.current = true;
        setAppState(mergeAppState(remoteState));
      },
      onRemoteAvatar: (avatarBase64) => {
        if (avatarBase64) {
          saveOsamaAvatar(avatarBase64, { skipCloudSync: true });
        } else {
          deleteOsamaAvatar({ skipCloudSync: true });
        }
      },
      onRemoteCustomCar: (customCarBase64) => {
        if (customCarBase64) {
          saveCustomCar(customCarBase64, { skipCloudSync: true });
        } else {
          deleteCustomCar({ skipCloudSync: true });
        }
      },
      onRemoteVoiceClipUpsert: (audioId, blob) => {
        void saveDadVoiceClip(audioId, blob, { skipCloudSync: true });
      },
      onRemoteVoiceClipRemove: (audioId) => {
        void deleteDadVoiceClip(audioId, { skipCloudSync: true });
      },
      onStatusChange: (status) => {
        setSyncStatus(status);
      },
    });

    return () => unsubscribe();
  }, [syncCode]);

  // Daily screen time anti-addiction timer (ticks every 5 seconds while active)
  useEffect(() => {
    if (appState.sleepLocked) return;
    const interval = window.setInterval(() => {
      setAppState((prev) => {
        if (prev.sleepLocked) return prev;
        return tickDailyUsage(prev, 5);
      });
    }, 5000);
    return () => window.clearInterval(interval);
  }, [appState.sleepLocked]);

  // Sync body dataset state for testing & assistive tracking
  useEffect(() => {
    document.body.dataset.view = view;
    document.body.dataset.sleep = appState.sleepLocked ? 'locked' : 'awake';
  }, [view, appState.sleepLocked]);

  const handleTapCompanion = () => {
    const nextIdx = (phraseIdx + 1) % COMPANION_PHRASES.length;
    const phrase = COMPANION_PHRASES[nextIdx];
    setPhraseIdx(nextIdx);
    setBubbleText(phrase.text);
    setCompanionMood('excited');
    setHeadlightsOn(true);
    playSound('engine', appState.settings.sfxEnabled);
    void playAudio(phrase.id, phrase.text, appState.settings.voiceEnabled);

    window.setTimeout(() => {
      setCompanionMood('happy');
      setHeadlightsOn(false);
    }, 1600);
  };

  const handleWhistleCheer = () => {
    playSound('whistle', appState.settings.sfxEnabled);
    window.setTimeout(() => playSound('kick', appState.settings.sfxEnabled), 350);
    setCompanionMood('cheering');
    setBubbleText('صفارة البداية! أحسنت يا أسامة البطل!');
    void playDadPraiseOrSpeak(
      'win_whistle',
      'صفارة البداية! أنت بطل رائع يا أسامة!',
      appState.settings.voiceEnabled
    );
    window.setTimeout(() => setCompanionMood('happy'), 1400);
  };

  const awardAndTrack = (
    starsEarned: number,
    updater: (prev: AppState) => AppState
  ) => {
    setAppState((prev) => {
      const updated = updater({
        ...prev,
        stars: prev.stars + starsEarned,
        totalStarsEarned: prev.totalStarsEarned + starsEarned,
      });
      return {
        ...updated,
        unlockedAchievements: evaluateAchievements(updated),
      };
    });
  };

  const handleExploreComplete = (cardId: string, starsEarned: number) => {
    awardAndTrack(starsEarned, (prev) => {
      const completedExploreIds = prev.completedExploreIds.includes(cardId)
        ? prev.completedExploreIds
        : [...prev.completedExploreIds, cardId];
      return {
        ...prev,
        completedExploreIds,
        progress: {
          ...prev.progress,
          explore: computeNextAdaptiveProgress(prev.progress.explore, true),
        },
      };
    });
  };

  const handleGeniusSolved = (starsEarned: number, isCorrect: boolean) => {
    awardAndTrack(starsEarned, (prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        genius: computeNextAdaptiveProgress(prev.progress.genius, isCorrect),
      },
    }));
  };

  const handleMemoryComplete = (starsEarned: number, success: boolean) => {
    awardAndTrack(starsEarned, (prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        memory: computeNextAdaptiveProgress(prev.progress.memory, success),
      },
    }));
  };

  const handleHeartComplete = (scenarioId: string, starsEarned: number) => {
    awardAndTrack(starsEarned, (prev) => {
      const completedHeartIds = prev.completedHeartIds.includes(scenarioId)
        ? prev.completedHeartIds
        : [...prev.completedHeartIds, scenarioId];
      return {
        ...prev,
        completedHeartIds,
        progress: {
          ...prev.progress,
          heart: computeNextAdaptiveProgress(prev.progress.heart, true),
        },
      };
    });
  };

  const handleCreativeSave = (starsEarned: number) => {
    awardAndTrack(starsEarned, (prev) => ({
      ...prev,
      creativeDrawingsCount: prev.creativeDrawingsCount + 1,
      progress: {
        ...prev.progress,
        creative: computeNextAdaptiveProgress(prev.progress.creative, true),
      },
    }));
  };

  const handleMissionComplete = (missionId: string) => {
    const mission = appState.missions.find((m) => m.id === missionId);
    if (!mission || mission.completedToday) return;
    awardAndTrack(mission.stars, (prev) => ({
      ...prev,
      missions: prev.missions.map((m) =>
        m.id === missionId ? { ...m, completedToday: true } : m
      ),
    }));
  };

  const handlePalestineRoadStar = () => {
    awardAndTrack(1, (prev) => prev);
  };

  const handlePalestineTripComplete = (bonusStars: number) => {
    awardAndTrack(bonusStars, (prev) => ({
      ...prev,
      palestineTripsCompleted: (prev.palestineTripsCompleted || 0) + 1,
    }));
  };

  const handleLetterMastered = (letterId: string, coinsEarned: number) => {
    awardAndTrack(coinsEarned, (prev) => {
      const current = prev.masteredLetterIds || [];
      const masteredLetterIds = current.includes(letterId)
        ? current
        : [...current, letterId];
      return {
        ...prev,
        masteredLetterIds,
        progress: {
          ...prev.progress,
          letters: computeNextAdaptiveProgress(prev.progress.letters, true),
        },
      };
    });
  };

  const handleSelectGarageItem = (itemId: string) => {
    const result = unlockOrEquipGarageItem(appState, itemId);
    if (result.status === 'unlocked' || result.status === 'equipped') {
      setAppState({
        ...result.state,
        unlockedAchievements: evaluateAchievements(result.state),
      });
    }
    return result.status;
  };

  const handleBuyCoupon = (rewardId: string) => {
    const result = buyMotivationalCoupon(appState, rewardId);
    if (result.status === 'purchased') {
      setAppState({
        ...result.state,
        unlockedAchievements: evaluateAchievements(result.state),
      });
    }
    return result.status;
  };

  const handleRedeemCoupon = (couponUid: string) => {
    const result = redeemPurchasedCoupon(appState, couponUid);
    if (result.redeemed) {
      setAppState({
        ...result.state,
        unlockedAchievements: evaluateAchievements(result.state),
      });
    }
    return result.redeemed;
  };

  const handleSetSavingsGoal = (targetId: string | null) => {
    setAppState((prev) => setSavingsGoal(prev, targetId));
  };

  const handleAddCustomReward = (title: string, cost: number, emoji: string) => {
    setAppState((prev) => addCustomMotivationalReward(prev, title, cost, emoji));
  };

  const handleDeleteCustomReward = (rewardId: string) => {
    setAppState((prev) => deleteCustomMotivationalReward(prev, rewardId));
  };

  const savingsGoal = getSavingsGoalSummary(appState);

  const toggleVoiceQuick = () => {
    setAppState((prev) => {
      const nextVoice = !prev.settings.voiceEnabled;
      if (!nextVoice) stopAllAudio();
      return {
        ...prev,
        settings: { ...prev.settings, voiceEnabled: nextVoice },
      };
    });
  };

  const remainingSeconds = Math.max(
    0,
    appState.settings.dailyLimitMinutes * 60 - appState.usedSecondsToday
  );
  const remainingMinutes = Math.ceil(remainingSeconds / 60);
  const fuelPercent = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        (remainingSeconds / Math.max(1, appState.settings.dailyLimitMinutes * 60)) * 100
      )
    )
  );

  const navigateTo = (target: AppView) => {
    stopAllAudio();
    setView(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pillars: PillarCardDef[] = [
    {
      id: 'explore',
      title: 'عالم الاستكشاف',
      subtitle: `${appState.completedExploreIds.length} / ١٢ اكتشاف`,
      voiceIntroAudioId: 'pillar_explore',
      voiceIntro: 'عالم الاستكشاف! تعرّف على الحيوانات والفضاء والحواس والفواكه والمهن بالصوت والصورة!',
      icon: 'compass',
      ctaLabel: 'استكشف الآن',
      cardBg: 'from-sky-50/95 via-white to-cyan-50/60',
      iconBg: 'bg-sky-100',
      ctaClass: 'bg-sky-600 text-white',
    },
    {
      id: 'genius',
      title: 'العبقري الصغير',
      subtitle: `مستوى ${appState.progress.genius.level}`,
      voiceIntroAudioId: 'pillar_genius',
      voiceIntro: 'العبقري الصغير! تحديات العد من واحد لعشرة والمقارنات والأنماط الذكية!',
      icon: 'rocket',
      ctaLabel: 'ابدأ التحدي',
      cardBg: 'from-orange-50/95 via-white to-amber-50/60',
      iconBg: 'bg-orange-100',
      ctaClass: 'bg-orange-500 text-white',
    },
    {
      id: 'memory',
      title: 'ملعب الذاكرة',
      subtitle: `مستوى ${appState.progress.memory.level}`,
      voiceIntroAudioId: 'pillar_memory',
      voiceIntro: 'ملعب الذاكرة والتركيز! طابق الصور المتشابهة واكتشف ماذا اختفى!',
      icon: 'football',
      ctaLabel: 'العب الآن',
      cardBg: 'from-emerald-50/95 via-white to-teal-50/60',
      iconBg: 'bg-emerald-100',
      ctaClass: 'bg-emerald-600 text-white',
    },
    {
      id: 'heart',
      title: 'القلب الذكي',
      subtitle: `${appState.completedHeartIds.length} / ١٠ مواقف`,
      voiceIntroAudioId: 'pillar_heart',
      voiceIntro: 'القلب الذكي! نتعلم المشاعر الجميلة والآداب الطيبة مع الأصدقاء وبابا وماما!',
      icon: 'helpFriend',
      ctaLabel: 'تعلّم الآداب',
      cardBg: 'from-rose-50/95 via-white to-pink-50/60',
      iconBg: 'bg-rose-100',
      ctaClass: 'bg-rose-500 text-white',
    },
    {
      id: 'creative',
      title: 'ركن الإبداع',
      subtitle: `${appState.creativeDrawingsCount} لوحة فنية`,
      voiceIntroAudioId: 'pillar_creative',
      voiceIntro: 'ركن الإبداع والتلوين! ارسم بألوانك الجميلة وأختامك الممتعة واربح عملات ذهبية!',
      icon: 'palette',
      ctaLabel: 'ارسم ولون',
      cardBg: 'from-violet-50/95 via-white to-fuchsia-50/60',
      iconBg: 'bg-violet-100',
      ctaClass: 'bg-violet-600 text-white',
    },
    {
      id: 'missions',
      title: 'مهام البطل',
      subtitle: `${appState.missions.filter((m) => m.completedToday).length} / ${appState.missions.length} اليوم`,
      voiceIntroAudioId: 'pillar_missions',
      voiceIntro: 'مهام البطل الحقيقي في البيت! رتّب ألعابك واغسل أسنانك وساعد بابا وماما!',
      icon: 'trophy',
      ctaLabel: 'شاهد المهام',
      cardBg: 'from-amber-50/95 via-white to-yellow-50/60',
      iconBg: 'bg-amber-100',
      ctaClass: 'bg-amber-400 text-stone-950',
    },
  ];

  return (
    <RewardWalletProvider
      value={{
        coins: appState.stars,
        savingsGoal,
        voiceEnabled: appState.settings.voiceEnabled,
        sfxEnabled: appState.settings.sfxEnabled,
      }}
    >
      <div className="min-h-screen bg-[#FBF8F3] text-stone-900 pb-24 lg:pb-10">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FBF8F3]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Zone 1: Brand + Back Button */}
          <div className="flex items-center gap-2 shrink-0">
            {view !== 'home' && (
              <button
                type="button"
                onClick={() => navigateTo('home')}
                aria-label="العودة للرئيسية"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-amber-100 text-amber-900 hover:bg-amber-200 cursor-pointer"
              >
                <ArrowRight className="h-5 w-5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="flex items-center gap-2 font-display text-base sm:text-xl font-black tracking-tight text-stone-900 whitespace-nowrap cursor-pointer"
            >
              <img
                src="/pwa-192x192.png"
                alt=""
                className="h-8 w-8 rounded-full object-cover border-2 border-amber-400 shadow-xs shrink-0"
              />
              <span>البطل أسامة</span>
            </button>
          </div>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-3 xl:gap-4 text-sm font-extrabold text-stone-600"
            aria-label="التنقل الرئيسي"
          >
            {[
              { id: 'home', label: 'الرئيسية' },
              { id: 'letters', label: 'الحروف' },
              { id: 'palestine', label: 'رحلة فلسطين' },
              { id: 'explore', label: 'الاستكشاف' },
              { id: 'genius', label: 'العبقري' },
              { id: 'memory', label: 'الذاكرة' },
              { id: 'heart', label: 'القلب' },
              { id: 'creative', label: 'الإبداع' },
              { id: 'missions', label: 'المهام' },
              { id: 'treasure', label: 'الكنز' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id as AppView)}
                className={`py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  view === item.id
                    ? 'text-amber-700 underline decoration-amber-500 decoration-2 underline-offset-8'
                    : 'hover:text-stone-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Gold Coins + Treasure Quick Button + Voice + Install + Parent Gate */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('treasure')}
              aria-label={`صندوق الكنز - عدد العملات الذهبية ${appState.stars}`}
              data-testid="coin-wallet-btn"
              className="flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-amber-100/85 px-2.5 py-1 text-amber-800 font-display font-black tabular-nums hover:bg-amber-200 cursor-pointer"
            >
              <GoldCoinSVG className="h-6 w-6 shrink-0" />
              <span data-testid="star-count" className="text-base sm:text-lg">
                {appState.stars}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleVoiceQuick}
              aria-label={appState.settings.voiceEnabled ? 'كتم الصوت' : 'تشغيل الصوت'}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-stone-100 text-stone-700 hover:bg-stone-200 cursor-pointer"
            >
              {appState.settings.voiceEnabled ? (
                <Volume2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <VolumeX className="h-5 w-5 text-stone-400" />
              )}
            </button>

            <PWAInstallButton />

            <button
              type="button"
              onClick={() => setParentGateAction('settings')}
              aria-label="إعدادات الأب"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-sky-100 text-sky-800 hover:bg-sky-200 cursor-pointer"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Stage */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 sm:pt-7">
        {view === 'home' && (
          <div className="space-y-7">
            {/* Focal Hero: Osama Standing & Reward Vehicle Companion */}
            <section
              aria-label="البطل أسامة ومركبة الأبطال"
              className="clay-card overflow-hidden bg-gradient-to-br from-sky-50/90 via-[#FFFDF9] to-amber-50/85 p-5 sm:p-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Standing Photo + Interactive Reward Vehicle */}
                <div className="lg:col-span-6 flex flex-col items-center">
                  <div className="flex w-full max-w-[520px] items-center justify-center gap-3 sm:gap-5">
                    <button
                      type="button"
                      onClick={handleWhistleCheer}
                      aria-label="صورة البطل أسامة - اضغط للتشجيع"
                      className="group relative w-[134px] sm:w-[178px] aspect-[5/6] shrink-0 overflow-hidden rounded-[26px] border-4 border-amber-300 bg-amber-100 shadow-lg cursor-pointer transition-transform hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-amber-500"
                    >
                      <img
                        src="/assets/osama-hero-standing.jpg"
                        alt="البطل أسامة"
                        className="h-full w-full object-cover object-top"
                      />
                      <span className="absolute inset-x-2 bottom-2 rounded-xl bg-amber-400/95 px-2 py-1 text-center font-display text-xs sm:text-sm font-black text-stone-950 shadow-sm">
                        البطل أسامة
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleTapCompanion}
                      aria-label="المس سيارة البطل أسامة للتفاعل"
                      className="group relative flex h-[170px] sm:h-[224px] flex-1 min-w-0 items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 rounded-3xl p-1 sm:p-2 transition-transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <OsamaHeroAvatar
                        mode={companionMood === 'cheering' ? 'celebrate' : 'driver'}
                        companion={appState.companion}
                        mood={companionMood}
                        headlightsOn={headlightsOn}
                        className={companionMood === 'cheering' ? 'h-full w-auto mx-auto' : 'w-full h-auto max-h-full'}
                      />
                    </button>
                  </div>
                  <span className="mt-2 text-center text-xs font-extrabold text-stone-500">
                    اضغط على البطل أسامة أو سيارته لتشغيل المحرك وسماع التشجيع!
                  </span>
                </div>

                {/* Speech Bubble, Energy Bar & Treasure CTA */}
                <div className="lg:col-span-6 space-y-5">
                  <motion.div
                    key={bubbleText}
                    initial={{ scale: 0.96, opacity: 0.6 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="clay-surface-warm p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-display text-xl sm:text-2xl font-black text-stone-900 leading-snug">
                        {bubbleText}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const currentPhrase = COMPANION_PHRASES[phraseIdx];
                          void playAudio(currentPhrase.id, currentPhrase.text, true);
                        }}
                        aria-label="استمع للرسالة الترحيبية"
                        className="clay-btn flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full bg-amber-400 text-stone-950 shrink-0 cursor-pointer"
                      >
                        <Volume2 className="h-6 w-6" />
                      </button>
                    </div>
                  </motion.div>

                  {/* Daily Playtime Energy Meter */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-extrabold text-stone-600">
                      <span className="flex items-center gap-1.5">
                        <Fuel className="h-4 w-4 text-emerald-600" />
                        طاقة اللعب اليوم
                      </span>
                      <span className="tabular-nums">
                        {remainingMinutes} دقيقة متبقية
                      </span>
                    </div>
                    <div className="clay-inset h-3.5 w-full overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          fuelPercent > 30 ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${fuelPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Smart Savings Goal Progress Strip */}
                  {savingsGoal && (
                    <button
                      type="button"
                      onClick={() => navigateTo('treasure')}
                      data-testid="home-savings-goal-strip"
                      className="w-full rounded-2xl border border-amber-300/80 bg-amber-50/85 px-3.5 py-2.5 text-right space-y-1.5 hover:bg-amber-100/70 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-stone-800">
                        <span className="truncate">
                          🎯 صندوق الادخار: {savingsGoal.emoji} {savingsGoal.title}
                        </span>
                        <span className="tabular-nums text-amber-800 shrink-0">
                          {savingsGoal.readyToBuy
                            ? 'جاهز للشراء! 🎉'
                            : `${savingsGoal.currentCoins} / ${savingsGoal.cost} 🪙`}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white p-0.5 shadow-inner">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            savingsGoal.readyToBuy ? 'bg-emerald-500' : 'bg-amber-400'
                          }`}
                          style={{ width: `${savingsGoal.progressPct}%` }}
                        />
                      </div>
                    </button>
                  )}

                  {/* Primary Treasure & Cheer Actions */}
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigateTo('treasure')}
                      className="clay-btn flex min-h-[56px] flex-1 items-center justify-center gap-2 bg-amber-400 px-5 py-3 font-display text-base font-black text-stone-950 cursor-pointer whitespace-nowrap"
                    >
                      <Trophy className="h-5 w-5" />
                      <span>
                        صندوق الكنز والمتجر ({appState.unlockedAchievements.length}/{ACHIEVEMENTS.length})
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleWhistleCheer}
                      className="clay-btn flex min-h-[56px] flex-1 items-center justify-center gap-2 bg-emerald-600 px-5 py-3 font-display text-base font-black text-white cursor-pointer whitespace-nowrap"
                    >
                      <GameItemSVG icon="football" className="w-6 h-6" />
                      <span>تشجيع البطل</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 6 Educational Pillars Adventure Map */}
            <section aria-label="أركان جزيرة التعلم الستة">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-2xl font-black text-stone-900">
                    خريطة مغامرات أسامة
                  </h1>
                  <button
                    type="button"
                    onClick={() =>
                      void playAudio(
                        'intro_map',
                        'مرحباً يا أسامة! اختر ركناً من خريطة المغامرات: عالم الاستكشاف، العبقري الصغير، ملعب الذاكرة، القلب الذكي، ركن الإبداع، أو مهام البطل!',
                        true
                      )
                    }
                    aria-label="استمع لأسماء أركان المغامرة"
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-amber-100 text-amber-800 hover:bg-amber-200 cursor-pointer"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                </div>
                <span className="text-sm font-bold text-stone-500">
                  مغامرة القيادة + ٦ أركان تعليمية
                </span>
              </div>

              {/* Featured Flagship Adventure: Osama's Road Trip to Palestine */}
              <motion.article
                whileHover={{ y: -3 }}
                className="clay-card mb-5 overflow-hidden bg-gradient-to-l from-emerald-50 via-[#FFFDF7] to-amber-50/90 border-2 border-emerald-300/85 p-5 sm:p-6"
              >
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4 text-right w-full md:w-auto">
                    <div className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-2.5 text-white shadow-md">
                      {/* Mini Palestine Flag SVG */}
                      <svg viewBox="0 0 90 54" className="w-14 h-9 rounded-md shadow-xs" aria-hidden="true">
                        <rect x="0" y="0" width="90" height="18" fill="#1C1917" />
                        <rect x="0" y="18" width="90" height="18" fill="#FFFFFF" />
                        <rect x="0" y="36" width="90" height="18" fill="#15803D" />
                        <polygon points="0,0 34,27 0,54" fill="#DC2626" />
                      </svg>
                      <span className="mt-1 text-[11px] font-black text-amber-200">القدس 🕌</span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-black text-white">
                          <Flag className="h-3 w-3" />
                          <span>مغامرة قيادة جديدة</span>
                        </span>
                        {appState.palestineTripsCompleted > 0 && (
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-black text-amber-800">
                            مكتملة {appState.palestineTripsCompleted}× 🏅
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
                        رحلة أسامة إلى فلسطين
                      </h2>
                      <p className="text-xs sm:text-sm font-bold text-stone-600">
                        قُد سيارتك عبر الجبال وبساتين الزيتون وبيارات يافا حتى نصل إلى القدس وقبة الصخرة!
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 w-full md:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        void playAudio(
                          'palestine_pillar',
                          'رحلة أسامة إلى فلسطين! قد سيارتك عبر الجبال وبساتين الزيتون وبيارات البرتقال حتى نصل إلى القدس الشريف!',
                          true
                        )
                      }
                      aria-label="استمع لوصف رحلة أسامة إلى فلسطين"
                      className="flex min-h-[54px] min-w-[54px] items-center justify-center rounded-full bg-white text-emerald-700 shadow-sm hover:bg-emerald-50 cursor-pointer shrink-0"
                    >
                      <Volume2 className="h-6 w-6" />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo('palestine')}
                      data-testid="enter-palestine-trip-btn"
                      className="clay-btn flex min-h-[58px] flex-1 md:flex-none items-center justify-center gap-2 bg-emerald-600 px-6 py-3 font-display text-base sm:text-lg font-black text-white cursor-pointer whitespace-nowrap"
                    >
                      <span>انطلق في الرحلة! 🚙</span>
                    </button>
                  </div>
                </div>
              </motion.article>

              {/* Featured Educational Adventure: Alphabet Express Train (28 Arabic Letters) */}
              <motion.article
                whileHover={{ y: -3 }}
                className="clay-card mb-5 overflow-hidden bg-gradient-to-l from-sky-50 via-[#FFFDF7] to-amber-50/90 border-2 border-sky-300/85 p-5 sm:p-6"
              >
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4 text-right w-full md:w-auto">
                    <div className="flex h-20 w-24 sm:h-24 sm:w-28 shrink-0 flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500 to-indigo-600 p-2 text-white shadow-md">
                      <AlphabetPillarTrainSVG className="w-20 h-14" />
                      <span className="mt-0.5 text-[11px] font-black text-amber-200 tabular-nums">
                        {appState.masteredLetterIds?.length ?? 0} / ٢٨ حرفاً
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-600 px-2.5 py-0.5 text-[11px] font-black text-white">
                          <Sparkles className="h-3 w-3" />
                          <span>مهارة جديدة · أ ب ت</span>
                        </span>
                        {(appState.masteredLetterIds?.length ?? 0) > 0 && (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-black text-emerald-800 tabular-nums">
                            أتقنت {appState.masteredLetterIds.length} حرفاً ✓
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
                        قطار الحروف السريع
                      </h2>
                      <p className="text-xs sm:text-sm font-bold text-stone-600">
                        تعلّم الحروف العربية الـ ٢٨ بالقصة والحركات والتخطيط بالإصبع وصيد الكنز!
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 w-full md:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        void playAudio(
                          'pillar_letters',
                          'قطار الحروف السريع! تعلّم الحروف العربية الثمانية والعشرين بالصوت والرسم وصيد الكنز!',
                          true
                        )
                      }
                      aria-label="استمع لوصف قطار الحروف السريع"
                      className="flex min-h-[54px] min-w-[54px] items-center justify-center rounded-full bg-white text-sky-700 shadow-sm hover:bg-sky-50 cursor-pointer shrink-0"
                    >
                      <Volume2 className="h-6 w-6" />
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo('letters')}
                      data-testid="enter-alphabet-train-btn"
                      className="clay-btn flex min-h-[58px] flex-1 md:flex-none items-center justify-center gap-2 bg-sky-600 px-6 py-3 font-display text-base sm:text-lg font-black text-white cursor-pointer whitespace-nowrap"
                    >
                      <span>اركب القطار! 🚂</span>
                    </button>
                  </div>
                </div>
              </motion.article>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {pillars.map((pillar) => (
                  <motion.article
                    key={pillar.id}
                    whileHover={{ y: -4 }}
                    className={`clay-card flex flex-col justify-between gap-3 p-5 bg-gradient-to-b ${pillar.cardBg}`}
                  >
                    {/* Card Header: Progress badge + Audio Intro Button (separate from main button) */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-stone-600 shadow-xs tabular-nums">
                        {pillar.subtitle}
                      </span>
                      <button
                        type="button"
                        onClick={() => void playAudio(pillar.voiceIntroAudioId, pillar.voiceIntro, true)}
                        aria-label={`استمع لوصف ${pillar.title}`}
                        className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-white text-amber-700 shadow-sm hover:bg-amber-50 cursor-pointer"
                      >
                        <Volume2 className="h-5 w-5" />
                      </button>
                    </div>

                    {/* Main Touchable Pillar Entry */}
                    <button
                      type="button"
                      onClick={() => navigateTo(pillar.id)}
                      className="flex flex-1 flex-col items-center justify-between gap-3 text-center cursor-pointer rounded-2xl p-1 focus-visible:outline-2 focus-visible:outline-amber-500"
                    >
                      <div className={`flex h-28 w-28 items-center justify-center rounded-3xl ${pillar.iconBg} p-3 shadow-inner`}>
                        <GameItemSVG icon={pillar.icon} className="w-full h-full" />
                      </div>
                      <h2 className="font-display text-xl font-black text-stone-900">
                        {pillar.title}
                      </h2>
                      <span
                        className={`clay-btn flex min-h-[56px] w-full items-center justify-center px-4 py-2.5 font-display text-base font-black ${pillar.ctaClass}`}
                      >
                        {pillar.ctaLabel}
                      </span>
                    </button>
                  </motion.article>
                ))}
              </div>
            </section>
          </div>
        )}

        {view === 'letters' && (
          <AlphabetTrain
            masteredLetterIds={appState.masteredLetterIds || []}
            level={appState.progress.letters?.level ?? 1}
            voiceEnabled={appState.settings.voiceEnabled}
            sfxEnabled={appState.settings.sfxEnabled}
            onMasterLetter={handleLetterMastered}
          />
        )}

        {view === 'palestine' && (
          <PalestineRoadTrip
            companion={appState.companion}
            voiceEnabled={appState.settings.voiceEnabled}
            sfxEnabled={appState.settings.sfxEnabled}
            onCollectRoadStar={handlePalestineRoadStar}
            onCompleteTrip={handlePalestineTripComplete}
            onGoHome={() => navigateTo('home')}
          />
        )}

        {view === 'explore' && (
          <WhyRoad
            completedExploreIds={appState.completedExploreIds}
            voiceEnabled={appState.settings.voiceEnabled}
            sfxEnabled={appState.settings.sfxEnabled}
            onCompleteCard={handleExploreComplete}
          />
        )}

        {view === 'genius' && (
          <HeroWorkshop
            level={appState.progress.genius.level}
            voiceEnabled={appState.settings.voiceEnabled}
            sfxEnabled={appState.settings.sfxEnabled}
            onSolved={handleGeniusSolved}
          />
        )}

        {view === 'memory' && (
          <MemoryArena
            level={appState.progress.memory.level}
            voiceEnabled={appState.settings.voiceEnabled}
            sfxEnabled={appState.settings.sfxEnabled}
            onCompleteRound={handleMemoryComplete}
          />
        )}

        {view === 'heart' && (
          <SmartHeart
            completedHeartIds={appState.completedHeartIds}
            voiceEnabled={appState.settings.voiceEnabled}
            sfxEnabled={appState.settings.sfxEnabled}
            onCompleteScenario={handleHeartComplete}
          />
        )}

        {view === 'creative' && (
          <CreativeStudio
            drawingsCount={appState.creativeDrawingsCount}
            voiceEnabled={appState.settings.voiceEnabled}
            sfxEnabled={appState.settings.sfxEnabled}
            onSaveDrawing={handleCreativeSave}
          />
        )}

        {view === 'missions' && (
          <RealMissions
            missions={appState.missions}
            voiceEnabled={appState.settings.voiceEnabled}
            sfxEnabled={appState.settings.sfxEnabled}
            onCompleteMission={handleMissionComplete}
          />
        )}

        {view === 'treasure' && (
          <HeroesGarage
            appState={appState}
            voiceEnabled={appState.settings.voiceEnabled}
            sfxEnabled={appState.settings.sfxEnabled}
            onSelectGarageItem={handleSelectGarageItem}
            onBuyCoupon={handleBuyCoupon}
            onRedeemCoupon={handleRedeemCoupon}
            onSetSavingsGoal={handleSetSavingsGoal}
          />
        )}
      </main>

      {/* Mobile & Tablet Fixed Thumb-Zone Bottom Bar (<= 64px height) */}
      <nav
        aria-label="شريط التنقل السفلي"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 border-t border-stone-200 bg-[#FBF8F3]/95 backdrop-blur-md"
      >
        <div className="grid h-full grid-cols-6 items-center">
          {[
            { id: 'home', label: 'الرئيسية', Icon: Home },
            { id: 'explore', label: 'استكشف', Icon: Compass },
            { id: 'genius', label: 'العبقري', Icon: Sparkles },
            { id: 'memory', label: 'الذاكرة', Icon: Brain },
            { id: 'heart', label: 'القلب', Icon: Heart },
            { id: 'creative', label: 'الإبداع', Icon: Palette },
          ].map(({ id, label, Icon }) => {
            const active = view === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigateTo(id as AppView)}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  active ? 'text-amber-600' : 'text-stone-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-extrabold leading-none">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Offline PWA Banner */}
      <OfflineIndicator />

      {/* Anti-Addiction Sleep Mode Overlay */}
      {appState.sleepLocked && (
        <SleepModeOverlay
          companion={appState.companion}
          voiceEnabled={appState.settings.voiceEnabled}
          sfxEnabled={appState.settings.sfxEnabled}
          onRequestParentUnlock={() => setParentGateAction('unlock_sleep')}
        />
      )}

      {/* Parent Gate Verification Modal */}
      <ParentGateModal
        open={parentGateAction !== null}
        title={parentGateAction === 'unlock_sleep' ? 'فتح وضع الراحة' : 'بوابة الأب والأم'}
        onClose={() => setParentGateAction(null)}
        onSuccess={() => {
          const action = parentGateAction;
          setParentGateAction(null);
          if (action === 'settings') {
            setSettingsOpen(true);
          } else if (action === 'unlock_sleep') {
            setAppState((prev) => ({
              ...prev,
              usedSecondsToday: 0,
              sleepLocked: false,
            }));
          }
        }}
      />

      {/* Parent Settings Modal */}
      <ParentSettingsModal
        open={settingsOpen}
        appState={appState}
        syncCode={syncCode}
        syncStatus={syncStatus}
        onCloudSyncLinked={(code, pulledState) => {
          if (pulledState) {
            skipNextCloudPushRef.current = true;
            setAppState(mergeAppState(pulledState));
          }
          setSyncCode(code);
          setSyncStatus('synced');
        }}
        onCloudSyncDisconnect={() => {
          clearSyncCode();
          setSyncCode(null);
          setSyncStatus('local');
        }}
        onClose={() => setSettingsOpen(false)}
        onUpdateLimit={(minutes) =>
          setAppState((prev) => ({
            ...prev,
            settings: { ...prev.settings, dailyLimitMinutes: minutes },
            sleepLocked: prev.usedSecondsToday >= minutes * 60,
          }))
        }
        onToggleVoice={toggleVoiceQuick}
        onToggleSfx={() =>
          setAppState((prev) => ({
            ...prev,
            settings: { ...prev.settings, sfxEnabled: !prev.settings.sfxEnabled },
          }))
        }
        onResetTodayTimer={() => {
          setAppState((prev) => ({
            ...prev,
            usedSecondsToday: 0,
            sleepLocked: false,
          }));
          setSettingsOpen(false);
        }}
        onTriggerSleepNow={() => {
          setSettingsOpen(false);
          setAppState((prev) => ({
            ...prev,
            sleepLocked: true,
          }));
        }}
        onAddCustomReward={handleAddCustomReward}
        onDeleteCustomReward={handleDeleteCustomReward}
      />
      </div>
    </RewardWalletProvider>
  );
}
