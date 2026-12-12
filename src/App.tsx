import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Brain,
  Car,
  Compass,
  Fuel,
  HeartHandshake,
  Home,
  Settings,
  Star,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import {
  computeNextAdaptiveProgress,
  evaluateAchievements,
  tickDailyUsage,
  unlockOrEquipGarageItem,
} from './engine/progression';
import { loadAppState, saveAppState } from './engine/storage';
import { AppState, AppView, ShasMood } from './engine/types';
import { playSound, speakArabic, stopSpeech } from './engine/audio';
import { CaptainShasSVG, GameItemSVG } from './components/ShasGraphics';
import { MemoryArena } from './components/MemoryArena';
import { HeroWorkshop } from './components/HeroWorkshop';
import { WhyRoad } from './components/WhyRoad';
import { RealMissions } from './components/RealMissions';
import { HeroesGarage } from './components/HeroesGarage';
import { ParentGateModal } from './components/ParentGateModal';
import { ParentSettingsModal } from './components/ParentSettingsModal';
import { SleepModeOverlay } from './components/SleepModeOverlay';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallBanner';

const COMPANION_PHRASES = [
  'أهلاً يا بطل! أنا كابتن شاص، هيا نلعب ونتعلم معاً!',
  'محركي جاهز للمغامرة! ماذا سنستكشف اليوم؟',
  'هدف رائع! ذكاؤك يجعلنا نفوز دائماً بالكأس!',
  'هل أنت مستعد لتحدي الذاكرة في الملعب؟',
  'أبطال الكرة والشاص يحبون التفكير والنظام!',
];

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState());
  const [view, setView] = useState<AppView>('home');
  const [companionMood, setCompanionMood] = useState<ShasMood>('happy');
  const [headlightsOn, setHeadlightsOn] = useState(false);
  const [bubbleText, setBubbleText] = useState<string>(COMPANION_PHRASES[0]);
  const [phraseIdx, setPhraseIdx] = useState(0);

  // Parent Gate & Settings modals
  const [parentGateAction, setParentGateAction] = useState<'settings' | 'unlock_sleep' | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Persist every state change to localStorage
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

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
    const line = COMPANION_PHRASES[nextIdx];
    setPhraseIdx(nextIdx);
    setBubbleText(line);
    setCompanionMood('excited');
    setHeadlightsOn(true);
    playSound('engine', appState.settings.sfxEnabled);
    speakArabic(line, appState.settings.voiceEnabled);

    window.setTimeout(() => {
      setCompanionMood('happy');
      setHeadlightsOn(false);
    }, 1600);
  };

  const handleWhistleCheer = () => {
    playSound('whistle', appState.settings.sfxEnabled);
    window.setTimeout(() => playSound('kick', appState.settings.sfxEnabled), 350);
    setCompanionMood('cheering');
    setBubbleText('صفارة البداية! هيا نحو الفوز!');
    speakArabic('صفارة البداية! هيا نحو الفوز يا بطل!', appState.settings.voiceEnabled);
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

  const handleMemoryComplete = (starsEarned: number, success: boolean) => {
    awardAndTrack(starsEarned, (prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        memory: computeNextAdaptiveProgress(prev.progress.memory, success),
      },
    }));
  };

  const handleWorkshopSolved = (starsEarned: number, isCorrect: boolean) => {
    awardAndTrack(starsEarned, (prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        workshop: computeNextAdaptiveProgress(prev.progress.workshop, isCorrect),
      },
    }));
  };

  const handleWhyComplete = (cardId: string, starsEarned: number) => {
    awardAndTrack(starsEarned, (prev) => {
      const completedWhyIds = prev.completedWhyIds.includes(cardId)
        ? prev.completedWhyIds
        : [...prev.completedWhyIds, cardId];
      return {
        ...prev,
        completedWhyIds,
        progress: {
          ...prev.progress,
          why: computeNextAdaptiveProgress(prev.progress.why, true),
        },
      };
    });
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

  const toggleVoiceQuick = () => {
    setAppState((prev) => {
      const nextVoice = !prev.settings.voiceEnabled;
      if (!nextVoice) stopSpeech();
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
    setView(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FBF8F3] text-stone-900 pb-24 md:pb-10">
      {/* Compact Sticky Top Bar (3 Zones) */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FBF8F3]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Zone 1: Brand + Back Button when in sub-view */}
          <div className="flex items-center gap-2.5 shrink-0">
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
              className="font-display text-lg sm:text-xl font-black tracking-tight text-stone-900 whitespace-nowrap cursor-pointer"
            >
              كابتن شاص
            </button>
          </div>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-5 text-sm font-extrabold text-stone-600" aria-label="التنقل الرئيسي">
            {[
              { id: 'home', label: 'الرئيسية' },
              { id: 'memory', label: 'الذاكرة' },
              { id: 'workshop', label: 'الورشة' },
              { id: 'why', label: 'لماذا؟' },
              { id: 'missions', label: 'المهام' },
              { id: 'garage', label: 'الجراج' },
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

          {/* Zone 3: Stars + Voice Toggle + Install + Parent Gate */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 text-amber-700 font-display font-black tabular-nums"
              aria-label={`عدد النجوم: ${appState.stars}`}
            >
              <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
              <span data-testid="star-count" className="text-lg">
                {appState.stars}
              </span>
            </div>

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
            {/* Focal Hero: Interactive Captain Shas Companion Stage */}
            <section
              aria-label="رفيقك كابتن شاص"
              className="clay-card overflow-hidden bg-gradient-to-br from-amber-50 via-[#FFFDF9] to-emerald-50/70 p-5 sm:p-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Interactive Shas Vehicle */}
                <div className="lg:col-span-6 flex flex-col items-center">
                  <button
                    type="button"
                    onClick={handleTapCompanion}
                    aria-label="المس كابتن شاص للتفاعل"
                    className="group relative w-full max-w-[360px] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 rounded-3xl p-2 transition-transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <CaptainShasSVG
                      companion={appState.companion}
                      mood={companionMood}
                      headlightsOn={headlightsOn}
                    />
                  </button>
                  <span className="mt-1 text-xs font-extrabold text-stone-500">
                    اضغط على شاص لتشغيل المحرك!
                  </span>
                </div>

                {/* Speech Bubble, Fuel Timer & Companion Actions */}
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
                        onClick={() => speakArabic(bubbleText, true)}
                        aria-label="استمع لحديث شاص"
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-amber-400 text-stone-950 shrink-0 cursor-pointer"
                      >
                        <Volume2 className="h-5 w-5" />
                      </button>
                    </div>
                  </motion.div>

                  {/* Fuel / Playtime Meter */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-extrabold text-stone-600">
                      <span className="flex items-center gap-1.5">
                        <Fuel className="h-4 w-4 text-emerald-600" />
                        طاقة شاص اليوم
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

                  {/* Primary Companion Controls */}
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigateTo('garage')}
                      className="clay-btn flex min-h-[50px] flex-1 items-center justify-center gap-2 bg-amber-400 px-5 py-3 font-display text-base font-black text-stone-950 cursor-pointer whitespace-nowrap"
                    >
                      <Car className="h-5 w-5" />
                      <span>جراج الأبطال</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleWhistleCheer}
                      className="clay-btn flex min-h-[50px] flex-1 items-center justify-center gap-2 bg-emerald-600 px-5 py-3 font-display text-base font-black text-white cursor-pointer whitespace-nowrap"
                    >
                      <GameItemSVG icon="football" className="w-6 h-6" />
                      <span>صفارة الملعب</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 4 Educational Pillars Grid */}
            <section aria-label="أركان اللعب والتعلم">
              <div className="mb-4 flex items-center justify-between">
                <h1 className="font-display text-2xl font-black text-stone-900">
                  اختر مغامرتك الآن!
                </h1>
                <span className="text-sm font-bold text-stone-500">
                  ٤ أركان ذكية للبطل
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {/* 1. Memory Stadium */}
                <motion.button
                  type="button"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigateTo('memory')}
                  className="clay-card flex flex-col items-center justify-between gap-4 p-6 text-center bg-gradient-to-b from-emerald-50/80 to-white cursor-pointer"
                >
                  <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-emerald-100 p-3">
                    <GameItemSVG icon="football" className="w-full h-full" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-black text-stone-900">
                      ملعب الذاكرة
                    </h2>
                    <p className="mt-1 text-sm font-bold text-stone-500">
                      بطاقات وأضواء · مستوى {appState.progress.memory.level}
                    </p>
                  </div>
                  <span className="clay-btn w-full bg-emerald-600 py-2.5 font-display text-sm font-black text-white">
                    العب الآن
                  </span>
                </motion.button>

                {/* 2. Hero Workshop */}
                <motion.button
                  type="button"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigateTo('workshop')}
                  className="clay-card flex flex-col items-center justify-between gap-4 p-6 text-center bg-gradient-to-b from-orange-50/80 to-white cursor-pointer"
                >
                  <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-orange-100 p-3">
                    <GameItemSVG icon="shas" className="w-full h-full" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-black text-stone-900">
                      ورشة الأبطال
                    </h2>
                    <p className="mt-1 text-sm font-bold text-stone-500">
                      الذكاء والمنطق · مستوى {appState.progress.workshop.level}
                    </p>
                  </div>
                  <span className="clay-btn w-full bg-orange-500 py-2.5 font-display text-sm font-black text-white">
                    ابدأ الألغاز
                  </span>
                </motion.button>

                {/* 3. Why Road */}
                <motion.button
                  type="button"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigateTo('why')}
                  className="clay-card flex flex-col items-center justify-between gap-4 p-6 text-center bg-gradient-to-b from-sky-50/80 to-white cursor-pointer"
                >
                  <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-sky-100 p-3">
                    <GameItemSVG icon="compass" className="w-full h-full" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-black text-stone-900">
                      طريق &quot;لماذا؟&quot;
                    </h2>
                    <p className="mt-1 text-sm font-bold text-stone-500 tabular-nums">
                      اكتشفت {appState.completedWhyIds.length} / 5 أسرار
                    </p>
                  </div>
                  <span className="clay-btn w-full bg-sky-600 py-2.5 font-display text-sm font-black text-white">
                    استكشف
                  </span>
                </motion.button>

                {/* 4. Real Hero Missions */}
                <motion.button
                  type="button"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigateTo('missions')}
                  className="clay-card flex flex-col items-center justify-between gap-4 p-6 text-center bg-gradient-to-b from-amber-50/90 to-white cursor-pointer"
                >
                  <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-amber-100 p-3">
                    <GameItemSVG icon="trophy" className="w-full h-full" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-black text-stone-900">
                      مهام البطل
                    </h2>
                    <p className="mt-1 text-sm font-bold text-stone-500 tabular-nums">
                      أنجزت {appState.missions.filter((m) => m.completedToday).length} / {appState.missions.length} اليوم
                    </p>
                  </div>
                  <span className="clay-btn w-full bg-amber-400 py-2.5 font-display text-sm font-black text-stone-950">
                    شاهد المهام
                  </span>
                </motion.button>
              </div>
            </section>
          </div>
        )}

        {view === 'memory' && (
          <MemoryArena
            level={appState.progress.memory.level}
            voiceEnabled={appState.settings.voiceEnabled}
            sfxEnabled={appState.settings.sfxEnabled}
            onCompleteRound={handleMemoryComplete}
          />
        )}

        {view === 'workshop' && (
          <HeroWorkshop
            level={appState.progress.workshop.level}
            voiceEnabled={appState.settings.voiceEnabled}
            sfxEnabled={appState.settings.sfxEnabled}
            onSolved={handleWorkshopSolved}
          />
        )}

        {view === 'why' && (
          <WhyRoad
            completedWhyIds={appState.completedWhyIds}
            voiceEnabled={appState.settings.voiceEnabled}
            sfxEnabled={appState.settings.sfxEnabled}
            onCompleteCard={handleWhyComplete}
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

        {view === 'garage' && (
          <HeroesGarage
            stars={appState.stars}
            companion={appState.companion}
            unlockedAchievements={appState.unlockedAchievements}
            voiceEnabled={appState.settings.voiceEnabled}
            sfxEnabled={appState.settings.sfxEnabled}
            onSelectGarageItem={handleSelectGarageItem}
          />
        )}
      </main>

      {/* Mobile Fixed Thumb-Zone Bottom Bar (<= 64px height) */}
      <nav
        aria-label="شريط التنقل السفلي"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 border-t border-stone-200 bg-[#FBF8F3]/95 backdrop-blur-md"
      >
        <div className="grid h-full grid-cols-5 items-center">
          {[
            { id: 'home', label: 'الرئيسية', Icon: Home },
            { id: 'memory', label: 'الذاكرة', Icon: Brain },
            { id: 'workshop', label: 'الورشة', Icon: Wrench },
            { id: 'why', label: 'لماذا؟', Icon: Compass },
            { id: 'missions', label: 'المهام', Icon: HeartHandshake },
          ].map(({ id, label, Icon }) => {
            const active = view === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigateTo(id as AppView)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 cursor-pointer ${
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
      />
    </div>
  );
}
