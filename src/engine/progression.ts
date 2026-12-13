import {
  AdaptiveProgress,
  AchievementDef,
  AppState,
  DecalId,
  GarageItem,
  HeroMission,
  ParentGateChallenge,
  RoofItemId,
  ShasColorId,
  TireId,
  VehicleTypeId,
} from './types';

export const GARAGE_ITEMS: GarageItem[] = [
  // Vehicles
  { id: 'vehicle-shas', category: 'vehicle', name: 'شاص الصحراء القوي', cost: 0, value: 'shas' },
  { id: 'vehicle-racecar', category: 'vehicle', name: 'سيارة السباق الصاروخية', cost: 12, value: 'racecar' },

  // Paint Colors
  { id: 'color-sand', category: 'color', name: 'رملي صحراوي', cost: 0, value: 'sand', previewHex: '#F5C451' },
  { id: 'color-crimson', category: 'color', name: 'أحمر ناري', cost: 5, value: 'crimson', previewHex: '#EF4444' },
  { id: 'color-sky', category: 'color', name: 'أزرق سماء', cost: 8, value: 'sky', previewHex: '#0EA5E9' },
  { id: 'color-emerald', category: 'color', name: 'أخضر الملعب', cost: 10, value: 'emerald', previewHex: '#10B981' },
  { id: 'color-rally', category: 'color', name: 'برتقالي رالي', cost: 15, value: 'rally', previewHex: '#F97316' },

  // Tires
  { id: 'tire-standard', category: 'tire', name: 'إطارات الطريق', cost: 0, value: 'standard' },
  { id: 'tire-monster', category: 'tire', name: 'إطارات وحوش الصحراء', cost: 8, value: 'monster' },
  { id: 'tire-gold', category: 'tire', name: 'جنوط البطولة الذهبية', cost: 18, value: 'gold' },

  // Decals
  { id: 'decal-none', category: 'decal', name: 'بدون ملصق', cost: 0, value: 'none' },
  { id: 'decal-number10', category: 'decal', name: 'رقم ١٠ الأسطوري', cost: 6, value: 'number10' },
  { id: 'decal-star', category: 'decal', name: 'نجمة الأبطال', cost: 10, value: 'star' },
  { id: 'decal-flame', category: 'decal', name: 'شعلة التيربو', cost: 14, value: 'flame' },

  // Roof & Trophy Rewards
  { id: 'roof-none', category: 'roof', name: 'بدون جائزة فوق السقف', cost: 0, value: 'none' },
  { id: 'roof-football', category: 'roof', name: 'كرة البطولة', cost: 7, value: 'football' },
  { id: 'roof-lightbar', category: 'roof', name: 'كشافات الرالي', cost: 12, value: 'lightbar' },
  { id: 'roof-trophy', category: 'roof', name: 'كأس الذهبي', cost: 20, value: 'trophy' },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-star',
    title: 'نجمة البداية',
    description: 'حصل أسامة على أول نجومه الذهبية',
    icon: 'star',
  },
  {
    id: 'explore-scholar',
    title: 'المستكشف الصغير',
    description: 'اكتشف ٥ معلومات في عالم الاستكشاف',
    icon: 'compass',
  },
  {
    id: 'genius-mind',
    title: 'العبقري الصغير',
    description: 'حل ٦ تحديات في العد والمنطق',
    icon: 'shas',
  },
  {
    id: 'memory-falcon',
    title: 'ذاكرة الصقر',
    description: 'أكمل ٣ جولات في ملعب الذاكرة والتركيز',
    icon: 'brain',
  },
  {
    id: 'smart-heart',
    title: 'القلب الذكي',
    description: 'تعلّم ٤ مواقف في الآداب والمشاعر',
    icon: 'heart',
  },
  {
    id: 'creative-artist',
    title: 'الفنان المبدع',
    description: 'رسم لوحة جميلة في ركن الإبداع',
    icon: 'palette',
  },
  {
    id: 'champion-cup',
    title: 'كأس أسامة الذهبي',
    description: 'جمع ٤٠ نجمة عبر جميع الأركان',
    icon: 'trophy',
  },
  {
    id: 'palestine-hero',
    title: 'وسام بطل فلسطين',
    description: 'أكمل رحلة أسامة إلى فلسطين والقدس الشريف',
    icon: 'flag',
  },
];

export const DEFAULT_MISSIONS: HeroMission[] = [
  {
    id: 'm-toys',
    title: 'ترتيب الألعاب',
    voicePromptAudioId: 'mission_toys',
    voicePrompt: 'يا أسامة البطل، هل رتبت ألعابك في مكانها الجميل؟',
    icon: 'toys',
    stars: 5,
    completedToday: false,
  },
  {
    id: 'm-teeth',
    title: 'غسل الأسنان',
    voicePromptAudioId: 'mission_teeth',
    voicePrompt: 'هل نظفت أسنانك بالفرشاة لتلمع كالنجوم؟',
    icon: 'teeth',
    stars: 5,
    completedToday: false,
  },
  {
    id: 'm-water',
    title: 'شرب الماء',
    voicePromptAudioId: 'mission_water',
    voicePrompt: 'جسم البطل يحتاج للماء النقي! هل شربت كوب ماء الآن؟',
    icon: 'water',
    stars: 4,
    completedToday: false,
  },
  {
    id: 'm-parents',
    title: 'مساعدة ماما وبابا',
    voicePromptAudioId: 'mission_parents',
    voicePrompt: 'الأبطال الحقيقيون يساعدون ماما وبابا بكل حب وسعادة!',
    icon: 'parents',
    stars: 6,
    completedToday: false,
  },
  {
    id: 'm-thanks',
    title: 'قول شكراً بابتسامة',
    voicePromptAudioId: 'mission_thanks',
    voicePrompt: 'هل قلت شكراً لمن قدّم لك شيئاً جميلاً اليوم؟',
    icon: 'thanks',
    stars: 4,
    completedToday: false,
  },
];

export function getTodayDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialAppState(today: string = getTodayDateString()): AppState {
  return {
    childName: 'أسامة',
    stars: 10,
    totalStarsEarned: 10,
    companion: {
      vehicle: 'shas',
      color: 'sand',
      tire: 'standard',
      decal: 'none',
      roof: 'none',
      unlockedIds: [
        'vehicle-shas',
        'color-sand',
        'tire-standard',
        'decal-none',
        'roof-none',
      ],
    },
    progress: {
      explore: { level: 1, streak: 0, misses: 0, completedCount: 0 },
      genius: { level: 1, streak: 0, misses: 0, completedCount: 0 },
      memory: { level: 1, streak: 0, misses: 0, completedCount: 0 },
      heart: { level: 1, streak: 0, misses: 0, completedCount: 0 },
      creative: { level: 1, streak: 0, misses: 0, completedCount: 0 },
    },
    completedExploreIds: [],
    completedHeartIds: [],
    creativeDrawingsCount: 0,
    palestineTripsCompleted: 0,
    missions: DEFAULT_MISSIONS.map((m) => ({ ...m })),
    unlockedAchievements: [],
    settings: {
      dailyLimitMinutes: 20,
      voiceEnabled: true,
      sfxEnabled: true,
    },
    usedSecondsToday: 0,
    lastActiveDate: today,
    sleepLocked: false,
  };
}

export function computeNextAdaptiveProgress(
  current: AdaptiveProgress,
  isCorrect: boolean
): AdaptiveProgress {
  if (isCorrect) {
    const newStreak = current.streak + 1;
    const shouldLevelUp = newStreak >= 2 && current.level < 5;
    return {
      level: shouldLevelUp ? current.level + 1 : current.level,
      streak: shouldLevelUp ? 0 : newStreak,
      misses: 0,
      completedCount: current.completedCount + 1,
    };
  }
  const newMisses = current.misses + 1;
  const shouldLevelDown = newMisses >= 2 && current.level > 1;
  return {
    level: shouldLevelDown ? current.level - 1 : current.level,
    streak: 0,
    misses: shouldLevelDown ? 0 : newMisses,
    completedCount: current.completedCount,
  };
}

export function evaluateAchievements(state: AppState): string[] {
  const unlocked = new Set(state.unlockedAchievements);

  if (state.totalStarsEarned >= 12) {
    unlocked.add('first-star');
  }
  if (state.completedExploreIds.length >= 5) {
    unlocked.add('explore-scholar');
  }
  if (state.progress.genius.completedCount >= 6) {
    unlocked.add('genius-mind');
  }
  if (state.progress.memory.completedCount >= 3) {
    unlocked.add('memory-falcon');
  }
  if (state.completedHeartIds.length >= 4) {
    unlocked.add('smart-heart');
  }
  if (state.creativeDrawingsCount >= 1) {
    unlocked.add('creative-artist');
  }
  if (state.totalStarsEarned >= 40) {
    unlocked.add('champion-cup');
  }
  if ((state.palestineTripsCompleted || 0) >= 1) {
    unlocked.add('palestine-hero');
  }

  return Array.from(unlocked);
}

export function unlockOrEquipGarageItem(
  state: AppState,
  itemId: string
): { state: AppState; status: 'equipped' | 'unlocked' | 'insufficient_stars' | 'not_found' } {
  const item = GARAGE_ITEMS.find((g) => g.id === itemId);
  if (!item) {
    return { state, status: 'not_found' };
  }

  const alreadyUnlocked = state.companion.unlockedIds.includes(item.id);
  if (!alreadyUnlocked && state.stars < item.cost) {
    return { state, status: 'insufficient_stars' };
  }

  const nextStars = alreadyUnlocked ? state.stars : state.stars - item.cost;
  const nextUnlocked = alreadyUnlocked
    ? state.companion.unlockedIds
    : [...state.companion.unlockedIds, item.id];

  const nextCompanion = {
    ...state.companion,
    unlockedIds: nextUnlocked,
  };

  if (item.category === 'vehicle') nextCompanion.vehicle = item.value as VehicleTypeId;
  if (item.category === 'color') nextCompanion.color = item.value as ShasColorId;
  if (item.category === 'tire') nextCompanion.tire = item.value as TireId;
  if (item.category === 'decal') nextCompanion.decal = item.value as DecalId;
  if (item.category === 'roof') nextCompanion.roof = item.value as RoofItemId;

  return {
    state: {
      ...state,
      stars: nextStars,
      companion: nextCompanion,
    },
    status: alreadyUnlocked ? 'equipped' : 'unlocked',
  };
}

export function tickDailyUsage(state: AppState, deltaSeconds: number): AppState {
  const limitSeconds = Math.max(1, state.settings.dailyLimitMinutes) * 60;
  const nextUsed = Math.min(limitSeconds, state.usedSecondsToday + deltaSeconds);
  const reachedLimit = nextUsed >= limitSeconds;

  return {
    ...state,
    usedSecondsToday: nextUsed,
    sleepLocked: state.sleepLocked || reachedLimit,
  };
}

export function resetDailyRollover(state: AppState, today: string): AppState {
  if (state.lastActiveDate === today) {
    return state;
  }
  return {
    ...state,
    lastActiveDate: today,
    usedSecondsToday: 0,
    sleepLocked: false,
    missions: state.missions.map((m) => ({ ...m, completedToday: false })),
  };
}

export function createParentGateChallenge(randomFn: () => number = Math.random): ParentGateChallenge {
  const useMultiply = randomFn() > 0.45;
  if (useMultiply) {
    const a = 3 + Math.floor(randomFn() * 6);
    const b = 2 + Math.floor(randomFn() * 5);
    return {
      a,
      b,
      operator: '×',
      answer: a * b,
      questionText: `كم يساوي ${a} × ${b} ؟`,
    };
  }
  const a = 11 + Math.floor(randomFn() * 14);
  const b = 5 + Math.floor(randomFn() * 9);
  return {
    a,
    b,
    operator: '+',
    answer: a + b,
    questionText: `كم يساوي ${a} + ${b} ؟`,
  };
}

export function verifyParentGateAnswer(
  challenge: ParentGateChallenge,
  rawInput: string
): boolean {
  const trimmed = rawInput.trim();
  if (!trimmed) return false;
  const normalized = trimmed.replace(/[٠-٩]/g, (d) =>
    String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  );
  const parsed = Number(normalized);
  return Number.isInteger(parsed) && parsed === challenge.answer;
}
