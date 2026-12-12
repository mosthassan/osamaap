import React from 'react';
import { Clock, Moon, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { AppState } from '../engine/types';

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
  if (!open) return null;

  const usedMinutes = Math.floor(appState.usedSecondsToday / 60);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="إعدادات الأب والتحكم بالوقت"
    >
      <div className="clay-card w-full max-w-lg p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-xl font-black text-stone-900">
              لوحة تحكم الوالدين
            </h3>
            <p className="text-xs font-bold text-stone-500">
              ضبط وقت الشاشة اليومي ومتابعة التقدم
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

        {/* Child Progress Summary */}
        <div className="clay-inset grid grid-cols-3 gap-3 p-4 text-center">
          <div>
            <p className="text-xs font-bold text-stone-500">الذاكرة</p>
            <p className="font-display text-lg font-black text-stone-900 tabular-nums">
              مستوى {appState.progress.memory.level}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold text-stone-500">الورشة</p>
            <p className="font-display text-lg font-black text-stone-900 tabular-nums">
              مستوى {appState.progress.workshop.level}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold text-stone-500">لماذا؟</p>
            <p className="font-display text-lg font-black text-stone-900 tabular-nums">
              {appState.completedWhyIds.length} / 5
            </p>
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
