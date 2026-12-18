import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  CloudOff,
  Gift,
  Loader2,
  Mic,
  Moon,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings,
  Square,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AppState, AudioManifestItem } from '../engine/types';
import {
  DAD_CLIPS_CHANGED_EVENT,
  deleteDadVoiceClip,
  getAllDadVoiceClips,
  getArabicVoiceStatus,
  getPreferredRecorderOptions,
  getSavedDadAudioIds,
  groupAudioManifest,
  playAudio,
  saveDadVoiceClip,
  speakArabic,
  stopAllAudio,
} from '../engine/audio';
import {
  AVATAR_CHANGED_EVENT,
  deleteCustomCar,
  deleteOsamaAvatar,
  loadCustomCar,
  loadOsamaAvatar,
  saveCustomCar,
  saveOsamaAvatar,
} from '../engine/storage';
import {
  CloudSyncStatus,
  isFirebaseConfigured,
  isValidSyncCode,
  linkAndSyncFamily,
  normalizeSyncCode,
} from '../engine/firebase';
import { computeCropLayout } from '../engine/avatar';
import { OsamaHeroAvatar } from './OsamaHeroAvatar';
import { CustomCarUploader } from './CustomCarUploader';

interface ParentSettingsModalProps {
  open: boolean;
  appState: AppState;
  syncCode: string | null;
  syncStatus: CloudSyncStatus;
  onCloudSyncLinked: (code: string, pulledState?: Partial<AppState>) => void;
  onCloudSyncDisconnect: () => void;
  onClose: () => void;
  onUpdateLimit: (minutes: number) => void;
  onToggleVoice: () => void;
  onToggleSfx: () => void;
  onResetTodayTimer: () => void;
  onTriggerSleepNow: () => void;
  onAddCustomReward: (title: string, cost: number, emoji: string) => void;
  onDeleteCustomReward: (rewardId: string) => void;
}

type ParentTab = 'general' | 'studio';

const TIME_LIMITS = [5, 15, 20, 30];
const REWARD_EMOJIS = ['🎁', '🍕', '🎠', '🎮', '🚲', '🏊'];

const CROP_VIEWPORT_SIZE = 240;
const EXPORT_SIZE = 256;

export const ParentSettingsModal: React.FC<ParentSettingsModalProps> = ({
  open,
  appState,
  syncCode,
  syncStatus,
  onCloudSyncLinked,
  onCloudSyncDisconnect,
  onClose,
  onUpdateLimit,
  onToggleVoice,
  onToggleSfx,
  onResetTodayTimer,
  onTriggerSleepNow,
  onAddCustomReward,
  onDeleteCustomReward,
}) => {
  const [activeTab, setActiveTab] = useState<ParentTab>('general');
  const [rewardTitle, setRewardTitle] = useState('');
  const [rewardCost, setRewardCost] = useState(15);
  const [rewardEmoji, setRewardEmoji] = useState('🎁');
  const [rewardFeedback, setRewardFeedback] = useState<string | null>(null);

  // Cloud Sync Form State
  const [syncInput, setSyncInput] = useState<string>(syncCode ?? '');
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncMessage, setSyncMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const firebaseReady = isFirebaseConfigured();

  // Dad Audio Studio State (manifest.json + IndexedDB keyed by item.id)
  const [manifestItems, setManifestItems] = useState<AudioManifestItem[]>([]);
  const [manifestLoading, setManifestLoading] = useState(false);
  const [manifestError, setManifestError] = useState<string | null>(null);
  const [savedAudioIds, setSavedAudioIds] = useState<Set<string>>(() => new Set());
  const [recordingId, setRecordingId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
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

  const refreshSavedIds = useCallback(async () => {
    const ids = await getSavedDadAudioIds();
    setSavedAudioIds(ids);
  }, []);

  useEffect(() => {
    if (open) {
      refreshSavedIds();
      setAvatarUrl(loadOsamaAvatar());
      setSyncInput(syncCode ?? '');
      setSyncMessage(null);
      setCropImage(null);
      setMicMessage(null);
      setAvatarMessage(null);
      setVoiceTestNote(null);

      setManifestLoading(true);
      setManifestError(null);
      fetch('/audio/manifest.json')
        .then((res) => {
          if (!res.ok) throw new Error('manifest fetch failed');
          return res.json() as Promise<AudioManifestItem[]>;
        })
        .then((data) => {
          setManifestItems(Array.isArray(data) ? data : []);
          setManifestLoading(false);
        })
        .catch(() => {
          setManifestError('تعذّر تحميل قائمة الجمل الصوتية.');
          setManifestLoading(false);
        });

      const onAvatarSync = () => setAvatarUrl(loadOsamaAvatar());
      const onClipsSync = () => {
        void refreshSavedIds();
      };
      window.addEventListener(AVATAR_CHANGED_EVENT, onAvatarSync);
      window.addEventListener(DAD_CLIPS_CHANGED_EVENT, onClipsSync);

      return () => {
        window.removeEventListener(AVATAR_CHANGED_EVENT, onAvatarSync);
        window.removeEventListener(DAD_CLIPS_CHANGED_EVENT, onClipsSync);
        if (recorderRef.current && recorderRef.current.state !== 'inactive') {
          recorderRef.current.stop();
        }
        streamRef.current?.getTracks().forEach((t) => t.stop());
        stopAllAudio();
      };
    }

    return () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      stopAllAudio();
    };
  }, [open, syncCode, refreshSavedIds]);

  const groupedManifest = useMemo(
    () => groupAudioManifest(manifestItems),
    [manifestItems]
  );

  const visibleGroups = useMemo(() => {
    if (selectedCategory === 'الكل') return groupedManifest;
    return groupedManifest.filter((g) => g.category === selectedCategory);
  }, [groupedManifest, selectedCategory]);

  const recordedManifestCount = useMemo(
    () => manifestItems.filter((item) => savedAudioIds.has(item.id)).length,
    [manifestItems, savedAudioIds]
  );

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
  // Dad Audio Studio Handlers (MediaRecorder -> IndexedDB by audioId)
  // ============================================================================
  const startRecording = async (audioId: string) => {
    setMicMessage(null);
    stopAllAudio();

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
      const recOptions = getPreferredRecorderOptions();
      const recorder = new MediaRecorder(stream, recOptions);
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunks, {
          type: recorder.mimeType || recOptions.mimeType || 'audio/webm',
        });
        if (blob.size > 0) {
          await saveDadVoiceClip(audioId, blob);
          await refreshSavedIds();
          setMicMessage(
            syncCode && firebaseReady
              ? 'تم حفظ تسجيل صوت الأب محلياً ومزامنته مع السحابة بنجاح!'
              : 'تم حفظ تسجيل صوت الأب لهذا النص بنجاح!'
          );
        }
        setRecordingId(null);
        stream.getTracks().forEach((t) => t.stop());
      };

      setRecordingId(audioId);
      recorder.start();
    } catch {
      setRecordingId(null);
      setMicMessage('يرجى السماح بصلاحية الميكروفون لتسجيل صوت الأب.');
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const handlePreviewAudio = async (item: AudioManifestItem) => {
    await playAudio(item.id, item.text, true);
  };

  const handleDeleteClip = async (audioId: string) => {
    stopAllAudio();
    await deleteDadVoiceClip(audioId);
    await refreshSavedIds();
    setMicMessage('تم حذف تسجيل الأب لهذا النص.');
  };

  // ============================================================================
  // Cloud Firestore Cross-Device Sync Handlers
  // ============================================================================
  const handleLinkCloudSync = async (e: React.FormEvent) => {
    e.preventDefault();
    setSyncMessage(null);

    const normalized = normalizeSyncCode(syncInput);
    setSyncInput(normalized);

    if (!isValidSyncCode(normalized)) {
      setSyncMessage({
        type: 'error',
        text: 'يرجى إدخال رمز رقمي من ٤ إلى ٦ أرقام فقط (مثلاً: 1234 أو 2026).',
      });
      return;
    }

    setSyncBusy(true);
    try {
      const localClips = await getAllDadVoiceClips();
      const result = await linkAndSyncFamily({
        rawCode: normalized,
        localState: appState,
        localAvatar: loadOsamaAvatar(),
        localCustomCar: loadCustomCar(),
        localVoiceClips: localClips,
      });

      if (!result.ok || !result.syncCode) {
        setSyncMessage({
          type: 'error',
          text: result.error || 'تعذّر إتمام المزامنة السحابية حالياً.',
        });
        return;
      }

      if (result.mode === 'pulled') {
        if (result.hasPulledAvatarField) {
          if (result.pulledAvatar) {
            saveOsamaAvatar(result.pulledAvatar, { skipCloudSync: true });
            setAvatarUrl(result.pulledAvatar);
          } else {
            deleteOsamaAvatar({ skipCloudSync: true });
            setAvatarUrl(null);
          }
        }

        if (result.hasPulledCustomCarField) {
          if (result.pulledCustomCar) {
            saveCustomCar(result.pulledCustomCar, { skipCloudSync: true });
          } else {
            deleteCustomCar({ skipCloudSync: true });
          }
        }

        const pulledClips = result.pulledVoiceClips || [];
        for (const clip of pulledClips) {
          await saveDadVoiceClip(clip.audioId, clip.blob, { skipCloudSync: true });
        }
        await refreshSavedIds();

        onCloudSyncLinked(result.syncCode, result.pulledState);
        setSyncMessage({
          type: 'success',
          text: `تم ربط الرمز (${result.syncCode}) وسحب تقدم أسامة وصورته (${pulledClips.length} تسجيل صوتي) من السحابة بنجاح!`,
        });
      } else {
        onCloudSyncLinked(result.syncCode);
        setSyncMessage({
          type: 'success',
          text: `تم إنشاء رمز المزامنة (${result.syncCode}) ورفع تقدم أسامة (${result.pushedVoiceClipsCount ?? 0} تسجيل صوتي) إلى السحابة!`,
        });
      }
    } finally {
      setSyncBusy(false);
    }
  };

  const handleDisconnectCloudSync = () => {
    onCloudSyncDisconnect();
    setSyncInput('');
    setSyncMessage({
      type: 'info',
      text: 'تم إيقاف المزامنة السحابية. جميع بيانات أسامة ما زالت محفوظة محلياً على هذا الجهاز.',
    });
  };

  const isSyncedActive = Boolean(syncCode && firebaseReady && syncStatus === 'synced');
  const isOfflineLinked = Boolean(syncCode && firebaseReady && syncStatus === 'offline');
  const isSyncingState = Boolean(syncCode && firebaseReady && syncStatus === 'syncing');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="إعدادات الأب والتحكم بالوقت"
    >
      <div className="clay-card w-full max-w-2xl p-5 sm:p-6 space-y-5 my-auto max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-black text-stone-900">
              لوحة تحكم الوالدين
            </h3>
            <p className="text-xs font-bold text-stone-500">
              تخصيص صورة أسامة، استوديو تسجيل صوت الأب، ووقت الشاشة
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الإعدادات"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-stone-100 text-stone-700 hover:bg-stone-200 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 2-Tab Navigation */}
        <div
          className="clay-inset grid grid-cols-2 gap-2 p-1.5"
          role="tablist"
          aria-label="أقسام لوحة الوالدين"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'general'}
            onClick={() => setActiveTab('general')}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-3 py-2 font-display text-sm font-black transition-all cursor-pointer ${
              activeTab === 'general'
                ? 'bg-sky-600 text-white shadow-md'
                : 'text-stone-700 hover:bg-white/60'
            }`}
          >
            <Settings className="h-4 w-4" />
            <span>الإعدادات وصورة البطل</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'studio'}
            onClick={() => setActiveTab('studio')}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-3 py-2 font-display text-sm font-black transition-all cursor-pointer ${
              activeTab === 'studio'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-stone-700 hover:bg-white/60'
            }`}
          >
            <Mic className="h-4 w-4" />
            <span>استوديو صوت الأب 🎙️</span>
          </button>
        </div>

        {activeTab === 'general' ? (
          <div className="space-y-5">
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

            {/* Cloud Cross-Device Sync (Firestore Spark Plan) */}
            <div
              className="clay-surface-warm p-4 space-y-3 border-2 border-sky-200/85"
              data-testid="cloud-sync-section"
            >
              <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div className="space-y-0.5">
                  <h4 className="font-display text-base font-black text-stone-900 flex items-center gap-1.5">
                    <Cloud className="h-4 w-4 text-sky-600" />
                    <span>المزامنة بين الأجهزة (السحابة) ☁️</span>
                  </h4>
                  <p className="text-xs font-bold text-stone-500 leading-relaxed">
                    أدخل رمزاً رقمياً موحداً (٤ إلى ٦ أرقام) لمزامنة عملات أسامة الذهبية وجوائزه وصورته وتسجيلات الأب تلقائياً بين جميع الأجهزة
                  </p>
                </div>

                <span
                  data-testid="cloud-sync-status"
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-display text-xs font-black shrink-0 ${
                    isSyncedActive
                      ? 'bg-emerald-100 text-emerald-800'
                      : isSyncingState
                        ? 'bg-sky-100 text-sky-800'
                        : isOfflineLinked
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-stone-200/90 text-stone-700'
                  }`}
                >
                  {isSyncedActive
                    ? 'متصل ومتزامن 🟢'
                    : isSyncingState
                      ? 'جاري المزامنة... 🔄'
                      : isOfflineLinked
                        ? 'محفوظ محلياً (بدون إنترنت) 🟡'
                        : 'وضع محلي فقط ⚪'}
                </span>
              </div>

              {syncCode && firebaseReady && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-emerald-50/90 border border-emerald-200 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>
                      رمز المزامنة الفعّال:{' '}
                      <strong className="font-mono text-sm tracking-widest" dir="ltr">
                        {syncCode}
                      </strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleDisconnectCloudSync}
                    className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-rose-600 border border-rose-200 hover:bg-rose-50 cursor-pointer"
                  >
                    <CloudOff className="h-3.5 w-3.5" />
                    <span>إيقاف المزامنة</span>
                  </button>
                </div>
              )}

              <form
                onSubmit={handleLinkCloudSync}
                noValidate
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{4,6}"
                  maxLength={6}
                  dir="ltr"
                  value={syncInput}
                  onChange={(e) => {
                    setSyncInput(normalizeSyncCode(e.target.value));
                    if (syncMessage) setSyncMessage(null);
                  }}
                  placeholder="2026"
                  aria-label="رمز المزامنة الرقمي (4 إلى 6 أرقام)"
                  data-testid="sync-code-input"
                  className="clay-inset min-h-[48px] flex-1 px-4 py-2 text-center font-mono text-lg font-black tracking-[0.25em] text-stone-900 placeholder:tracking-normal placeholder:font-sans placeholder:text-sm placeholder:text-stone-400 focus:outline-2 focus:outline-sky-500"
                />

                <button
                  type="submit"
                  disabled={syncBusy}
                  data-testid="link-sync-btn"
                  className="clay-btn flex min-h-[48px] items-center justify-center gap-2 bg-sky-600 px-5 py-2 font-display text-sm font-black text-white cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  {syncBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>جاري المزامنة...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      <span>ربط ومزامنة الرمز</span>
                    </>
                  )}
                </button>
              </form>

              {!firebaseReady && (
                <p className="text-[11px] font-bold text-stone-500 leading-relaxed">
                  ملاحظة: التطبيق يعمل بسلاسة في الوضع المحلي حالياً (بدون إنترنت). لتفعيل السحابة بين الأجهزة أضف مفاتيح{' '}
                  <code className="font-mono text-stone-700" dir="ltr">
                    VITE_FIREBASE_*
                  </code>{' '}
                  في إعدادات الاستضافة.
                </p>
              )}

              {syncMessage && (
                <p
                  data-testid="cloud-sync-message"
                  className={`text-xs font-extrabold leading-relaxed ${
                    syncMessage.type === 'success'
                      ? 'text-emerald-700'
                      : syncMessage.type === 'error'
                        ? 'text-rose-600'
                        : 'text-sky-700'
                  }`}
                >
                  {syncMessage.text}
                </p>
              )}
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

            {/* Custom Adventure Car Photo Uploader & Cropper */}
            <CustomCarUploader companion={appState.companion} />

            {/* Custom Motivational Real-Life Rewards Management */}
            <div
              className="clay-surface-warm p-4 space-y-3 border-2 border-emerald-200/80"
              data-testid="parent-custom-rewards"
            >
              <div>
                <h4 className="font-display text-base font-black text-stone-900 flex items-center gap-1.5">
                  <Gift className="h-4 w-4 text-emerald-600" />
                  <span>إدارة المكافآت التحفيزية الواقعية</span>
                </h4>
                <p className="text-xs font-bold text-stone-500">
                  أضف مكافآت خاصة يشتريها أسامة بعملاته الذهبية من متجر الكنز
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {REWARD_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setRewardEmoji(em)}
                      aria-label={`أيقونة ${em}`}
                      className={`h-10 w-10 rounded-xl text-xl flex items-center justify-center cursor-pointer transition-transform ${
                        rewardEmoji === em
                          ? 'bg-amber-400 ring-2 ring-amber-600 scale-105'
                          : 'bg-white border border-stone-200'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={rewardTitle}
                    onChange={(e) => {
                      setRewardTitle(e.target.value);
                      if (rewardFeedback) setRewardFeedback(null);
                    }}
                    placeholder="مثلاً: زيارة بيت الجدة أو لعبة جديدة"
                    aria-label="اسم المكافأة التحفيزية"
                    data-testid="custom-reward-title-input"
                    className="clay-inset min-h-[46px] flex-1 px-3.5 py-2 text-sm font-bold text-stone-900 placeholder:text-stone-400 focus:outline-2 focus:outline-emerald-500"
                  />

                  <div className="flex items-center gap-2 shrink-0">
                    <label className="text-xs font-extrabold text-stone-600 whitespace-nowrap">
                      العملات:
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={100}
                      step={5}
                      value={rewardCost}
                      onChange={(e) => setRewardCost(Math.max(1, Math.min(200, Number(e.target.value) || 5)))}
                      aria-label="تكلفة المكافأة بالعملات"
                      data-testid="custom-reward-cost-input"
                      className="clay-inset min-h-[46px] w-20 px-2.5 py-2 text-center font-display text-base font-black text-amber-800 tabular-nums"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="add-custom-reward-btn"
                  onClick={() => {
                    const clean = rewardTitle.trim();
                    if (!clean) {
                      setRewardFeedback('اكتب اسم المكافأة أولاً');
                      return;
                    }
                    onAddCustomReward(clean, rewardCost, rewardEmoji);
                    setRewardTitle('');
                    setRewardFeedback(`تمت إضافة «${clean}» إلى متجر المكافآت!`);
                  }}
                  className="clay-btn flex min-h-[46px] w-full items-center justify-center gap-1.5 bg-emerald-600 px-4 py-2 font-display text-sm font-black text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>إضافة إلى متجر أسامة</span>
                </button>

                {rewardFeedback && (
                  <p className="text-xs font-extrabold text-emerald-700">{rewardFeedback}</p>
                )}

                {(appState.customRewards || []).length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {(appState.customRewards || []).map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between gap-2 rounded-2xl bg-white border border-stone-200 px-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-lg shrink-0">{r.emoji}</span>
                          <span className="font-display text-xs font-black text-stone-800 truncate">
                            {r.title}
                          </span>
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-black text-amber-800 tabular-nums shrink-0">
                            {r.cost} 🪙
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteCustomReward(r.id)}
                          aria-label={`حذف مكافأة ${r.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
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
                      'تنبيه: الهاتف لا يحتوي على حزمة صوت عربي مفعّلة في إعدادات النظام. يُنصح بتسجيل عبارات الترحيب والتشجيع من تبويب «استوديو صوت الأب» أعلاه!'
                    );
                  } else {
                    setVoiceTestNote(`تم تشغيل صوت تجريبي باستخدام: ${status.arabicVoiceName}`);
                  }
                }}
                className="clay-tile flex min-h-[44px] w-full items-center justify-center gap-2 px-3 py-2 text-xs font-extrabold text-sky-700 cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>اختبار محرك النطق على هذا الجهاز</span>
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
        ) : (
          /* Dad Audio Studio Tab */
          <div className="space-y-4" data-testid="dad-audio-studio">
            <div className="clay-surface-warm p-4 space-y-2 border-2 border-emerald-200/80">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-black text-stone-900">
                    استوديو تسجيل صوت الأب
                  </h4>
                  <p className="text-xs font-bold text-stone-600">
                    اقرأ أي جملة بصوتك ليسمعها أسامة فوراً بدون الحاجة لصوت الهاتف الآلي. الأولوية دائماً لتسجيلك!
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 font-display text-xs font-black text-emerald-800 tabular-nums shrink-0">
                  مسجّل {recordedManifestCount} / {manifestItems.length}
                </span>
              </div>

              {micMessage && (
                <p className="text-xs font-extrabold text-sky-700">{micMessage}</p>
              )}
            </div>

            {/* Category Quick Filter */}
            {groupedManifest.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('الكل')}
                  className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-extrabold cursor-pointer transition-all ${
                    selectedCategory === 'الكل'
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  الكل ({manifestItems.length})
                </button>
                {groupedManifest.map((group) => (
                  <button
                    key={group.category}
                    type="button"
                    onClick={() => setSelectedCategory(group.category)}
                    className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-extrabold cursor-pointer transition-all ${
                      selectedCategory === group.category
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {group.category} ({group.items.length})
                  </button>
                ))}
              </div>
            )}

            {manifestLoading && (
              <p className="py-6 text-center text-sm font-bold text-stone-500">
                جاري تحميل قائمة الجمل الصوتية...
              </p>
            )}

            {manifestError && (
              <p className="rounded-2xl bg-rose-50 p-4 text-center text-sm font-bold text-rose-700">
                {manifestError}
              </p>
            )}

            {/* Grouped Manifest Phrases */}
            <div className="space-y-4">
              {visibleGroups.map((group) => (
                <div key={group.category} className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <h5 className="font-display text-sm font-black text-stone-800">
                      {group.category}
                    </h5>
                    <span className="text-[11px] font-bold text-stone-500 tabular-nums">
                      {group.items.filter((i) => savedAudioIds.has(i.id)).length} / {group.items.length} مسجّل
                    </span>
                  </div>

                  <div className="space-y-2">
                    {group.items.map((item) => {
                      const hasDadVoice = savedAudioIds.has(item.id);
                      const isRecording = recordingId === item.id;
                      return (
                        <div
                          key={item.id}
                          data-testid={`studio-item-${item.id}`}
                          className={`rounded-2xl border p-3.5 transition-colors ${
                            hasDadVoice
                              ? 'border-emerald-300 bg-emerald-50/70'
                              : 'border-stone-200 bg-white'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                {hasDadVoice && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                                    <CheckCircle2 className="h-3 w-3" />
                                    <span>مسجّل بصوت الأب</span>
                                  </span>
                                )}
                                <span className="text-[11px] font-mono text-stone-400">
                                  {item.id}
                                </span>
                              </div>
                              <p className="font-display text-sm font-bold text-stone-900 leading-relaxed">
                                {item.text}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {isRecording ? (
                                <button
                                  type="button"
                                  onClick={stopRecording}
                                  aria-label={`إيقاف تسجيل ${item.id}`}
                                  className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                                >
                                  <Square className="h-3.5 w-3.5 fill-white" />
                                  <span>إيقاف</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={recordingId !== null}
                                  onClick={() => startRecording(item.id)}
                                  aria-label={`تسجيل بصوت الأب: ${item.text}`}
                                  className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
                                >
                                  <Mic className="h-3.5 w-3.5" />
                                  <span>{hasDadVoice ? 'إعادة تسجيل' : 'تسجيل'}</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handlePreviewAudio(item)}
                                aria-label={`استماع: ${item.text}`}
                                className="flex min-h-[42px] items-center gap-1 rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-extrabold text-amber-900 hover:bg-amber-200 cursor-pointer"
                              >
                                <Play className="h-3.5 w-3.5 fill-amber-800" />
                                <span>استماع</span>
                              </button>

                              {hasDadVoice && !isRecording && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteClip(item.id)}
                                  aria-label={`حذف التسجيل: ${item.text}`}
                                  className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl bg-rose-100 text-rose-600 hover:bg-rose-200 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
