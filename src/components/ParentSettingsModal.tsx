import React, { useEffect, useRef, useState } from 'react';
import { Clock, Mic, Moon, Play, RotateCcw, Square, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import { AppState } from '../engine/types';
import {
  DAD_CLIP_SLOTS,
  DadClipSlot,
  deleteDadVoiceClip,
  getDadVoiceClip,
  getSavedDadClipSlots,
  playDadVoiceBlob,
  saveDadVoiceClip,
} from '../engine/audio';

interface ParentSettingsModalProps {
  open: boolean;
  appState: AppState;
  onClose: () => void;
  onUpdateLimit: (minutes: number) => void;
  onToggleVoice: () => void;
  onToggleSfx: () => void;
  onResetTodayTimer: () => void;
  onTriggerSleepNow: () => void;
}

const TIME_LIMITS = [5, 15, 20, 30];

const SLOT_LABELS: Record<DadClipSlot, string> = {
  clip_0: 'عبارة تشجيع ١',
  clip_1: 'عبارة تشجيع ٢',
  clip_2: 'عبارة تشجيع ٣',
};

export const ParentSettingsModal: React.FC<ParentSettingsModalProps> = ({
  open,
  appState,
  onClose,
  onUpdateLimit,
  onToggleVoice,
  onToggleSfx,
  onResetTodayTimer,
  onTriggerSleepNow,
}) => {
  const [savedSlots, setSavedSlots] = useState<Record<DadClipSlot, boolean>>({
    clip_0: false,
    clip_1: false,
    clip_2: false,
  });
  const [recordingSlot, setRecordingSlot] = useState<DadClipSlot | null>(null);
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (open) {
      getSavedDadClipSlots().then(setSavedSlots);
      setMicMessage(null);
    }
    return () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [open]);

  if (!open) return null;

  const usedMinutes = Math.floor(appState.usedSecondsToday / 60);

  const startRecording = async (slot: DadClipSlot) => {
    setMicMessage(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setMicMessage('التسجيل الصوتي غير مدعوم في هذا المتصفح.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        await saveDadVoiceClip(slot, blob);
        const updated = await getSavedDadClipSlots();
        setSavedSlots(updated);
        setRecordingSlot(null);
        setMicMessage('تم حفظ صوت الأب بنجاح!');
        stream.getTracks().forEach((t) => t.stop());
      };

      setRecordingSlot(slot);
      recorder.start();
    } catch {
      setRecordingSlot(null);
      setMicMessage('يرجى السماح بصلاحية الميكروفون لتسجيل صوت الأب.');
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const handlePlaySlot = async (slot: DadClipSlot) => {
    const blob = await getDadVoiceClip(slot);
    if (blob) {
      await playDadVoiceBlob(blob);
    }
  };

  const handleDeleteSlot = async (slot: DadClipSlot) => {
    await deleteDadVoiceClip(slot);
    const updated = await getSavedDadClipSlots();
    setSavedSlots(updated);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="إعدادات الأب والتحكم بالوقت"
    >
      <div className="clay-card w-full max-w-xl p-6 space-y-5 my-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-xl font-black text-stone-900">
              لوحة تحكم الوالدين
            </h3>
            <p className="text-xs font-bold text-stone-500">
              متابعة تقدم أسامة، وقت الشاشة، وتسجيل صوت الأب
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الإعدادات"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-stone-100 text-stone-700 hover:bg-stone-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 5-Skill Progress Summary */}
        <div className="clay-inset grid grid-cols-2 sm:grid-cols-5 gap-2.5 p-3.5 text-center">
          <div>
            <p className="text-[11px] font-bold text-stone-500">الاستكشاف</p>
            <p className="font-display text-base font-black text-stone-900 tabular-nums">
              {appState.completedExploreIds.length}/12
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-stone-500">العبقري</p>
            <p className="font-display text-base font-black text-stone-900 tabular-nums">
              م {appState.progress.genius.level}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-stone-500">الذاكرة</p>
            <p className="font-display text-base font-black text-stone-900 tabular-nums">
              م {appState.progress.memory.level}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-stone-500">القلب</p>
            <p className="font-display text-base font-black text-stone-900 tabular-nums">
              {appState.completedHeartIds.length}/10
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-stone-500">الإبداع</p>
            <p className="font-display text-base font-black text-stone-900 tabular-nums">
              {appState.creativeDrawingsCount} لوحة
            </p>
          </div>
        </div>

        {/* Dad's Voice Encouragement Recorder */}
        <div className="clay-surface-warm p-4 space-y-3">
          <div>
            <h4 className="font-display text-sm font-black text-stone-900">
              صوت الأب التشجيعي (يعمل عند فوز أسامة)
            </h4>
            <p className="text-xs font-bold text-stone-500">
              سجّل حتى ٣ عبارات قصيرة بصوتك لتشجيع أسامة تلقائياً عند الفوز
            </p>
          </div>

          <div className="space-y-2">
            {DAD_CLIP_SLOTS.map((slot) => {
              const hasClip = savedSlots[slot];
              const isRecording = recordingSlot === slot;
              return (
                <div
                  key={slot}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-white px-3.5 py-2.5 shadow-sm"
                >
                  <span className="font-display text-sm font-extrabold text-stone-800">
                    {SLOT_LABELS[slot]}
                  </span>
                  <div className="flex items-center gap-2">
                    {isRecording ? (
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                      >
                        <Square className="h-3.5 w-3.5 fill-white" />
                        <span>إيقاف</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={recordingSlot !== null}
                        onClick={() => startRecording(slot)}
                        className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
                      >
                        <Mic className="h-3.5 w-3.5" />
                        <span>{hasClip ? 'إعادة تسجيل' : 'تسجيل'}</span>
                      </button>
                    )}

                    {hasClip && !isRecording && (
                      <>
                        <button
                          type="button"
                          onClick={() => handlePlaySlot(slot)}
                          aria-label={`تشغيل ${SLOT_LABELS[slot]}`}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 cursor-pointer"
                        >
                          <Play className="h-4 w-4 fill-emerald-700" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSlot(slot)}
                          aria-label={`حذف ${SLOT_LABELS[slot]}`}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-rose-100 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {micMessage && (
            <p className="text-xs font-extrabold text-sky-700">{micMessage}</p>
          )}
        </div>

        {/* Daily Screen Time Selector */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-1.5 font-display text-sm font-extrabold text-stone-800">
              <Clock className="h-4 w-4 text-sky-600" />
              الحد اليومي للشاشة
            </span>
            <span className="text-xs font-bold text-stone-500 tabular-nums">
              المستخدم اليوم: {usedMinutes} من {appState.settings.dailyLimitMinutes} دقيقة
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {TIME_LIMITS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => onUpdateLimit(mins)}
                className={`min-h-[44px] rounded-2xl py-2 font-display text-sm font-black tabular-nums cursor-pointer transition-all ${
                  appState.settings.dailyLimitMinutes === mins
                    ? 'bg-sky-600 text-white shadow-md'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {mins} د
              </button>
            ))}
          </div>
        </div>

        {/* Audio Toggles */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onToggleVoice}
            className="clay-tile flex min-h-[48px] items-center justify-center gap-2 px-3 py-2.5 text-sm font-extrabold text-stone-800 cursor-pointer"
          >
            {appState.settings.voiceEnabled ? (
              <Volume2 className="h-5 w-5 text-emerald-600" />
            ) : (
              <VolumeX className="h-5 w-5 text-stone-400" />
            )}
            <span>النطق: {appState.settings.voiceEnabled ? 'مفعّل' : 'مكتوم'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSfx}
            className="clay-tile flex min-h-[48px] items-center justify-center gap-2 px-3 py-2.5 text-sm font-extrabold text-stone-800 cursor-pointer"
          >
            {appState.settings.sfxEnabled ? (
              <Volume2 className="h-5 w-5 text-amber-600" />
            ) : (
              <VolumeX className="h-5 w-5 text-stone-400" />
            )}
            <span>المؤثرات: {appState.settings.sfxEnabled ? 'مفعّلة' : 'مكتومة'}</span>
          </button>
        </div>

        {/* Anti-addiction Timer Controls */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="button"
            onClick={onResetTodayTimer}
            className="clay-tile flex min-h-[48px] flex-1 items-center justify-center gap-2 px-4 py-2.5 text-sm font-extrabold text-emerald-700 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>تجديد وقت اللعب اليوم</span>
          </button>

          <button
            type="button"
            onClick={onTriggerSleepNow}
            className="clay-btn flex min-h-[48px] flex-1 items-center justify-center gap-2 bg-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white cursor-pointer"
          >
            <Moon className="h-4 w-4" />
            <span>تشغيل وضع النوم الآن</span>
          </button>
        </div>
      </div>
    </div>
  );
};
