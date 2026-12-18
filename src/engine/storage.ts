import { AppState } from './types';
import {
  createInitialAppState,
  getTodayDateString,
  resetDailyRollover,
} from './progression';
import {
  markStateSignatureSynced,
  pushAvatarToCloud,
  pushCustomCarToCloud,
  scheduleFamilyStatePush,
} from './firebase';

const STORAGE_KEY = 'osama_smart_platform_v2';

export function mergeAppState(
  parsed: Partial<AppState> | null | undefined,
  today: string = getTodayDateString()
): AppState {
  const base = createInitialAppState(today);
  if (!parsed || typeof parsed !== 'object') {
    return base;
  }

  const merged: AppState = {
    ...base,
    ...parsed,
    companion: {
      ...base.companion,
      ...(parsed.companion || {}),
      unlockedIds: Array.isArray(parsed.companion?.unlockedIds)
        ? parsed.companion.unlockedIds
        : base.companion.unlockedIds,
    },
    progress: {
      explore: { ...base.progress.explore, ...(parsed.progress?.explore || {}) },
      genius: { ...base.progress.genius, ...(parsed.progress?.genius || {}) },
      memory: { ...base.progress.memory, ...(parsed.progress?.memory || {}) },
      heart: { ...base.progress.heart, ...(parsed.progress?.heart || {}) },
      creative: { ...base.progress.creative, ...(parsed.progress?.creative || {}) },
      letters: { ...base.progress.letters, ...(parsed.progress?.letters || {}) },
    },
    completedExploreIds: Array.isArray(parsed.completedExploreIds)
      ? parsed.completedExploreIds
      : base.completedExploreIds,
    completedHeartIds: Array.isArray(parsed.completedHeartIds)
      ? parsed.completedHeartIds
      : base.completedHeartIds,
    masteredLetterIds: Array.isArray(parsed.masteredLetterIds)
      ? parsed.masteredLetterIds
      : base.masteredLetterIds,
    creativeDrawingsCount:
      typeof parsed.creativeDrawingsCount === 'number'
        ? parsed.creativeDrawingsCount
        : base.creativeDrawingsCount,
    palestineTripsCompleted:
      typeof parsed.palestineTripsCompleted === 'number'
        ? parsed.palestineTripsCompleted
        : base.palestineTripsCompleted,
    savingsGoalId:
      parsed.savingsGoalId === null || typeof parsed.savingsGoalId === 'string'
        ? parsed.savingsGoalId
        : base.savingsGoalId,
    customRewards: Array.isArray(parsed.customRewards)
      ? parsed.customRewards
      : base.customRewards,
    purchasedCoupons: Array.isArray(parsed.purchasedCoupons)
      ? parsed.purchasedCoupons
      : base.purchasedCoupons,
    redeemedCouponsCount:
      typeof parsed.redeemedCouponsCount === 'number'
        ? parsed.redeemedCouponsCount
        : base.redeemedCouponsCount,
    missions:
      Array.isArray(parsed.missions) && parsed.missions.length > 0
        ? parsed.missions
        : base.missions,
    unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
      ? parsed.unlockedAchievements
      : base.unlockedAchievements,
    settings: {
      ...base.settings,
      ...(parsed.settings || {}),
    },
  };

  return resetDailyRollover(merged, today);
}

export function loadAppState(): AppState {
  const today = getTodayDateString();
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialAppState(today);
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialAppState(today);
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return mergeAppState(parsed, today);
  } catch {
    return createInitialAppState(today);
  }
}

export function saveAppState(
  state: AppState,
  options?: { skipCloudSync?: boolean; immediate?: boolean }
): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  if (options?.skipCloudSync) {
    markStateSignatureSynced(state);
  } else {
    scheduleFamilyStatePush(state, Boolean(options?.immediate));
  }
}

export const AVATAR_STORAGE_KEY = 'osama_hero_avatar_v1';
export const AVATAR_CHANGED_EVENT = 'osama-avatar-changed';

export function loadOsamaAvatar(): string | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(AVATAR_STORAGE_KEY);
    return raw && raw.startsWith('data:image/') ? raw : null;
  } catch {
    return null;
  }
}

export function saveOsamaAvatar(
  dataUrl: string,
  options?: { skipCloudSync?: boolean }
): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.setItem(AVATAR_STORAGE_KEY, dataUrl);
    window.dispatchEvent(new Event(AVATAR_CHANGED_EVENT));
    if (!options?.skipCloudSync) {
      void pushAvatarToCloud(dataUrl);
    }
    return true;
  } catch {
    return false;
  }
}

export function deleteOsamaAvatar(options?: { skipCloudSync?: boolean }): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(AVATAR_STORAGE_KEY);
    window.dispatchEvent(new Event(AVATAR_CHANGED_EVENT));
    if (!options?.skipCloudSync) {
      void pushAvatarToCloud(null);
    }
  } catch {
    // ignore
  }
}

export const CUSTOM_CAR_STORAGE_KEY = 'osama_custom_car_v1';
export const CUSTOM_CAR_CHANGED_EVENT = 'osama-custom-car-changed';

export function loadCustomCar(): string | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(CUSTOM_CAR_STORAGE_KEY);
    return raw && raw.startsWith('data:image/') ? raw : null;
  } catch {
    return null;
  }
}

export function saveCustomCar(
  dataUrl: string,
  options?: { skipCloudSync?: boolean }
): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.setItem(CUSTOM_CAR_STORAGE_KEY, dataUrl);
    window.dispatchEvent(new Event(CUSTOM_CAR_CHANGED_EVENT));
    if (!options?.skipCloudSync) {
      void pushCustomCarToCloud(dataUrl);
    }
    return true;
  } catch {
    return false;
  }
}

export function deleteCustomCar(options?: { skipCloudSync?: boolean }): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(CUSTOM_CAR_STORAGE_KEY);
    window.dispatchEvent(new Event(CUSTOM_CAR_CHANGED_EVENT));
    if (!options?.skipCloudSync) {
      void pushCustomCarToCloud(null);
    }
  } catch {
    // ignore
  }
}


