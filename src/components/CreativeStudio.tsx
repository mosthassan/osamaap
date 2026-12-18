import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Paintbrush, Sparkles, Trash2, Volume2 } from 'lucide-react';
import { playAudio, playDadPraiseOrSpeak, playSound } from '../engine/audio';
import { GameItemSVG } from './ShasGraphics';
import { ConfettiBurst } from './ConfettiBurst';
import { GameItemIcon } from '../engine/types';

interface CreativeStudioProps {
  drawingsCount: number;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onSaveDrawing: (starsEarned: number) => void;
}

const COLORS = [
  { id: 'red', name: 'أحمر', hex: '#EF4444' },
  { id: 'amber', name: 'أصفر', hex: '#F59E0B' },
  { id: 'emerald', name: 'أخضر', hex: '#10B981' },
  { id: 'sky', name: 'أزرق', hex: '#0EA5E9' },
  { id: 'violet', name: 'بنفسجي', hex: '#8B5CF6' },
  { id: 'ink', name: 'أسود', hex: '#1E293B' },
];

type StampId = 'star' | 'heart' | 'football' | 'shas' | 'lion' | 'rocket';

const STAMPS: { id: StampId; label: string; icon: GameItemIcon }[] = [
  { id: 'star', label: 'ختم نجمة', icon: 'starShape' },
  { id: 'heart', label: 'ختم قلب', icon: 'heartShape' },
  { id: 'football', label: 'ختم كرة', icon: 'football' },
  { id: 'shas', label: 'ختم شاص', icon: 'shas' },
  { id: 'lion', label: 'ختم أسد', icon: 'lion' },
  { id: 'rocket', label: 'ختم صاروخ', icon: 'rocket' },
];

export const CreativeStudio: React.FC<CreativeStudioProps> = ({
  drawingsCount,
  voiceEnabled,
  sfxEnabled,
  onSaveDrawing,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  const [tool, setTool] = useState<'brush' | 'eraser' | 'stamp'>('brush');
  const [selectedColor, setSelectedColor] = useState('#EF4444');
  const [brushWidth, setBrushWidth] = useState(12);
  const [selectedStamp, setSelectedStamp] = useState<StampId>('star');
  const [hasDrawn, setHasDrawn] = useState(false);
  const [celebrationStars, setCelebrationStars] = useState<number | null>(null);

  useEffect(() => {
    void playAudio(
      'creative_intro',
      'ركن الإبداع! ارسم ولوّن وأضف الأختام الجميلة يا أسامة!',
      voiceEnabled
    );
    initWhiteCanvas();
  }, [voiceEnabled]);

  const initWhiteCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const drawStampAt = (ctx: CanvasRenderingContext2D, x: number, y: number, stamp: StampId) => {
    ctx.save();
    ctx.translate(x, y);

    if (stamp === 'star') {
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a1 = ((i * 72 - 90) * Math.PI) / 180;
        const a2 = (((i * 72 + 36) - 90) * Math.PI) / 180;
        if (i === 0) ctx.moveTo(Math.cos(a1) * 28, Math.sin(a1) * 28);
        else ctx.lineTo(Math.cos(a1) * 28, Math.sin(a1) * 28);
        ctx.lineTo(Math.cos(a2) * 12, Math.sin(a2) * 12);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (stamp === 'heart') {
      ctx.fillStyle = '#F43F5E';
      ctx.strokeStyle = '#9F1239';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.bezierCurveTo(-30, 4, -26, -24, 0, -8);
      ctx.bezierCurveTo(26, -24, 30, 4, 0, 22);
      ctx.fill();
      ctx.stroke();
    } else if (stamp === 'football') {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (stamp === 'shas') {
      ctx.fillStyle = '#F5C451';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-34, -10, 68, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7DD3FC';
      ctx.fillRect(0, -24, 22, 14);
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(-18, 16, 8, 0, Math.PI * 2);
      ctx.arc(18, 16, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (stamp === 'lion') {
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FCD34D';
      ctx.beginPath();
      ctx.arc(0, 2, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(-6, -2, 2.8, 0, Math.PI * 2);
      ctx.arc(6, -2, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (stamp === 'rocket') {
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.quadraticCurveTo(18, -4, 14, 20);
      ctx.lineTo(-14, 20);
      ctx.quadraticCurveTo(-18, -4, 0, -28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(-8, 20);
      ctx.lineTo(0, 32);
      ctx.lineTo(8, 20);
      ctx.fill();
    }

    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getCanvasPoint(e);
    setHasDrawn(true);

    if (tool === 'stamp') {
      playSound('stamp', sfxEnabled);
      drawStampAt(ctx, pt.x, pt.y, selectedStamp);
      return;
    }

    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPosRef.current = pt;

    ctx.beginPath();
    ctx.arc(pt.x, pt.y, (tool === 'eraser' ? 24 : brushWidth) / 2, 0, Math.PI * 2);
    ctx.fillStyle = tool === 'eraser' ? '#FFFFFF' : selectedColor;
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || tool === 'stamp') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || !lastPosRef.current) return;

    const pt = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : selectedColor;
    ctx.lineWidth = tool === 'eraser' ? 26 : brushWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    lastPosRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPosRef.current = null;
  };

  const handleSaveMasterpiece = () => {
    playSound('fanfare', sfxEnabled);
    void playDadPraiseOrSpeak(
      'win_creative',
      'لوحة رائعة جداً يا أسامة الفنان! أبدعت!',
      voiceEnabled
    );
    const reward = 4;
    setCelebrationStars(reward);
    onSaveDrawing(reward);
  };

  return (
    <section className="space-y-5" aria-label="ركن الإبداع">
      {/* Header */}
      <div className="clay-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              void playAudio(
                'creative_guide',
                'اختر لوناً وارسم بإصبعك، أو اختر ختماً واضغط على الورقة!',
                true
              )
            }
            aria-label="إعادة نطق التعليمات"
            className="clay-btn flex h-14 w-14 items-center justify-center rounded-full bg-purple-600 text-white cursor-pointer shrink-0"
          >
            <Volume2 className="h-7 w-7" />
          </button>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
              ركن الإبداع
            </h2>
            <p className="text-sm font-bold text-stone-500 tabular-nums">
              لوحاتك المحفوظة: {drawingsCount}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              playSound('kick', sfxEnabled);
              initWhiteCanvas();
            }}
            aria-label="مسح الورقة"
            className="clay-tile flex min-h-[56px] items-center gap-2 px-4 py-2 text-sm font-extrabold text-stone-700 cursor-pointer"
          >
            <Trash2 className="h-5 w-5 text-rose-500" />
            <span>ورقة جديدة</span>
          </button>

          <button
            type="button"
            disabled={!hasDrawn}
            onClick={handleSaveMasterpiece}
            className="clay-btn flex min-h-[56px] items-center gap-2 bg-emerald-600 px-5 py-2 font-display text-base font-black text-white cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="h-5 w-5" />
            <span>حفظ لوحتي</span>
          </button>
        </div>
      </div>

      {/* Tools + Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left/Top Tool Palette */}
        <div className="clay-card p-5 lg:col-span-4 space-y-5">
          {/* Colors */}
          <div>
            <p className="font-display text-sm font-black text-stone-700 mb-2.5">
              الألوان
            </p>
            <div className="grid grid-cols-3 gap-3">
              {COLORS.map((c) => {
                const active = tool === 'brush' && selectedColor === c.hex;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={`لون ${c.name}`}
                    onClick={() => {
                      setSelectedColor(c.hex);
                      setTool('brush');
                      void playAudio('', c.name, voiceEnabled);
                    }}
                    className={`min-h-[56px] rounded-2xl border-4 transition-transform cursor-pointer ${
                      active ? 'scale-105 border-stone-900 shadow-lg' : 'border-white shadow-sm'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          </div>

          {/* Brush Size & Eraser */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setTool('brush');
                setBrushWidth((w) => (w === 12 ? 22 : 12));
              }}
              aria-label="تغيير حجم الفرشاة"
              className={`clay-tile flex min-h-[56px] flex-1 items-center justify-center gap-2 px-3 py-2 font-display text-sm font-extrabold cursor-pointer ${
                tool === 'brush' ? 'bg-purple-100 border-purple-500 text-purple-900' : 'text-stone-700'
              }`}
            >
              <Paintbrush className="h-5 w-5" />
              <span>{brushWidth > 14 ? 'فرشاة كبيرة' : 'فرشاة عادية'}</span>
            </button>

            <button
              type="button"
              onClick={() => setTool('eraser')}
              aria-label="ممحاة"
              className={`clay-tile flex min-h-[56px] flex-1 items-center justify-center gap-2 px-3 py-2 font-display text-sm font-extrabold cursor-pointer ${
                tool === 'eraser' ? 'bg-amber-100 border-amber-500 text-amber-900' : 'text-stone-700'
              }`}
            >
              <Eraser className="h-5 w-5" />
              <span>ممحاة</span>
            </button>
          </div>

          {/* Fun Stamps */}
          <div>
            <p className="font-display text-sm font-black text-stone-700 mb-2.5">
              أختام ممتعة
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {STAMPS.map((st) => {
                const active = tool === 'stamp' && selectedStamp === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    aria-label={st.label}
                    onClick={() => {
                      setSelectedStamp(st.id);
                      setTool('stamp');
                      void playAudio('', st.label, voiceEnabled);
                    }}
                    className={`clay-tile flex min-h-[64px] items-center justify-center p-2 cursor-pointer ${
                      active ? 'bg-amber-100 border-amber-500 ring-2 ring-amber-300' : ''
                    }`}
                  >
                    <GameItemSVG icon={st.icon} className="w-11 h-11" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Drawing Canvas */}
        <div className="clay-card p-4 lg:col-span-8">
          <div className="clay-inset overflow-hidden rounded-3xl p-2">
            <canvas
              ref={canvasRef}
              width={720}
              height={480}
              data-testid="creative-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-auto rounded-2xl bg-white cursor-crosshair touch-none block"
            />
          </div>
        </div>
      </div>

      <ConfettiBurst
        visible={celebrationStars !== null}
        starsEarned={celebrationStars ?? 0}
        title="يا لك من فنان مبدع!"
        subtitle="لوحتك جميلة جداً يا أسامة، كسبت عملات ذهبية!"
        onContinue={() => {
          setCelebrationStars(null);
          initWhiteCanvas();
        }}
      />
    </section>
  );
};
