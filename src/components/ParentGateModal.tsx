import React, { useEffect, useState } from 'react';
import { Lock, X } from 'lucide-react';
import {
  createParentGateChallenge,
  verifyParentGateAnswer,
} from '../engine/progression';
import { ParentGateChallenge } from '../engine/types';

interface ParentGateModalProps {
  open: boolean;
  title?: string;
  description?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const ParentGateModal: React.FC<ParentGateModalProps> = ({
  open,
  title = 'بوابة الأب والأم',
  description = 'حلّ المسألة التالية للمتابعة:',
  onClose,
  onSuccess,
}) => {
  const [challenge, setChallenge] = useState<ParentGateChallenge>(() =>
    createParentGateChallenge()
  );
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    if (open) {
      setChallenge(createParentGateChallenge());
      setAnswer('');
      setError(false);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyParentGateAnswer(challenge, answer)) {
      onSuccess();
    } else {
      setError(true);
    }
  };

  const handleKeyTap = (digit: string) => {
    setError(false);
    if (answer.length < 4) {
      setAnswer((prev) => prev + digit);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="clay-card w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-stone-900">
                {title}
              </h3>
              <p className="text-xs font-medium text-stone-500">{description}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق بوابة الأب"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-stone-100 text-stone-700 hover:bg-stone-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="clay-inset mb-4 p-4 text-center">
          <p className="font-display text-2xl font-black text-stone-900 tabular-nums" dir="ltr">
            {challenge.a} {challenge.operator} {challenge.b} = ?
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="parent-gate-input" className="sr-only">
            إجابة المسألة الحسابية
          </label>
          <input
            id="parent-gate-input"
            type="text"
            inputMode="numeric"
            value={answer}
            onChange={(e) => {
              setError(false);
              setAnswer(e.target.value);
            }}
            placeholder="اكتب الإجابة..."
            className={`w-full rounded-2xl border-2 px-4 py-3 text-center font-display text-2xl font-bold tabular-nums outline-none transition-colors ${
              error
                ? 'border-red-500 bg-red-50 text-red-700'
                : 'border-stone-200 bg-white text-stone-900 focus:border-sky-500'
            }`}
          />

          {error && (
            <p className="mt-2 text-center text-sm font-bold text-red-600">
              الإجابة غير صحيحة، حاول مرة أخرى
            </p>
          )}

          {/* Quick Touch Keypad for Mobile Parents */}
          <div className="mt-4 grid grid-cols-5 gap-2" dir="ltr">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleKeyTap(d)}
                className="clay-tile min-h-[44px] py-2 font-display text-lg font-extrabold text-stone-800 cursor-pointer"
              >
                {d}
              </button>
            ))}
          </div>

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => {
                setAnswer('');
                setError(false);
              }}
              className="clay-tile min-h-[48px] px-4 py-2.5 text-sm font-bold text-stone-700 cursor-pointer"
            >
              مسح
            </button>
            <button
              type="submit"
              className="clay-btn min-h-[48px] flex-1 bg-sky-600 py-2.5 font-display text-base font-extrabold text-white cursor-pointer"
            >
              تأكيد
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
