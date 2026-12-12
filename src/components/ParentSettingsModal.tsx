import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Clock,
  Mic,
  Moon,
  Play,
  RotateCcw,
  Square,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AppState } from '../engine/types';
import {
  DAD_CLIP_SLOTS,
  DadClipSlot,
  deleteDadVoiceClip,
  getArabicVoiceStatus,
  getDadVoiceClip,
  getSavedDadClipSlots,
  playDadVoiceBlob,
  saveDadVoiceClip,
  speakArabic,
} from '../engine/audio';
import {
  deleteOsamaAvatar,
  loadOsamaAvatar,
  saveOsamaAvatar,
} from '../engine/storage';
import { computeCropLayout } from '../engine/avatar';
import { OsamaHeroAvatar } from './OsamaHeroAvatar';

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

const CROP_VIEWPORT_SIZE = 240;
const EXPORT_SIZE = 256;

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
  // Dad Voice Recorder State
  const [savedSlots, setSavedSlots] = useState<Record<DadClipSlot, boolean>>({
    clip_0: false,
    clip_1: false,
    clip_2: false,
  });
  const [recordingSlot, setRecordingSlot] = useState<DadClipSlot | null>(null);
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Osama Face Avatar & Interactive Cropper State
  const [avatarUrl, setAvatarUrl] = useState<string | null>(() => loadOsamaAvatar());
  const [cropImage, setCropImage] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1.2);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [avatarMessage, setAvatarMessage] = useState<string | null>(null);
  const [voiceTestNote, setVoiceTestNote] = useState<string | null>(null);
  const cropCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (open) {
      getSavedDadClipSlots().then(setSavedSlots);
      setAvatarUrl(loadOsamaAvatar());
      setCropImage(null);
      setMicMessage(null);
      setAvatarMessage(null);
      setVoiceTestNote(null);
    }
    return () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [open]);

  const drawCropPreview = useCallback(() => {
    const canvas = cropCanvasRef.current;
    if (!canvas || !cropImage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const layout = computeCropLayout(
      cropImage.naturalWidth || cropImage.width,
      cropImage.naturalHeight || cropImage.height,
      CROP_VIEWPORT_SIZE,
      zoom,
      offset.x,
      offset.y
    );

    ctx.clearRect(0, 0, CROP_VIEWPORT_SIZE, CROP_VIEWPORT_SIZE);
    ctx.drawImage(
      cropImage,
      layout.drawX,
      layout.drawY,
      layout.drawW,
      layout.drawH
    );

    // Dim outside the circular face frame so the parent sees exact crop boundaries
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
    ctx.beginPath();
    ctx.rect(0, 0, CROP_VIEWPORT_SIZE, CROP_VIEWPORT_SIZE);
    ctx.arc(
      CROP_VIEWPORT_SIZE / 2,
      CROP_VIEWPORT_SIZE / 2,
      CROP_VIEWPORT_SIZE * 0.44,
      0,
      Math.PI * 2,
      true
    );
    ctx.fill('evenodd');

    // Crisp circular guide border
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(
      CROP_VIEWPORT_SIZE / 2,
      CROP_VIEWPORT_SIZE / 2,
      CROP_VIEWPORT_SIZE * 0.44,
      0,
      Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();
  }, [cropImage, zoom, offset]);

  useEffect(() => {
    drawCropPreview();
  }, [drawCropPreview]);

  if (!open) return null;

  const usedMinutes = Math.floor(appState.usedSecondsToday / 60);

  // ============================================================================
  // Interactive Face Cropper Handlers
  // ============================================================================
  const handleSelectPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarMessage(null);

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      const img = new Image();
      img.onload = () => {
        setZoom(1.2);
        setOffset({ x: 0, y: 0 });
        setCropImage(img);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCropPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!cropImage) return;
    e.preventDefault();
    draggingRef.current = true;
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = offset.x;
    const origY = offset.y;

    const onMove = (moveEvent: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;

      const layout = computeCropLayout(
        cropImage.naturalWidth || cropImage.width,
        cropImage.naturalHeight || cropImage.height,
        CROP_VIEWPORT_SIZE,
        zoom,
        origX + dx,
        origY + dy
      );

      setOffset({
        x: Math.max(-layout.maxOffsetX, Math.min(layout.maxOffsetX, origX + dx)),
        y: Math.max(-layout.maxOffsetY, Math.min(layout.maxOffsetY, origY + dy)),
      });
    };

    const onUp = () => {
      draggingRef.current = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleSaveCroppedAvatar = () => {
    if (!cropImage) return;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = EXPORT_SIZE;
    exportCanvas.height = EXPORT_SIZE;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    // Map viewport crop circle (radius 0.44 * CROP_VIEWPORT_SIZE) cleanly onto 256x256 output
    const scaleFactor = EXPORT_SIZE / (CROP_VIEWPORT_SIZE * 0.88);
    const layout = computeCropLayout(
      cropImage.naturalWidth || cropImage.width,
      cropImage.naturalHeight || cropImage.height,
      CROP_VIEWPORT_SIZE,
      zoom,
      offset.x,
      offset.y
    );

    const cropLeft = CROP_VIEWPORT_SIZE * 0.06;
    const cropTop = CROP_VIEWPORT_SIZE * 0.06;

    ctx.beginPath();
    ctx.arc(EXPORT_SIZE / 2, EXPORT_SIZE / 2, EXPORT_SIZE / 2, 0, Math.PI * 2);
    ctx.clip();

    ctx.drawImage(
      cropImage,
      (layout.drawX - cropLeft) * scaleFactor,
      (layout.drawY - cropTop) * scaleFactor,
      layout.drawW * scaleFactor,
      layout.drawH * scaleFactor
    );

    let dataUrl = exportCanvas.toDataURL('image/webp', 0.85);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = exportCanvas.toDataURL('image/png');
    }

    const saved = saveOsamaAvatar(dataUrl);
    if (saved) {
      setAvatarUrl(dataUrl);
      setCropImage(null);
      setAvatarMessage('تم حفظ صورة أسامة! شاهد وجهه الآن وهو يقود الشاص ويحتفل!');
    } else {
      setAvatarMessage('تعذّر الحفظ في ذاكرة المتصفح، حاول اختيار صورة أصغر.');
    }
  };

  const handleDeleteAvatar = () => {
    deleteOsamaAvatar();
    setAvatarUrl(null);
    setCropImage(null);
    setAvatarMessage('تم حذف الصورة والعودة للشخصية الكرتونية الافتراضية.');
  };

  // ============================================================================
  // Dad Voice Recorder Handlers
  // ============================================================================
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
      <div className="clay-card w-full max-w-xl p-6 space-y-5 my-auto max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-xl font-black text-stone-900">
              لوحة تحكم الوالدين
            </h3>
            <p className="text-xs font-bold text-stone-500">
              تخصيص صورة البطل أسامة، صوت الأب، ووقت الشاشة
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

        {/* Osama Hero Face Photo Uploader & Interactive Cropper */}
        <div className="clay-surface-warm p-4 space-y-3 border-2 border-amber-200/80">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h4 className="font-display text-base font-black text-stone-900 flex items-center gap-1.5">
                <Camera className="h-4 w-4 text-amber-600" />
                صورة البطل أسامة
              </h4>
              <p className="text-xs font-bold text-stone-500">
                اختر صورة لوجه أسامة لتظهر على الشخصية المتحركة داخل الجهاز فقط
              </p>
            </div>

            {/* Live Avatar Mini Preview */}
            <div className="h-16 w-16 rounded-2xl bg-sky-50 border border-sky-200 p-1 shrink-0 flex items-center justify-center">
              <OsamaHeroAvatar
                mode="celebrate"
                avatarDataUrl={avatarUrl}
                className="w-14 h-14"
              />
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleSelectPhoto}
            data-testid="avatar-file-input"
            className="hidden"
          />

          {!cropImage ? (
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="clay-btn flex min-h-[48px] flex-1 items-center justify-center gap-2 bg-amber-400 px-4 py-2 font-display text-sm font-black text-stone-950 cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>{avatarUrl ? 'تغيير صورة أسامة' : 'رفع صورة لأسامة'}</span>
              </button>

              {avatarUrl && (
                <button
                  type="button"
                  onClick={handleDeleteAvatar}
                  className="clay-tile flex min-h-[48px] items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-extrabold text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>حذف الصورة والعودة للشخصية الافتراضية</span>
                </button>
              )}
            </div>
          ) : (
            /* Interactive Face Cropper */
            <div
              className="rounded-3xl bg-white p-4 shadow-inner space-y-3"
              data-testid="face-cropper-panel"
            >
              <p className="text-center font-display text-xs font-extrabold text-stone-700">
                اسحب الصورة بالإصبع أو الماوس واضبط التكبير ليكون وجه أسامة داخل الدائرة
              </p>

              <div className="flex justify-center">
                <canvas
                  ref={cropCanvasRef}
                  width={CROP_VIEWPORT_SIZE}
                  height={CROP_VIEWPORT_SIZE}
                  data-testid="face-cropper-canvas"
                  onPointerDown={handleCropPointerDown}
                  className="rounded-3xl border-2 border-stone-200 cursor-grab active:cursor-grabbing touch-none shadow-md"
                />
              </div>

              {/* Zoom Slider */}
              <div className="flex items-center gap-2.5 px-2">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
                  aria-label="تصغير الصورة"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-stone-100 text-stone-700 cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  aria-label="تكبير وتصغير الوجه"
                  className="flex-1 accent-amber-500 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))}
                  aria-label="تكبير الصورة"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-stone-100 text-stone-700 cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
              </div>

              {/* Save / Cancel Crop */}
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setCropImage(null)}
                  className="clay-tile min-h-[46px] px-4 py-2 text-sm font-extrabold text-stone-700 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleSaveCroppedAvatar}
                  className="clay-btn flex min-h-[46px] flex-1 items-center justify-center gap-2 bg-emerald-600 px-4 py-2 font-display text-sm font-black text-white cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  <span>حفظ</span>
                </button>
              </div>
            </div>
          )}

          {avatarMessage && (
            <p className="text-xs font-extrabold text-emerald-700">{avatarMessage}</p>
          )}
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
        <div className="space-y-2.5">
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

          <button
            type="button"
            onClick={() => {
              const status = getArabicVoiceStatus();
              speakArabic('أهلاً يا أسامة البطل، النطق العربي يعمل الآن!', true);
              if (!status.supported) {
                setVoiceTestNote('هذا المتصفح لا يدعم النطق التلقائي.');
              } else if (!status.hasArabicVoice) {
                setVoiceTestNote(
                  'تنبيه: الهاتف لا يحتوي على حزمة صوت عربي مفعّلة في إعدادات النظام (تحويل النص إلى كلام). فعّل الصوت العربي من إعدادات الجهاز أو سجّل عبارات بصوتك أعلاه.'
                );
              } else {
                setVoiceTestNote(`تم تشغيل صوت تجريبي باستخدام: ${status.arabicVoiceName}`);
              }
            }}
            className="clay-tile flex min-h-[44px] w-full items-center justify-center gap-2 px-3 py-2 text-xs font-extrabold text-sky-700 cursor-pointer"
          >
            <Volume2 className="h-4 w-4" />
            <span>اختبار النطق العربي على هذا الجهاز</span>
          </button>

          {voiceTestNote && (
            <p className="text-xs font-bold text-stone-600 leading-relaxed px-1">
              {voiceTestNote}
            </p>
          )}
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
