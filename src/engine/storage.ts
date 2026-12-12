import { AppState } from './types';
import {
  createInitialAppState,
  getTodayDateString,
  resetDailyRollover,
} from './progression';

const STORAGE_KEY = 'captain_shas_state_v1';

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
        memory: { ...base.progress.memory, ...(parsed.progress?.memory || {}) },
        workshop: { ...base.progress.workshop, ...(parsed.progress?.workshop || {}) },
        why: { ...base.progress.why, ...(parsed.progress?.why || {}) },
      },
      completedWhyIds: Array.isArray(parsed.completedWhyIds)
        ? parsed.completedWhyIds
        : base.completedWhyIds,
      missions: Array.isArray(parsed.missions) && parsed.missions.length > 0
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
