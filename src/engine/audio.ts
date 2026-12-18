import { deleteVoiceClipFromCloud, pushVoiceClipToCloud } from './firebase';

export type SoundEffectType =
  | 'engine'
  | 'horn'
  | 'whistle'
  | 'train_whistle'
  | 'kick'
  | 'chime'
  | 'coin_drop'
  | 'chest_open'
  | 'error'
  | 'fanfare'
  | 'stamp'
  | 'sleep';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    try {
      audioCtx = new AudioContextClass();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSound(type: SoundEffectType, enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  try {
    if (type === 'kick' || type === 'stamp') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(type === 'stamp' ? 320 : 170, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'stamp' ? 540 : 42, now + 0.14);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
      return;
    }

    if (type === 'engine') {
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      sub.type = 'triangle';
      osc.frequency.setValueAtTime(65, now);
      osc.frequency.exponentialRampToValueAtTime(145, now + 0.25);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.65);

      sub.frequency.setValueAtTime(32.5, now);
      sub.frequency.exponentialRampToValueAtTime(72.5, now + 0.25);
      sub.frequency.exponentialRampToValueAtTime(38, now + 0.65);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(380, now);
      filter.frequency.linearRampToValueAtTime(920, now + 0.25);
      filter.frequency.linearRampToValueAtTime(320, now + 0.65);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain).connect(ctx.destination);
      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.72);
      sub.stop(now + 0.72);
      return;
    }

    if (type === 'horn') {
      // Friendly double-honk ("بيب بيب!") dual-tone car horn
      const honks = [0, 0.21];
      honks.forEach((offsetSec) => {
        const start = now + offsetSec;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(440, start);
        osc2.frequency.setValueAtTime(554.37, start);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, start);

        gain.gain.setValueAtTime(0.01, start);
        gain.gain.linearRampToValueAtTime(0.22, start + 0.02);
        gain.gain.setValueAtTime(0.2, start + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain).connect(ctx.destination);

        osc1.start(start);
        osc2.start(start);
        osc1.stop(start + 0.17);
        osc2.stop(start + 0.17);
      });
      return;
    }

    if (type === 'whistle') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(2780, now);
      osc2.frequency.setValueAtTime(2950, now);

      lfo.frequency.setValueAtTime(38, now);
      lfoGain.gain.setValueAtTime(90, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.04);
      gain.gain.setValueAtTime(0.16, now + 0.28);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      lfo.start(now);
      osc1.start(now);
      osc2.start(now);
      lfo.stop(now + 0.42);
      osc1.stop(now + 0.42);
      osc2.stop(now + 0.42);
      return;
    }

    if (type === 'train_whistle') {
      // Warm steam-train express double whistle ("توووت-توووت!")
      const blasts = [
        { offset: 0, dur: 0.2 },
        { offset: 0.27, dur: 0.32 },
      ];
      blasts.forEach(({ offset, dur }) => {
        const start = now + offset;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const osc3 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc1.type = 'triangle';
        osc2.type = 'sawtooth';
        osc3.type = 'sine';
        osc1.frequency.setValueAtTime(349.23, start);
        osc2.frequency.setValueAtTime(440.0, start);
        osc3.frequency.setValueAtTime(523.25, start);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1150, start);

        gain.gain.setValueAtTime(0.01, start);
        gain.gain.linearRampToValueAtTime(0.18, start + 0.03);
        gain.gain.setValueAtTime(0.16, start + dur - 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

        osc1.connect(filter);
        osc2.connect(filter);
        osc3.connect(filter);
        filter.connect(gain).connect(ctx.destination);

        osc1.start(start);
        osc2.start(start);
        osc3.start(start);
        osc1.stop(start + dur + 0.02);
        osc2.stop(start + dur + 0.02);
        osc3.stop(start + dur + 0.02);
      });
      return;
    }

    if (type === 'chime') {
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.08;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.22, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.34);
      });
      return;
    }

    if (type === 'coin_drop') {
      // Crisp double metallic gold coin clink inside chest ("تشينغ-تشينغ!")
      const clinks = [
        { delay: 0, f1: 1318.5, f2: 1975.5 },
        { delay: 0.085, f1: 1567.98, f2: 2349.32 },
      ];
      clinks.forEach(({ delay, f1, f2 }) => {
        const start = now + delay;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(f1, start);
        osc2.frequency.setValueAtTime(f2, start);
        gain.gain.setValueAtTime(0.24, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start(start);
        osc2.start(start);
        osc1.stop(start + 0.3);
        osc2.stop(start + 0.3);
      });
      return;
    }

    if (type === 'chest_open') {
      const notes = [392.0, 493.88, 587.33, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.07;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.2, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.38);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.4);
      });
      return;
    }

    if (type === 'error') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.22);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
      return;
    }

    if (type === 'fanfare') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.1;
        const duration = idx === notes.length - 1 ? 0.5 : 0.22;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.24, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
      });

      const bufferSize = Math.floor(ctx.sampleRate * 0.45);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(1400, now + 0.25);
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.09, now + 0.25);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      noise.connect(bandpass).connect(noiseGain).connect(ctx.destination);
      noise.start(now + 0.25);
      return;
    }

    if (type === 'sleep') {
      const notes = [392.0, 329.63, 261.63];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.25;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.15, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.48);
      });
    }
  } catch {
    // Audio playback safely ignored if blocked
  }
}

export type AudioPlaybackTier = 'dad_voice' | 'local_mp3' | 'web_speech';

export function resolveAudioTier(opts: {
  hasDadClip: boolean;
  hasMp3File: boolean;
}): AudioPlaybackTier {
  if (opts.hasDadClip) return 'dad_voice';
  if (opts.hasMp3File) return 'local_mp3';
  return 'web_speech';
}

export const PRIORITY_AUDIO_CATEGORIES = ['الترحيب', 'التشجيع والفوز'];

export interface AudioManifestCategoryGroup<T extends { id: string; category: string; text: string }> {
  category: string;
  items: T[];
}

export function groupAudioManifest<T extends { id: string; category: string; text: string }>(
  items: T[]
): AudioManifestCategoryGroup<T>[] {
  const byCategory = new Map<string, T[]>();
  for (const item of items) {
    const list = byCategory.get(item.category) ?? [];
    list.push(item);
    byCategory.set(item.category, list);
  }

  const orderedCategories: string[] = [];
  for (const priority of PRIORITY_AUDIO_CATEGORIES) {
    if (byCategory.has(priority)) orderedCategories.push(priority);
  }
  for (const cat of byCategory.keys()) {
    if (!PRIORITY_AUDIO_CATEGORIES.includes(cat)) orderedCategories.push(cat);
  }

  return orderedCategories.map((category) => ({
    category,
    items: byCategory.get(category) ?? [],
  }));
}

let pendingSpeakTimer: number | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let speechUnlocked = false;
let cachedVoices: SpeechSynthesisVoice[] = [];
let currentHtmlAudio: HTMLAudioElement | null = null;
let currentObjectUrl: string | null = null;
let playbackToken = 0;
const mp3AvailabilityCache = new Map<string, boolean>();

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (list.length > 0) {
      cachedVoices = list;
    }
    return cachedVoices;
  } catch {
    return [];
  }
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  try {
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
  } catch {
    // ignore
  }
}

export function pickArabicVoice<T extends { lang: string; name?: string }>(
  voices: T[]
): T | undefined {
  const isArabic = (lang: string) => {
    const norm = lang.replace(/_/g, '-').toLowerCase();
    return norm === 'ar' || norm.startsWith('ar-');
  };
  const arabicVoices = voices.filter((v) => isArabic(v.lang));
  if (arabicVoices.length === 0) return undefined;

  return (
    arabicVoices.find((v) => v.lang.replace(/_/g, '-').toLowerCase() === 'ar-sa') ||
    arabicVoices.find((v) => !v.name?.toLowerCase().includes('network')) ||
    arabicVoices[0]
  );
}

export function getArabicVoiceStatus(): {
  supported: boolean;
  totalVoices: number;
  hasArabicVoice: boolean;
  arabicVoiceName: string | null;
} {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { supported: false, totalVoices: 0, hasArabicVoice: false, arabicVoiceName: null };
  }
  const voices = refreshVoices();
  const ar = pickArabicVoice(voices);
  return {
    supported: true,
    totalVoices: voices.length,
    hasArabicVoice: Boolean(ar),
    arabicVoiceName: ar ? `${ar.name} (${ar.lang})` : null,
  };
}

/**
 * Unlocks AudioContext and iOS/Android SpeechSynthesis on first user tap/gesture.
 */
export function unlockMobileAudio(): void {
  getAudioContext();
  if (speechUnlocked || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    const synth = window.speechSynthesis;
    refreshVoices();
    if (synth.paused) {
      synth.resume();
    }
    const primer = new SpeechSynthesisUtterance('');
    primer.volume = 0;
    primer.lang = 'ar-SA';
    synth.speak(primer);
    speechUnlocked = true;
  } catch {
    // ignore
  }
}

function clearCurrentHtmlAudio(): void {
  if (currentHtmlAudio) {
    try {
      currentHtmlAudio.onended = null;
      currentHtmlAudio.onerror = null;
      currentHtmlAudio.pause();
      currentHtmlAudio.currentTime = 0;
    } catch {
      // ignore
    }
    currentHtmlAudio = null;
  }
  if (currentObjectUrl) {
    try {
      URL.revokeObjectURL(currentObjectUrl);
    } catch {
      // ignore
    }
    currentObjectUrl = null;
  }
}

export function stopSpeech(): void {
  if (pendingSpeakTimer !== null) {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  activeUtterance = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

/**
 * Stops every active audio channel (HTML5 Audio, pending async audio lookups, and Web Speech)
 * so sounds never overlap when Osama taps rapidly between cards or buttons.
 */
export function stopAllAudio(): void {
  playbackToken += 1;
  clearCurrentHtmlAudio();
  stopSpeech();
}

export function speakArabic(text: string, enabled: boolean = true): void {
  if (!enabled || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    const synth = window.speechSynthesis;
    if (pendingSpeakTimer !== null) {
      window.clearTimeout(pendingSpeakTimer);
      pendingSpeakTimer = null;
    }

    const doSpeak = () => {
      try {
        if (synth.paused) {
          synth.resume();
        }
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = refreshVoices();
        const arabicVoice = pickArabicVoice(voices);

        utterance.lang = arabicVoice ? arabicVoice.lang.replace(/_/g, '-') : 'ar-SA';
        utterance.rate = 0.88;
        utterance.pitch = 1.05;
        utterance.volume = 1;
        if (arabicVoice) {
          utterance.voice = arabicVoice;
        }

        // Hold reference so Android/iOS GC does not cancel utterance prematurely
        activeUtterance = utterance;
        utterance.onend = () => {
          if (activeUtterance === utterance) activeUtterance = null;
        };
        utterance.onerror = () => {
          if (activeUtterance === utterance) activeUtterance = null;
        };

        synth.speak(utterance);
      } catch {
        // SpeechSynthesis unavailable
      }
    };

    // Calling cancel() + speak() in the same tick silently drops speech on Android Chrome & iOS Safari.
    if (synth.speaking || synth.pending) {
      synth.cancel();
      pendingSpeakTimer = window.setTimeout(() => {
        pendingSpeakTimer = null;
        doSpeak();
      }, 65);
    } else {
      doSpeak();
    }
  } catch {
    // SpeechSynthesis unavailable in headless/sandbox environments
  }
}

// ============================================================================
// 3-Tier Hybrid Audio Engine:
//   Tier 1: Dad's Recorded Voice in IndexedDB (keyed by audioId)
//   Tier 2: Pre-generated local MP3 (/audio/${audioId}.mp3)
//   Tier 3: Web Speech API fallback (speakArabic)
// ============================================================================

const DAD_DB_NAME = 'osama_dad_voice_db';
const DAD_STORE_NAME = 'clips';
export const DAD_CLIPS_CHANGED_EVENT = 'osama-dad-clips-changed';

export function getPreferredRecorderOptions(): MediaRecorderOptions {
  const options: MediaRecorderOptions = {
    audioBitsPerSecond: 24000,
  };
  if (typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function') {
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus',
    ];
    for (const mime of candidates) {
      if (MediaRecorder.isTypeSupported(mime)) {
        options.mimeType = mime;
        break;
      }
    }
  }
  return options;
}

function openDadVoiceDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DAD_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DAD_STORE_NAME)) {
        db.createObjectStore(DAD_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveDadVoiceClip(
  audioId: string,
  blob: Blob,
  options?: { skipCloudSync?: boolean }
): Promise<void> {
  const db = await openDadVoiceDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(DAD_STORE_NAME, 'readwrite');
    tx.objectStore(DAD_STORE_NAME).put(blob, audioId);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(DAD_CLIPS_CHANGED_EVENT));
  }

  if (!options?.skipCloudSync) {
    void pushVoiceClipToCloud(audioId, blob);
  }
}

export async function getDadVoiceClip(audioId: string): Promise<Blob | null> {
  try {
    const db = await openDadVoiceDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(DAD_STORE_NAME, 'readonly');
      const req = tx.objectStore(DAD_STORE_NAME).get(audioId);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as Blob | undefined) ?? null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return null;
  }
}

export async function deleteDadVoiceClip(
  audioId: string,
  options?: { skipCloudSync?: boolean }
): Promise<void> {
  try {
    const db = await openDadVoiceDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(DAD_STORE_NAME, 'readwrite');
      tx.objectStore(DAD_STORE_NAME).delete(audioId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(DAD_CLIPS_CHANGED_EVENT));
    }
    if (!options?.skipCloudSync) {
      void deleteVoiceClipFromCloud(audioId);
    }
  } catch {
    // ignore
  }
}

export async function getSavedDadAudioIds(): Promise<Set<string>> {
  try {
    const db = await openDadVoiceDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(DAD_STORE_NAME, 'readonly');
      const req = tx.objectStore(DAD_STORE_NAME).getAllKeys();
      req.onsuccess = () => {
        db.close();
        resolve(new Set((req.result || []).map((k) => String(k))));
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return new Set();
  }
}

export async function getAllDadVoiceClips(): Promise<Array<{ audioId: string; blob: Blob }>> {
  try {
    const db = await openDadVoiceDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(DAD_STORE_NAME, 'readonly');
      const store = tx.objectStore(DAD_STORE_NAME);
      const keysReq = store.getAllKeys();
      const valuesReq = store.getAll();

      tx.oncomplete = () => {
        db.close();
        const keys = keysReq.result || [];
        const values = valuesReq.result || [];
        const list: Array<{ audioId: string; blob: Blob }> = [];
        for (let i = 0; i < keys.length; i++) {
          const val = values[i];
          if (val instanceof Blob && val.size > 0) {
            list.push({ audioId: String(keys[i]), blob: val });
          }
        }
        resolve(list);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    return [];
  }
}

async function playHtmlAudioSource(
  src: string,
  isObjectUrl: boolean,
  token: number
): Promise<boolean> {
  if (typeof window === 'undefined' || token !== playbackToken) {
    if (isObjectUrl) URL.revokeObjectURL(src);
    return false;
  }

  clearCurrentHtmlAudio();

  try {
    const audio = new Audio(src);
    currentHtmlAudio = audio;
    currentObjectUrl = isObjectUrl ? src : null;

    const cleanup = () => {
      if (currentHtmlAudio === audio) {
        currentHtmlAudio = null;
      }
      if (isObjectUrl) {
        if (currentObjectUrl === src) currentObjectUrl = null;
        try {
          URL.revokeObjectURL(src);
        } catch {
          // ignore
        }
      }
    };

    audio.onended = cleanup;
    audio.onerror = cleanup;

    await audio.play();
    if (token !== playbackToken) {
      clearCurrentHtmlAudio();
      return false;
    }
    return true;
  } catch {
    clearCurrentHtmlAudio();
    return false;
  }
}

export async function playDadVoiceBlob(blob: Blob): Promise<boolean> {
  stopAllAudio();
  const token = playbackToken;
  const url = URL.createObjectURL(blob);
  return playHtmlAudioSource(url, true, token);
}

/**
 * Checks whether `/audio/${audioId}.mp3` actually exists as an audio resource
 * (guards against Vite / Vercel SPA fallback serving `index.html` with HTTP 200).
 */
async function checkLocalMp3Available(audioId: string): Promise<boolean> {
  if (!audioId || typeof window === 'undefined' || typeof fetch === 'undefined') {
    return false;
  }
  if (mp3AvailabilityCache.has(audioId)) {
    return mp3AvailabilityCache.get(audioId)!;
  }
  try {
    const url = `/audio/${encodeURIComponent(audioId)}.mp3`;
    const res = await fetch(url, { method: 'HEAD' });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const isValidAudio =
      res.ok &&
      !contentType.includes('text/html') &&
      !contentType.includes('application/json');
    mp3AvailabilityCache.set(audioId, isValidAudio);
    return isValidAudio;
  } catch {
    mp3AvailabilityCache.set(audioId, false);
    return false;
  }
}

export function clearMp3AvailabilityCache(): void {
  mp3AvailabilityCache.clear();
}

/**
 * Unified 3-Tier Audio Playback:
 * 1. Dad's voice recording in IndexedDB matching `audioId`
 * 2. Local MP3 file `/audio/${audioId}.mp3`
 * 3. Web Speech API `speakArabic(fallbackText)`
 */
export async function playAudio(
  audioId: string,
  fallbackText: string,
  enabled: boolean = true
): Promise<AudioPlaybackTier | 'skipped'> {
  if (!enabled) return 'skipped';

  stopAllAudio();
  const token = playbackToken;

  // Tier 1: Dad's recorded voice in IndexedDB
  if (audioId) {
    const dadBlob = await getDadVoiceClip(audioId);
    if (token !== playbackToken) return 'skipped';
    if (dadBlob) {
      const url = URL.createObjectURL(dadBlob);
      const played = await playHtmlAudioSource(url, true, token);
      if (played) return 'dad_voice';
      if (token !== playbackToken) return 'skipped';
    }

    // Tier 2: Pre-generated local MP3
    const hasMp3 = await checkLocalMp3Available(audioId);
    if (token !== playbackToken) return 'skipped';
    if (hasMp3) {
      const mp3Url = `/audio/${encodeURIComponent(audioId)}.mp3`;
      const played = await playHtmlAudioSource(mp3Url, false, token);
      if (played) return 'local_mp3';
      if (token !== playbackToken) return 'skipped';
    }
  }

  // Tier 3: Web Speech API fallback
  if (token !== playbackToken) return 'skipped';
  speakArabic(fallbackText, true);
  return 'web_speech';
}

const PRAISE_FALLBACK_IDS = ['encourage_1', 'encourage_2', 'encourage_3', 'clip_0', 'clip_1', 'clip_2'];

export async function playDadPraiseOrSpeak(
  audioId: string,
  fallbackArabicText: string,
  voiceEnabled: boolean
): Promise<AudioPlaybackTier | 'skipped'> {
  if (!voiceEnabled) return 'skipped';

  stopAllAudio();
  const token = playbackToken;

  // First check exact ID in Tier 1 (Dad recording) and Tier 2 (Local MP3)
  if (audioId) {
    const exactBlob = await getDadVoiceClip(audioId);
    if (token !== playbackToken) return 'skipped';
    if (exactBlob) {
      const played = await playHtmlAudioSource(URL.createObjectURL(exactBlob), true, token);
      if (played) return 'dad_voice';
      if (token !== playbackToken) return 'skipped';
    }

    // If Dad recorded any general encouragement phrase, let it cheer Osama before MP3/TTS
    const savedIds = await getSavedDadAudioIds();
    if (token !== playbackToken) return 'skipped';
    const availablePraiseIds = PRAISE_FALLBACK_IDS.filter((id) => savedIds.has(id));
    if (availablePraiseIds.length > 0) {
      const chosenId = availablePraiseIds[Math.floor(Math.random() * availablePraiseIds.length)];
      const praiseBlob = await getDadVoiceClip(chosenId);
      if (token !== playbackToken) return 'skipped';
      if (praiseBlob) {
        const played = await playHtmlAudioSource(URL.createObjectURL(praiseBlob), true, token);
        if (played) return 'dad_voice';
        if (token !== playbackToken) return 'skipped';
      }
    }

    // Tier 2: Check local MP3 for the specific audioId
    const hasMp3 = await checkLocalMp3Available(audioId);
    if (token !== playbackToken) return 'skipped';
    if (hasMp3) {
      const played = await playHtmlAudioSource(
        `/audio/${encodeURIComponent(audioId)}.mp3`,
        false,
        token
      );
      if (played) return 'local_mp3';
      if (token !== playbackToken) return 'skipped';
    }
  }

  // Tier 3: Web Speech API fallback
  if (token !== playbackToken) return 'skipped';
  speakArabic(fallbackArabicText, true);
  return 'web_speech';
}
