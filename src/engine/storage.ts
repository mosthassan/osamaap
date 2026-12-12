import { AppState } from './types';
import {
  createInitialAppState,
  getTodayDateString,
  resetDailyRollover,
} from './progression';

const STORAGE_KEY = 'osama_smart_platform_v2';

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
    const base = createInitialAppState(today);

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
      },
      completedExploreIds: Array.isArray(parsed.completedExploreIds)
        ? parsed.completedExploreIds
        : base.completedExploreIds,
      completedHeartIds: Array.isArray(parsed.completedHeartIds)
        ? parsed.completedHeartIds
        : base.completedHeartIds,
      creativeDrawingsCount:
        typeof parsed.creativeDrawingsCount === 'number'
          ? parsed.creativeDrawingsCount
          : base.creativeDrawingsCount,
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
  } catch {
    return createInitialAppState(today);
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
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

export function saveOsamaAvatar(dataUrl: string): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.setItem(AVATAR_STORAGE_KEY, dataUrl);
    window.dispatchEvent(new Event(AVATAR_CHANGED_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function deleteOsamaAvatar(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(AVATAR_STORAGE_KEY);
    window.dispatchEvent(new Event(AVATAR_CHANGED_EVENT));
  } catch {
    // ignore
  }
}

