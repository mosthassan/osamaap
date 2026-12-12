export type SoundEffectType =
  | 'engine'
  | 'whistle'
  | 'kick'
  | 'chime'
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

let pendingSpeakTimer: number | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let speechUnlocked = false;
let cachedVoices: SpeechSynthesisVoice[] = [];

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

export function speakArabic(text: string, enabled: boolean = true): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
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

// ============================================================================
// Dad's Recorded Encouragement Clips (IndexedDB Local Persistence)
// ============================================================================

const DAD_DB_NAME = 'osama_dad_voice_db';
const DAD_STORE_NAME = 'clips';
export type DadClipSlot = 'clip_0' | 'clip_1' | 'clip_2';
export const DAD_CLIP_SLOTS: DadClipSlot[] = ['clip_0', 'clip_1', 'clip_2'];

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

export async function saveDadVoiceClip(slot: DadClipSlot, blob: Blob): Promise<void> {
  const db = await openDadVoiceDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DAD_STORE_NAME, 'readwrite');
    tx.objectStore(DAD_STORE_NAME).put(blob, slot);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function getDadVoiceClip(slot: DadClipSlot): Promise<Blob | null> {
  try {
    const db = await openDadVoiceDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(DAD_STORE_NAME, 'readonly');
      const req = tx.objectStore(DAD_STORE_NAME).get(slot);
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

export async function deleteDadVoiceClip(slot: DadClipSlot): Promise<void> {
  try {
    const db = await openDadVoiceDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(DAD_STORE_NAME, 'readwrite');
      tx.objectStore(DAD_STORE_NAME).delete(slot);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // ignore
  }
}

export async function getSavedDadClipSlots(): Promise<Record<DadClipSlot, boolean>> {
  const result: Record<DadClipSlot, boolean> = {
    clip_0: false,
    clip_1: false,
    clip_2: false,
  };
  for (const slot of DAD_CLIP_SLOTS) {
    const clip = await getDadVoiceClip(slot);
    result[slot] = clip !== null;
  }
  return result;
}

export async function playDadVoiceBlob(blob: Blob): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.onended = () => URL.revokeObjectURL(url);
    audio.onerror = () => URL.revokeObjectURL(url);
    await audio.play();
    return true;
  } catch {
    return false;
  }
}

export async function playDadPraiseOrSpeak(
  fallbackArabicText: string,
  voiceEnabled: boolean
): Promise<void> {
  if (!voiceEnabled) return;
  try {
    const availability = await getSavedDadClipSlots();
    const availableSlots = DAD_CLIP_SLOTS.filter((s) => availability[s]);
    if (availableSlots.length > 0) {
      const chosen = availableSlots[Math.floor(Math.random() * availableSlots.length)];
      const blob = await getDadVoiceClip(chosen);
      if (blob) {
        const played = await playDadVoiceBlob(blob);
        if (played) return;
      }
    }
  } catch {
    // Fallback to TTS cleanly
  }
  speakArabic(fallbackArabicText, voiceEnabled);
}
