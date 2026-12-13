import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Car, Check, Trash2, Upload, ZoomIn, ZoomOut } from 'lucide-react';
import {
  CUSTOM_CAR_CHANGED_EVENT,
  deleteCustomCar,
  loadCustomCar,
  loadOsamaAvatar,
  saveCustomCar,
} from '../engine/storage';
import { computeRectCropLayout } from '../engine/avatar';
import { CompanionConfig } from '../engine/types';
import { OsamaHeroAvatar } from './OsamaHeroAvatar';

interface CustomCarUploaderProps {
  companion: CompanionConfig;
  compact?: boolean;
  onSaved?: () => void;
}

const CROP_VIEW_W = 280;
const CROP_VIEW_H = 168; // 5:3 horizontal landscape for side-profile car
const EXPORT_W = 400;
const EXPORT_H = 240;

export const CustomCarUploader: React.FC<CustomCarUploaderProps> = ({
  companion,
  compact = false,
  onSaved,
}) => {
  const [customCarUrl, setCustomCarUrl] = useState<string | null>(() => loadCustomCar());
  const [avatarUrl] = useState<string | null>(() => loadOsamaAvatar());
  const [cropImage, setCropImage] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1.1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [message, setMessage] = useState<string | null>(null);

  const cropCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    const onSync = () => setCustomCarUrl(loadCustomCar());
    window.addEventListener(CUSTOM_CAR_CHANGED_EVENT, onSync);
    return () => window.removeEventListener(CUSTOM_CAR_CHANGED_EVENT, onSync);
  }, []);

  const drawCropPreview = useCallback(() => {
    const canvas = cropCanvasRef.current;
    if (!canvas || !cropImage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const layout = computeRectCropLayout(
      cropImage.naturalWidth || cropImage.width,
      cropImage.naturalHeight || cropImage.height,
      CROP_VIEW_W,
      CROP_VIEW_H,
      zoom,
      offset.x,
      offset.y
    );

    ctx.clearRect(0, 0, CROP_VIEW_W, CROP_VIEW_H);
    ctx.drawImage(cropImage, layout.drawX, layout.drawY, layout.drawW, layout.drawH);

    // Subtle horizontal frame guide + driver window hint circle
    ctx.save();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, CROP_VIEW_W - 8, CROP_VIEW_H - 8);

    // Dashed circle hinting where Osama's face will appear on the car
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(CROP_VIEW_W * 0.56, CROP_VIEW_H * 0.36, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }, [cropImage, zoom, offset]);

  useEffect(() => {
    drawCropPreview();
  }, [drawCropPreview]);

  const handleSelectPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMessage(null);

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      const img = new Image();
      img.onload = () => {
        setZoom(1.1);
        setOffset({ x: 0, y: 0 });
        setCropImage(img);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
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

      const layout = computeRectCropLayout(
        cropImage.naturalWidth || cropImage.width,
        cropImage.naturalHeight || cropImage.height,
        CROP_VIEW_W,
        CROP_VIEW_H,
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

  const handleSave = () => {
    if (!cropImage) return;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = EXPORT_W;
    exportCanvas.height = EXPORT_H;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    const layout = computeRectCropLayout(
      cropImage.naturalWidth || cropImage.width,
      cropImage.naturalHeight || cropImage.height,
      CROP_VIEW_W,
      CROP_VIEW_H,
      zoom,
      offset.x,
      offset.y
    );

    const scaleX = EXPORT_W / CROP_VIEW_W;
    const scaleY = EXPORT_H / CROP_VIEW_H;

    ctx.drawImage(
      cropImage,
      layout.drawX * scaleX,
      layout.drawY * scaleY,
      layout.drawW * scaleX,
      layout.drawH * scaleY
    );

    let dataUrl = exportCanvas.toDataURL('image/webp', 0.82);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = exportCanvas.toDataURL('image/jpeg', 0.82);
    }

    const saved = saveCustomCar(dataUrl);
    if (saved) {
      setCustomCarUrl(dataUrl);
      setCropImage(null);
      setMessage('تم حفظ صورة سيارة أسامة بنجاح! ستظهر الآن في رحلة فلسطين وتُزامن مع السحابة.');
      onSaved?.();
    } else {
      setMessage('تعذّر حفظ الصورة، يرجى اختيار صورة أصغر حجماً.');
    }
  };

  const handleDelete = () => {
    deleteCustomCar();
    setCustomCarUrl(null);
    setCropImage(null);
    setMessage('تمت العودة إلى سيارة الشاص الافتراضية.');
    onSaved?.();
  };

  return (
    <div
      className={`${
        compact ? 'rounded-3xl bg-amber-50/75 p-4' : 'clay-surface-warm p-4'
      } space-y-3 border-2 border-emerald-200/85`}
      data-testid="custom-car-section"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h4 className="font-display text-base font-black text-stone-900 flex items-center gap-1.5">
            <Car className="h-4 w-4 text-emerald-600" />
            <span>صورة سيارة أسامة</span>
          </h4>
          <p className="text-xs font-bold text-stone-500">
            ارفع صورة سيارة حقيقية لأسامة ليقودها في رحلة فلسطين (أو استخدم الشاص الافتراضي)
          </p>
        </div>

        {/* Live Mini Preview */}
        <div className="relative h-14 w-24 rounded-2xl bg-sky-50 border border-emerald-200 overflow-hidden shrink-0 flex items-center justify-center p-1">
          {customCarUrl ? (
            <>
              <img
                src={customCarUrl}
                alt="سيارة أسامة المخصصة"
                className="h-full w-full rounded-xl object-cover"
              />
              {avatarUrl && (
                <img
                  src={avatarUrl}
                  alt=""
                  className="absolute top-1.5 right-5 h-6 w-6 rounded-full border-2 border-amber-400 object-cover shadow-sm"
                />
              )}
            </>
          ) : (
            <OsamaHeroAvatar mode="driver" companion={companion} className="w-full h-auto" />
          )}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleSelectPhoto}
        data-testid="custom-car-file-input"
        className="hidden"
      />

      {!cropImage ? (
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="clay-btn flex min-h-[48px] flex-1 items-center justify-center gap-2 bg-emerald-600 px-4 py-2 font-display text-sm font-black text-white cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            <span>{customCarUrl ? 'تغيير صورة السيارة' : 'رفع صورة سيارة حقيقية'}</span>
          </button>

          {customCarUrl && (
            <button
              type="button"
              onClick={handleDelete}
              className="clay-tile flex min-h-[48px] items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-extrabold text-rose-600 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>العودة للشاص الافتراضي</span>
            </button>
          )}
        </div>
      ) : (
        <div
          className="rounded-3xl bg-white p-4 shadow-inner space-y-3"
          data-testid="car-cropper-panel"
        >
          <p className="text-center font-display text-xs font-extrabold text-stone-700">
            اسحب صورة السيارة واضبط التكبير بحيث تظهر نافذة السائق قريبة من الدائرة المنقّطة
          </p>

          <div className="flex justify-center">
            <canvas
              ref={cropCanvasRef}
              width={CROP_VIEW_W}
              height={CROP_VIEW_H}
              data-testid="car-cropper-canvas"
              onPointerDown={handlePointerDown}
              className="rounded-2xl border-2 border-stone-200 cursor-grab active:cursor-grabbing touch-none shadow-md max-w-full"
            />
          </div>

          <div className="flex items-center gap-2.5 px-2">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
              aria-label="تصغير صورة السيارة"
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
              aria-label="تكبير وتصغير صورة السيارة"
              className="flex-1 accent-emerald-600 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))}
              aria-label="تكبير صورة السيارة"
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
              onClick={handleSave}
              className="clay-btn flex min-h-[46px] flex-1 items-center justify-center gap-2 bg-emerald-600 px-4 py-2 font-display text-sm font-black text-white cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>حفظ السيارة</span>
            </button>
          </div>
        </div>
      )}

      {message && (
        <p className="text-xs font-extrabold text-emerald-700 leading-relaxed">{message}</p>
      )}
    </div>
  );
};
