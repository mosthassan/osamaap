import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  collection,
  deleteDoc,
  doc,
  Firestore,
  getDoc,
  getDocs,
  getFirestore,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  setDoc,
  Unsubscribe,
} from 'firebase/firestore';
import type { AppState } from './types';

export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export type CloudSyncStatus = 'synced' | 'syncing' | 'local' | 'offline';

export interface CloudFamilyDoc {
  state?: Partial<AppState>;
  avatarBase64?: string | null;
  customCarBase64?: string | null;
  updatedAt?: number;
  clientId?: string;
}

export interface CloudVoiceClipDoc {
  audioId: string;
  audioBase64: string;
  mimeType?: string;
  updatedAt?: number;
  clientId?: string;
}

export const SYNC_CODE_STORAGE_KEY = 'osama_cloud_sync_code_v1';
export const SYNC_CODE_REGEX = /^\d{4,6}$/;
// Stay safely below Firestore's 1 MiB (1,048,576 bytes) per-document limit
export const MAX_VOICE_CLIP_BASE64_LENGTH = 900_000;
export const MAX_AVATAR_BASE64_LENGTH = 350_000;
export const MAX_CUSTOM_CAR_BASE64_LENGTH = 350_000;

const ARABIC_DIGIT_MAP: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
};

/**
 * Normalizes a numeric sync code: converts Arabic-Indic digits to ASCII,
 * strips non-digits, and limits length to 6 digits.
 */
export function normalizeSyncCode(raw: string): string {
  const ascii = String(raw || '').replace(/[٠-٩۰-۹]/g, (ch) => ARABIC_DIGIT_MAP[ch] ?? ch);
  return ascii.replace(/\D+/g, '').slice(0, 6);
}

/**
 * Validates that a sync code consists strictly of 4 to 6 ASCII digits.
 */
export function isValidSyncCode(code: string): boolean {
  return SYNC_CODE_REGEX.test(code);
}

// User-provided public Firebase Web App configuration (Spark Plan)
const DEFAULT_FIREBASE_CONFIG: FirebaseEnvConfig = {
  apiKey: 'AIzaSyAI4bgL-mqvKa3nVNZxCVyPvPJX0EIxAgg',
  authDomain: 'osamaap-f2e72.firebaseapp.com',
  projectId: 'osamaap-f2e72',
  storageBucket: 'osamaap-f2e72.firebasestorage.app',
  messagingSenderId: '283855704039',
  appId: '1:283855704039:web:8f1e89ac3b89a573f97742',
};

export function readFirebaseEnvConfig(
  env?: Record<string, string | undefined>
): FirebaseEnvConfig {
  const isExplicitEnv = env !== undefined;
  const source =
    env ??
    ((typeof import.meta !== 'undefined'
      ? (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      : undefined) ||
      {});

  const envConfig: FirebaseEnvConfig = {
    apiKey: (source.VITE_FIREBASE_API_KEY || '').trim(),
    authDomain: (source.VITE_FIREBASE_AUTH_DOMAIN || '').trim(),
    projectId: (source.VITE_FIREBASE_PROJECT_ID || '').trim(),
    storageBucket: (source.VITE_FIREBASE_STORAGE_BUCKET || '').trim(),
    messagingSenderId: (source.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim(),
    appId: (source.VITE_FIREBASE_APP_ID || '').trim(),
  };

  if (isExplicitEnv || hasRequiredFirebaseConfig(envConfig)) {
    return envConfig;
  }

  return DEFAULT_FIREBASE_CONFIG;
}

export function hasRequiredFirebaseConfig(config: FirebaseEnvConfig): boolean {
  return Boolean(config.apiKey && config.projectId && config.appId);
}

export function isFirebaseConfigured(): boolean {
  return hasRequiredFirebaseConfig(readFirebaseEnvConfig());
}

// Per-tab client identifier so we skip echoing our own snapshot writes
const CLIENT_ID = `dev_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;

let cachedApp: FirebaseApp | null = null;
let cachedDb: Firestore | null = null;
let initAttempted = false;

export function getCloudDb(): Firestore | null {
  if (cachedDb) return cachedDb;
  if (initAttempted) return null;
  initAttempted = true;

  const config = readFirebaseEnvConfig();
  if (!hasRequiredFirebaseConfig(config)) {
    return null;
  }

  try {
    const existingApps = getApps();
    cachedApp = existingApps.length > 0 ? existingApps[0] : initializeApp(config);

    try {
      cachedDb = initializeFirestore(cachedApp, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    } catch {
      try {
        cachedDb = initializeFirestore(cachedApp, {
          localCache: persistentLocalCache(),
        });
      } catch {
        cachedDb = getFirestore(cachedApp);
      }
    }

    return cachedDb;
  } catch (err) {
    console.warn('[SmartSync] Firebase initialization skipped, running local-only:', err);
    return null;
  }
}

// ============================================================================
// Sync Code Local Persistence
// ============================================================================

export function loadSyncCode(): string | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(SYNC_CODE_STORAGE_KEY);
    if (!raw) return null;
    const normalized = normalizeSyncCode(raw);
    return isValidSyncCode(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

export function saveSyncCode(code: string): boolean {
  const normalized = normalizeSyncCode(code);
  if (!isValidSyncCode(normalized)) return false;
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.setItem(SYNC_CODE_STORAGE_KEY, normalized);
    return true;
  } catch {
    return false;
  }
}

export function clearSyncCode(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(SYNC_CODE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

// ============================================================================
// Compact Payload Encoding Helpers (Blob <-> Base64 Data URL)
// ============================================================================

export function blobToBase64DataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    if (typeof FileReader !== 'undefined') {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to encode blob'));
        }
      };
      reader.onerror = () => reject(reader.error || new Error('FileReader error'));
      reader.readAsDataURL(blob);
      return;
    }

    // Node.js fallback for unit testing
    blob
      .arrayBuffer()
      .then((buf) => {
        const bytes = new Uint8Array(buf);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const mime = blob.type || 'audio/webm';
        const base64 =
          typeof btoa === 'function'
            ? btoa(binary)
            : Buffer.from(bytes).toString('base64');
        resolve(`data:${mime};base64,${base64}`);
      })
      .catch(reject);
  });
}

export function base64DataUrlToBlob(dataUrl: string, fallbackMime = 'audio/webm'): Blob | null {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  try {
    const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
    const mime = match ? match[1] : fallbackMime;
    const base64Data = match ? match[2] : dataUrl;

    let bytes: Uint8Array<ArrayBuffer>;
    if (typeof atob === 'function') {
      const binary = atob(base64Data);
      bytes = new Uint8Array(new ArrayBuffer(binary.length));
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
    } else {
      const buf = Buffer.from(base64Data, 'base64');
      bytes = new Uint8Array(new ArrayBuffer(buf.length));
      bytes.set(buf);
    }

    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
}

// ============================================================================
// Meaningful State Signature (prevents 5-second timer ticks from spamming writes)
// ============================================================================

export function buildStateSyncSignature(state: AppState): string {
  return JSON.stringify({
    childName: state.childName,
    stars: state.stars,
    totalStarsEarned: state.totalStarsEarned,
    companion: state.companion,
    progress: state.progress,
    completedExploreIds: state.completedExploreIds,
    completedHeartIds: state.completedHeartIds,
    masteredLetterIds: state.masteredLetterIds || [],
    creativeDrawingsCount: state.creativeDrawingsCount,
    palestineTripsCompleted: state.palestineTripsCompleted || 0,
    savingsGoalId: state.savingsGoalId ?? null,
    customRewards: state.customRewards || [],
    purchasedCoupons: state.purchasedCoupons || [],
    redeemedCouponsCount: state.redeemedCouponsCount || 0,
    missions: state.missions,
    unlockedAchievements: state.unlockedAchievements,
    settings: state.settings,
    usedMinutesBucket: Math.floor((state.usedSecondsToday || 0) / 60),
    lastActiveDate: state.lastActiveDate,
    sleepLocked: state.sleepLocked,
  });
}

let pendingStateTimer: number | null = null;
let lastSyncedSignature: string | null = null;

export function markStateSignatureSynced(state: AppState): void {
  lastSyncedSignature = buildStateSyncSignature(state);
}

/**
 * Schedules a debounced background push of AppState to `families/{syncCode}`.
 * Skips no-op updates (such as 5-second timer ticks within the same minute).
 */
export function scheduleFamilyStatePush(state: AppState, immediate = false): void {
  const syncCode = loadSyncCode();
  if (!syncCode) return;
  const db = getCloudDb();
  if (!db) return;

  const signature = buildStateSyncSignature(state);
  if (!immediate && signature === lastSyncedSignature) {
    return;
  }

  const performPush = async () => {
    const activeCode = loadSyncCode();
    if (!activeCode) return;
    const activeDb = getCloudDb();
    if (!activeDb) return;

    try {
      lastSyncedSignature = signature;
      const familyRef = doc(activeDb, 'families', activeCode);
      await setDoc(
        familyRef,
        {
          state,
          updatedAt: Date.now(),
          clientId: CLIENT_ID,
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('[SmartSync] Background state push deferred:', err);
    }
  };

  if (typeof window === 'undefined') {
    void performPush();
    return;
  }

  if (pendingStateTimer !== null) {
    window.clearTimeout(pendingStateTimer);
    pendingStateTimer = null;
  }

  if (immediate) {
    void performPush();
  } else {
    pendingStateTimer = window.setTimeout(() => {
      pendingStateTimer = null;
      void performPush();
    }, 1000);
  }
}

export async function pushAvatarToCloud(avatarBase64: string | null): Promise<boolean> {
  const syncCode = loadSyncCode();
  if (!syncCode) return false;
  const db = getCloudDb();
  if (!db) return false;

  if (avatarBase64 && avatarBase64.length > MAX_AVATAR_BASE64_LENGTH) {
    console.warn('[SmartSync] Avatar exceeds compact cloud limit, skipping upload.');
    return false;
  }

  try {
    const familyRef = doc(db, 'families', syncCode);
    await setDoc(
      familyRef,
      {
        avatarBase64,
        updatedAt: Date.now(),
        clientId: CLIENT_ID,
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn('[SmartSync] Background avatar push failed:', err);
    return false;
  }
}

export async function pushCustomCarToCloud(customCarBase64: string | null): Promise<boolean> {
  const syncCode = loadSyncCode();
  if (!syncCode) return false;
  const db = getCloudDb();
  if (!db) return false;

  if (customCarBase64 && customCarBase64.length > MAX_CUSTOM_CAR_BASE64_LENGTH) {
    console.warn('[SmartSync] Custom car image exceeds compact cloud limit, skipping upload.');
    return false;
  }

  try {
    const familyRef = doc(db, 'families', syncCode);
    await setDoc(
      familyRef,
      {
        customCarBase64,
        updatedAt: Date.now(),
        clientId: CLIENT_ID,
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn('[SmartSync] Background custom car push failed:', err);
    return false;
  }
}

export async function pushVoiceClipToCloud(audioId: string, blob: Blob): Promise<boolean> {
  const syncCode = loadSyncCode();
  if (!syncCode || !audioId) return false;
  const db = getCloudDb();
  if (!db) return false;

  try {
    const audioBase64 = await blobToBase64DataUrl(blob);
    if (audioBase64.length > MAX_VOICE_CLIP_BASE64_LENGTH) {
      console.warn(
        `[SmartSync] Voice clip "${audioId}" is too large (${audioBase64.length} chars) for Firestore 1MB limit.`
      );
      return false;
    }

    const clipRef = doc(db, 'families', syncCode, 'voiceClips', audioId);
    await setDoc(clipRef, {
      audioId,
      audioBase64,
      mimeType: blob.type || 'audio/webm',
      updatedAt: Date.now(),
      clientId: CLIENT_ID,
    });
    return true;
  } catch (err) {
    console.warn(`[SmartSync] Background voice clip push failed for "${audioId}":`, err);
    return false;
  }
}

export async function deleteVoiceClipFromCloud(audioId: string): Promise<boolean> {
  const syncCode = loadSyncCode();
  if (!syncCode || !audioId) return false;
  const db = getCloudDb();
  if (!db) return false;

  try {
    const clipRef = doc(db, 'families', syncCode, 'voiceClips', audioId);
    await deleteDoc(clipRef);
    return true;
  } catch (err) {
    console.warn(`[SmartSync] Background voice clip delete failed for "${audioId}":`, err);
    return false;
  }
}

// ============================================================================
// Initial Link & Bi-Directional Sync Workflow
// ============================================================================

export interface LinkFamilyResult {
  ok: boolean;
  mode?: 'pulled' | 'pushed';
  syncCode?: string;
  pulledState?: Partial<AppState>;
  pulledAvatar?: string | null;
  hasPulledAvatarField?: boolean;
  pulledCustomCar?: string | null;
  hasPulledCustomCarField?: boolean;
  pulledVoiceClips?: Array<{ audioId: string; blob: Blob }>;
  pushedVoiceClipsCount?: number;
  error?: string;
}

export async function linkAndSyncFamily(params: {
  rawCode: string;
  localState: AppState;
  localAvatar: string | null;
  localCustomCar?: string | null;
  localVoiceClips: Array<{ audioId: string; blob: Blob }>;
}): Promise<LinkFamilyResult> {
  const syncCode = normalizeSyncCode(params.rawCode);
  if (!isValidSyncCode(syncCode)) {
    return {
      ok: false,
      error: 'يرجى إدخال رمز رقمي صحيح مكوّن من ٤ إلى ٦ أرقام (مثلاً: 2026).',
    };
  }

  const db = getCloudDb();
  if (!db) {
    return {
      ok: false,
      error:
        'إعدادات السحابة (Firebase) غير مضافة في متغيرات البيئة بعد. التطبيق يعمل حالياً في الوضع المحلي فقط بدون أخطاء.',
    };
  }

  try {
    const familyRef = doc(db, 'families', syncCode);
    const snap = await getDoc(familyRef);

    if (snap.exists()) {
      const data = snap.data() as CloudFamilyDoc;

      // Pull all voice clips from subcollection
      const clipsCol = collection(db, 'families', syncCode, 'voiceClips');
      const clipsSnap = await getDocs(clipsCol);
      const pulledVoiceClips: Array<{ audioId: string; blob: Blob }> = [];

      clipsSnap.forEach((clipDoc) => {
        const clipData = clipDoc.data() as Partial<CloudVoiceClipDoc>;
        if (clipData.audioBase64) {
          const blob = base64DataUrlToBlob(
            clipData.audioBase64,
            clipData.mimeType || 'audio/webm'
          );
          if (blob && blob.size > 0) {
            pulledVoiceClips.push({
              audioId: clipData.audioId || clipDoc.id,
              blob,
            });
          }
        }
      });

      saveSyncCode(syncCode);
      return {
        ok: true,
        mode: 'pulled',
        syncCode,
        pulledState: data.state,
        pulledAvatar: data.avatarBase64 ?? null,
        hasPulledAvatarField: Object.prototype.hasOwnProperty.call(data, 'avatarBase64'),
        pulledCustomCar: data.customCarBase64 ?? null,
        hasPulledCustomCarField: Object.prototype.hasOwnProperty.call(data, 'customCarBase64'),
        pulledVoiceClips,
      };
    }

    // New sync code: upload current device data + avatar + custom car + local Dad clips
    const safeAvatar =
      params.localAvatar && params.localAvatar.length <= MAX_AVATAR_BASE64_LENGTH
        ? params.localAvatar
        : null;
    const safeCustomCar =
      params.localCustomCar && params.localCustomCar.length <= MAX_CUSTOM_CAR_BASE64_LENGTH
        ? params.localCustomCar
        : null;

    await setDoc(familyRef, {
      state: params.localState,
      avatarBase64: safeAvatar,
      customCarBase64: safeCustomCar,
      updatedAt: Date.now(),
      clientId: CLIENT_ID,
    });

    markStateSignatureSynced(params.localState);
    saveSyncCode(syncCode);

    let pushedVoiceClipsCount = 0;
    for (const clip of params.localVoiceClips) {
      const pushed = await pushVoiceClipToCloud(clip.audioId, clip.blob);
      if (pushed) pushedVoiceClipsCount += 1;
    }

    return {
      ok: true,
      mode: 'pushed',
      syncCode,
      pushedVoiceClipsCount,
    };
  } catch (err) {
    console.warn('[SmartSync] Failed to link family code:', err);
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code.includes('permission-denied')) {
      return {
        ok: false,
        error:
          'تم رفض الصلاحية من Firestore. يرجى التأكد من تفعيل قواعد السماح لمسار families/{syncCode} في لوحة Firebase Console ثم إعادة المحاولة.',
      };
    }
    return {
      ok: false,
      error:
        'تعذّر الاتصال بالسحابة حالياً. تأكد من الاتصال بالإنترنت ومن تفعيل Cloud Firestore في مشروع Firebase ثم حاول مجدداً.',
    };
  }
}

// ============================================================================
// Real-Time Firestore Listeners (`onSnapshot`)
// ============================================================================

export interface FamilySyncCallbacks {
  onRemoteState: (remoteState: Partial<AppState>) => void;
  onRemoteAvatar: (avatarBase64: string | null) => void;
  onRemoteCustomCar?: (customCarBase64: string | null) => void;
  onRemoteVoiceClipUpsert: (audioId: string, blob: Blob) => void;
  onRemoteVoiceClipRemove: (audioId: string) => void;
  onStatusChange: (status: CloudSyncStatus) => void;
}

export function subscribeToFamilySync(
  syncCode: string,
  callbacks: FamilySyncCallbacks
): Unsubscribe {
  const normalized = normalizeSyncCode(syncCode);
  const db = getCloudDb();
  if (!db || !isValidSyncCode(normalized)) {
    callbacks.onStatusChange('local');
    return () => {};
  }

  callbacks.onStatusChange('syncing');

  const familyRef = doc(db, 'families', normalized);
  const unsubFamily = onSnapshot(
    familyRef,
    (snapshot) => {
      const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;
      callbacks.onStatusChange(isOnline ? 'synced' : 'offline');

      if (!snapshot.exists()) return;
      const data = snapshot.data() as CloudFamilyDoc;

      // Ignore local echo from the same browser tab
      if (data.clientId === CLIENT_ID) return;

      if (data.state && typeof data.state === 'object') {
        callbacks.onRemoteState(data.state);
      }

      if (Object.prototype.hasOwnProperty.call(data, 'avatarBase64')) {
        callbacks.onRemoteAvatar(data.avatarBase64 ?? null);
      }

      if (
        callbacks.onRemoteCustomCar &&
        Object.prototype.hasOwnProperty.call(data, 'customCarBase64')
      ) {
        callbacks.onRemoteCustomCar(data.customCarBase64 ?? null);
      }
    },
    (err) => {
      console.warn('[SmartSync] Family listener error:', err);
      callbacks.onStatusChange(
        typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'local'
      );
    }
  );

  const clipsCol = collection(db, 'families', normalized, 'voiceClips');
  const unsubClips = onSnapshot(
    clipsCol,
    (querySnap) => {
      querySnap.docChanges().forEach((change) => {
        const clipData = change.doc.data() as Partial<CloudVoiceClipDoc>;
        if (clipData.clientId === CLIENT_ID) return;

        const audioId = clipData.audioId || change.doc.id;
        if (change.type === 'removed') {
          callbacks.onRemoteVoiceClipRemove(audioId);
          return;
        }

        if (clipData.audioBase64) {
          const blob = base64DataUrlToBlob(
            clipData.audioBase64,
            clipData.mimeType || 'audio/webm'
          );
          if (blob && blob.size > 0) {
            callbacks.onRemoteVoiceClipUpsert(audioId, blob);
          }
        }
      });
    },
    (err) => {
      console.warn('[SmartSync] Voice clips listener error:', err);
    }
  );

  return () => {
    unsubFamily();
    unsubClips();
  };
}
