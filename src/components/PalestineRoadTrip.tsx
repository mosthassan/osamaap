import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  Car,
  Check,
  Flag,
  Fuel,
  Heart,
  Home,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { CompanionConfig, ShasColorId } from '../engine/types';
import {
  createInitialCollectibles,
  findNextPendingGate,
  FLAG_PARTS,
  FlagPartId,
  getRoadBiome,
  isFlagCompletelyColored,
  PALESTINE_GATES,
  PALESTINE_TRIP_REWARD_STARS,
  PalestineGateDef,
  RoadCollectible,
} from '../engine/palestineTrip';
import {
  AVATAR_CHANGED_EVENT,
  CUSTOM_CAR_CHANGED_EVENT,
  loadCustomCar,
  loadOsamaAvatar,
} from '../engine/storage';
import { playAudio, playDadPraiseOrSpeak, playSound, stopAllAudio } from '../engine/audio';
import { ConfettiBurst } from './ConfettiBurst';
import { CustomCarUploader } from './CustomCarUploader';
import { GoldCoinSVG } from './CoinChestGraphics';
import { OsamaHeroAvatar } from './OsamaHeroAvatar';

interface PalestineRoadTripProps {
  companion: CompanionConfig;
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onCollectRoadStar: () => void;
  onCompleteTrip: (bonusStars: number) => void;
  onGoHome: () => void;
}

const BODY_PALETTE: Record<ShasColorId, { main: string; dark: string }> = {
  sand: { main: '#F5C451', dark: '#D99B16' },
  crimson: { main: '#EF4444', dark: '#B91C1C' },
  sky: { main: '#38BDF8', dark: '#0284C7' },
  emerald: { main: '#10B981', dark: '#047857' },
  rally: { main: '#F97316', dark: '#C2410C' },
};

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

interface FloatingPop {
  x: number;
  y: number;
  vy: number;
  alpha: number;
  text: string;
}

const DomeOfTheRockSVG: React.FC<{ className?: string }> = ({ className = 'w-full h-44' }) => (
  <svg viewBox="0 0 360 190" className={className} role="img" aria-label="قبة الصخرة والمسجد الأقصى">
    <defs>
      <linearGradient id="alqudsSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0EA5E9" />
        <stop offset="65%" stopColor="#BAE6FD" />
        <stop offset="100%" stopColor="#FEF08A" />
      </linearGradient>
      <linearGradient id="goldenDome" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="45%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
    </defs>

    {/* Sky */}
    <rect x="0" y="0" width="360" height="190" rx="22" fill="url(#alqudsSky)" />
    {/* Soft Sun Glow */}
    <circle cx="300" cy="40" r="24" fill="#FDE047" opacity="0.92" />
    <circle cx="300" cy="40" r="34" fill="#FEF08A" opacity="0.35" />

    {/* Distant Jerusalem Stone Walls */}
    <rect x="14" y="128" width="332" height="44" rx="6" fill="#E7D3B0" stroke="#B08D57" strokeWidth="2" />
    {/* Battlements */}
    {[24, 52, 80, 108, 240, 268, 296, 324].map((x) => (
      <rect key={x} x={x} y="120" width="16" height="10" rx="2" fill="#D6B98C" stroke="#B08D57" strokeWidth="1.5" />
    ))}

    {/* Olive Cypress Trees */}
    <ellipse cx="48" cy="126" rx="14" ry="26" fill="#15803D" />
    <ellipse cx="312" cy="126" rx="14" ry="26" fill="#15803D" />
    <rect x="45" y="146" width="6" height="16" fill="#78350F" />
    <rect x="309" y="146" width="6" height="16" fill="#78350F" />

    {/* Crescent Finial */}
    <line x1="180" y1="16" x2="180" y2="34" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M180 12 A7 7 0 1 0 186 22 A5.5 5.5 0 1 1 180 12 Z" fill="#FDE047" stroke="#B45309" strokeWidth="1" />

    {/* Golden Dome */}
    <path
      d="M126 88 C126 42, 150 28, 180 28 C210 28, 234 42, 234 88 Z"
      fill="url(#goldenDome)"
      stroke="#92400E"
      strokeWidth="2.5"
    />
    {/* Dome Highlight */}
    <path d="M148 76 C152 50, 165 39, 178 36" fill="none" stroke="#FEF9C3" strokeWidth="4" strokeLinecap="round" opacity="0.7" />

    {/* Drum under dome */}
    <rect x="128" y="86" width="104" height="18" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
    {[140, 158, 176, 194, 212].map((x) => (
      <rect key={x} x={x} y="90" width="8" height="10" rx="4" fill="#FDE047" />
    ))}

    {/* Octagonal Sanctuary Body */}
    <rect x="92" y="104" width="176" height="58" rx="4" fill="#F8FAFC" stroke="#0369A1" strokeWidth="2.5" />
    {/* Blue Mosaic Upper Band */}
    <rect x="92" y="104" width="176" height="22" fill="#0284C7" />
    {/* Arches */}
    {[104, 130, 156, 182, 208, 234].map((x, idx) => (
      <path
        key={x}
        d={`M${x} 162 L${x} 136 Q${x + 10} 124 ${x + 20} 136 L${x + 20} 162 Z`}
        fill={idx === 2 || idx === 3 ? '#1E3A8A' : '#E2E8F0'}
        stroke="#0369A1"
        strokeWidth="1.5"
      />
    ))}

    {/* Courtyard Floor */}
    <rect x="0" y="162" width="360" height="28" fill="#D6C3A5" />
    <line x1="0" y1="162" x2="360" y2="162" stroke="#A68A64" strokeWidth="2.5" />
  </svg>
);

const KaabaSVG: React.FC<{ className?: string }> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <rect x="16" y="18" width="68" height="66" rx="6" fill="#1C1917" stroke="#0C0A09" strokeWidth="3" />
    <rect x="16" y="30" width="68" height="10" fill="#FACC15" />
    <rect x="52" y="48" width="14" height="26" rx="2" fill="#EAB308" stroke="#FEF08A" strokeWidth="1.5" />
    <rect x="12" y="84" width="76" height="6" rx="3" fill="#D6D3D1" />
  </svg>
);

const RamadanCrescentSVG: React.FC<{ className?: string }> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <circle cx="50" cy="50" r="42" fill="#1E3A8A" />
    <path
      d="M58 22 C40 24, 30 39, 34 56 C38 73, 55 81, 70 73 C56 75, 45 64, 46 49 C47 36, 54 27, 64 23 Z"
      fill="#FACC15"
    />
    <polygon
      points="70,30 73,37 80,37 74,41 76,48 70,44 64,48 66,41 60,37 67,37"
      fill="#FEF08A"
    />
  </svg>
);

export const PalestineRoadTrip: React.FC<PalestineRoadTripProps> = ({
  companion,
  voiceEnabled,
  sfxEnabled,
  onCollectRoadStar,
  onCompleteTrip,
  onGoHome,
}) => {
  // UI milestone state (updated ONLY on discrete events, NEVER at 60Hz!)
  const [phase, setPhase] = useState<'ready' | 'driving' | 'gate' | 'victory'>('ready');
  const [hudProgress, setHudProgress] = useState(0);
  const [roadStarsCollected, setRoadStarsCollected] = useState(0);
  const [completedGates, setCompletedGates] = useState<number[]>([]);
  const [activeGate, setActiveGate] = useState<PalestineGateDef | null>(null);
  const [carCustomizerOpen, setCarCustomizerOpen] = useState(false);
  const [isGasHeld, setIsGasHeld] = useState(false);
  const [celebrateBurst, setCelebrateBurst] = useState(false);
  const [tripRewardClaimed, setTripRewardClaimed] = useState(false);

  // Per-gate interactive challenge state
  const [gateFeedback, setGateFeedback] = useState<string | null>(null);
  const [gateSolved, setGateSolved] = useState(false);
  const [pickedOranges, setPickedOranges] = useState<boolean[]>([false, false, false]);
  const [flagColored, setFlagColored] = useState<Record<FlagPartId, boolean>>({
    black: false,
    white: false,
    green: false,
    red: false,
  });
  const [gate4Step, setGate4Step] = useState<'flag' | 'kaaba' | 'ramadan' | 'done'>('flag');

  // Custom car & Osama face image state
  const [customCarUrl, setCustomCarUrl] = useState<string | null>(() => loadCustomCar());
  const [avatarUrl, setAvatarUrl] = useState<string | null>(() => loadOsamaAvatar());
  const customCarImgRef = useRef<HTMLImageElement | null>(null);
  const avatarImgRef = useRef<HTMLImageElement | null>(null);

  // 60fps simulation refs (zero React re-renders during driving!)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const speedRef = useRef(0);
  const wheelAngleRef = useRef(0);
  const roadOffsetRef = useRef(0);
  const bouncePhaseRef = useRef(0);
  const gasHeldRef = useRef(false);
  const hornFlashRef = useRef(0);
  const lastEngineSfxRef = useRef(0);
  const lastHudPctRef = useRef(0);
  const completedGatesRef = useRef<number[]>([]);
  const phaseRef = useRef<'ready' | 'driving' | 'gate' | 'victory'>('ready');
  const collectiblesRef = useRef<RoadCollectible[]>(createInitialCollectibles());
  const dustRef = useRef<DustParticle[]>([]);
  const popsRef = useRef<FloatingPop[]>([]);
  const companionRef = useRef(companion);

  useEffect(() => {
    companionRef.current = companion;
  }, [companion]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    completedGatesRef.current = completedGates;
  }, [completedGates]);

  // Listen to custom car & avatar updates
  useEffect(() => {
    const syncCar = () => setCustomCarUrl(loadCustomCar());
    const syncAvatar = () => setAvatarUrl(loadOsamaAvatar());
    window.addEventListener(CUSTOM_CAR_CHANGED_EVENT, syncCar);
    window.addEventListener(AVATAR_CHANGED_EVENT, syncAvatar);
    return () => {
      window.removeEventListener(CUSTOM_CAR_CHANGED_EVENT, syncCar);
      window.removeEventListener(AVATAR_CHANGED_EVENT, syncAvatar);
    };
  }, []);

  // Preload custom car HTMLImageElement for 60fps canvas rendering
  useEffect(() => {
    if (!customCarUrl) {
      customCarImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      customCarImgRef.current = img;
    };
    img.src = customCarUrl;
  }, [customCarUrl]);

  // Preload Osama face HTMLImageElement for 60fps canvas rendering
  useEffect(() => {
    if (!avatarUrl) {
      avatarImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      avatarImgRef.current = img;
    };
    img.src = avatarUrl;
  }, [avatarUrl]);

  // Initial Arabic voice welcome
  useEffect(() => {
    void playAudio(
      'palestine_intro',
      'أهلاً يا أسامة البطل! اليوم سننطلق في رحلة رائعة بسيارتنا إلى فلسطين الحبيبة والقدس الشريف! اضغط باستمرار على دواسة البنزين لننطلق!',
      voiceEnabled
    );
    return () => {
      stopAllAudio();
    };
  }, [voiceEnabled]);

  const openGateChallenge = useCallback(
    (gate: PalestineGateDef) => {
      gasHeldRef.current = false;
      setIsGasHeld(false);
      speedRef.current = 0;
      setActiveGate(gate);
      setGateFeedback(null);
      setGateSolved(false);
      setPickedOranges([false, false, false]);
      setFlagColored({ black: false, white: false, green: false, red: false });
      setGate4Step('flag');

      if (gate.index === 4) {
        phaseRef.current = 'victory';
        setPhase('victory');
        playSound('fanfare', sfxEnabled);
        void playAudio(gate.audioId, gate.audioText, voiceEnabled);
      } else {
        phaseRef.current = 'gate';
        setPhase('gate');
        playSound('chime', sfxEnabled);
        void playAudio(gate.audioId, gate.audioText, voiceEnabled);
      }
    },
    [sfxEnabled, voiceEnabled]
  );

  // Trigger gas pedal
  const startGas = useCallback(() => {
    if (phaseRef.current === 'gate' || phaseRef.current === 'victory') return;
    if (phaseRef.current === 'ready') {
      phaseRef.current = 'driving';
      setPhase('driving');
    }
    gasHeldRef.current = true;
    setIsGasHeld(true);
    const now = performance.now();
    if (now - lastEngineSfxRef.current > 650) {
      lastEngineSfxRef.current = now;
      playSound('engine', sfxEnabled);
    }
  }, [sfxEnabled]);

  const stopGas = useCallback(() => {
    gasHeldRef.current = false;
    setIsGasHeld(false);
  }, []);

  const handleHorn = useCallback(() => {
    hornFlashRef.current = 0.55;
    playSound('horn', sfxEnabled);
  }, [sfxEnabled]);

  // Keyboard support (ArrowRight / Space to drive, H for horn)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (carCustomizerOpen) return;
      if (e.code === 'ArrowRight' || e.code === 'Space') {
        if (phaseRef.current === 'ready' || phaseRef.current === 'driving') {
          e.preventDefault();
          startGas();
        }
      } else if (e.key === 'h' || e.key === 'H') {
        handleHorn();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight' || e.code === 'Space') {
        stopGas();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [carCustomizerOpen, handleHorn, startGas, stopGas]);

  // Tap directly on canvas to collect nearby stars
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current === 'gate' || phaseRef.current === 'victory') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const width = rect.width;
    const height = rect.height;
    const roadTopY = height * 0.67;
    const carScreenX = Math.max(84, width * 0.24);
    const pxPerPct = 34;

    for (const item of collectiblesRef.current) {
      if (item.collected) continue;
      const itemX = carScreenX + (item.progress - progressRef.current) * pxPerPct;
      const itemY = roadTopY - item.laneOffset;
      const dist = Math.hypot(clickX - itemX, clickY - itemY);
      if (dist <= 44) {
        item.collected = true;
        playSound('chime', sfxEnabled);
        setRoadStarsCollected((c) => c + 1);
        onCollectRoadStar();
        popsRef.current.push({
          x: itemX,
          y: itemY,
          vy: -42,
          alpha: 1,
          text: '+1 ★',
        });
        break;
      }
    }
  };

  // Main 60fps Canvas Render & Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();
    let viewW = canvas.clientWidth || 720;
    let viewH = canvas.clientHeight || 320;

    const resizeCanvas = () => {
      const parent = stageContainerRef.current;
      if (!parent) return;
      viewW = Math.max(280, parent.clientWidth);
      viewH = Math.max(240, parent.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    if (stageContainerRef.current) ro.observe(stageContainerRef.current);

    const drawStarShape = (cx: number, cy: number, outerR: number, innerR: number, rot: number) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const drawDefaultShas = (
      x: number,
      y: number,
      bounceY: number,
      wheelRot: number,
      faceImg: HTMLImageElement | null
    ) => {
      const palette = BODY_PALETTE[companionRef.current.color] || BODY_PALETTE.sand;
      ctx.save();
      ctx.translate(x, y + bounceY);

      // Ground shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
      ctx.beginPath();
      ctx.ellipse(0, 30 - bounceY * 0.5, 68, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rear Pickup Bed
      ctx.fillStyle = palette.main;
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-64, -14, 62, 34, 8);
      ctx.fill();
      ctx.stroke();

      // Palestine Mini Flag mounted on Pickup Bed!
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-54, -14);
      ctx.lineTo(-54, -46);
      ctx.stroke();
      const wave = Math.sin(bouncePhaseRef.current * 2.2) * 2.5;
      // Black/White/Green stripes + Red triangle
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(-54, -46 + wave * 0.3, 28, 6);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-54, -40 + wave * 0.3, 28, 6);
      ctx.fillStyle = '#15803D';
      ctx.fillRect(-54, -34 + wave * 0.3, 28, 6);
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(-54, -46 + wave * 0.3);
      ctx.lineTo(-42, -37 + wave * 0.3);
      ctx.lineTo(-54, -28 + wave * 0.3);
      ctx.closePath();
      ctx.fill();

      // Cab + Hood
      ctx.fillStyle = palette.main;
      ctx.beginPath();
      ctx.moveTo(-12, -14);
      ctx.lineTo(-4, -42);
      ctx.lineTo(30, -42);
      ctx.lineTo(44, -14);
      ctx.lineTo(66, -12);
      ctx.quadraticCurveTo(72, -12, 72, -4);
      ctx.lineTo(72, 20);
      ctx.lineTo(-12, 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Accent Stripe
      ctx.fillStyle = palette.dark;
      ctx.fillRect(-58, 6, 124, 6);

      // Driver Window Frame
      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.roundRect(0, -37, 32, 24, 6);
      ctx.fill();
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Osama's Face inside Cab Window
      ctx.save();
      ctx.beginPath();
      ctx.arc(16, -25, 11.5, 0, Math.PI * 2);
      ctx.clip();
      if (faceImg) {
        ctx.drawImage(faceImg, 4.5, -36.5, 23, 23);
      } else {
        ctx.fillStyle = '#FCD9B6';
        ctx.fillRect(4, -37, 24, 24);
        ctx.fillStyle = '#1C1917';
        ctx.beginPath();
        ctx.arc(12, -26, 1.8, 0, Math.PI * 2);
        ctx.arc(20, -26, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(16, -23, 4, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(16, -25, 11.5, 0, Math.PI * 2);
      ctx.stroke();

      // Headlight
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.roundRect(65, -4, 7, 10, 3);
      ctx.fill();

      // Rotating Wheels
      const drawWheel = (wx: number) => {
        ctx.save();
        ctx.translate(wx, 20);
        ctx.rotate(wheelRot);
        ctx.fillStyle = '#1F2937';
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = companionRef.current.tire === 'gold' ? '#FACC15' : '#E5E7EB';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.lineTo(7, 0);
        ctx.moveTo(0, -7);
        ctx.lineTo(0, 7);
        ctx.stroke();
        ctx.restore();
      };
      drawWheel(-38);
      drawWheel(42);

      ctx.restore();
    };

    const drawCustomCar = (
      x: number,
      y: number,
      bounceY: number,
      carImg: HTMLImageElement,
      faceImg: HTMLImageElement | null
    ) => {
      ctx.save();
      ctx.translate(x, y + bounceY);

      // Ground shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 32 - bounceY * 0.5, 70, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rounded custom car photo badge
      const carW = 148;
      const carH = 88;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-carW / 2, -carH + 26, carW, carH, 18);
      ctx.clip();
      ctx.drawImage(carImg, -carW / 2, -carH + 26, carW, carH);
      ctx.restore();

      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-carW / 2, -carH + 26, carW, carH, 18);
      ctx.stroke();

      // Osama's circular driver face composited on driver window area
      const faceX = 12;
      const faceY = -28;
      ctx.save();
      ctx.beginPath();
      ctx.arc(faceX, faceY, 17, 0, Math.PI * 2);
      ctx.clip();
      if (faceImg) {
        ctx.drawImage(faceImg, faceX - 17, faceY - 17, 34, 34);
      } else {
        ctx.fillStyle = '#FCD9B6';
        ctx.fillRect(faceX - 17, faceY - 17, 34, 34);
        ctx.fillStyle = '#1C1917';
        ctx.beginPath();
        ctx.arc(faceX - 5, faceY - 2, 2.2, 0, Math.PI * 2);
        ctx.arc(faceX + 5, faceY - 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(faceX, faceY + 2, 5, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(faceX, faceY, 17, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    };

    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Update driving physics
      const canDrive = phaseRef.current === 'ready' || phaseRef.current === 'driving';
      if (canDrive && gasHeldRef.current) {
        speedRef.current = Math.min(8.2, speedRef.current + 18 * dt);
        if (now - lastEngineSfxRef.current > 850) {
          lastEngineSfxRef.current = now;
          playSound('engine', sfxEnabled);
        }
      } else {
        speedRef.current = Math.max(0, speedRef.current - 22 * dt);
      }

      if (speedRef.current > 0.05 && canDrive) {
        const deltaProgress = speedRef.current * dt;
        progressRef.current = Math.min(100, progressRef.current + deltaProgress);
        roadOffsetRef.current += deltaProgress * 34;
        wheelAngleRef.current += deltaProgress * 0.95;
        bouncePhaseRef.current += dt * 16;

        // Spawn gentle dust puff behind wheels
        if (Math.random() < 0.35) {
          const carScreenX = Math.max(84, viewW * 0.24);
          const roadTopY = viewH * 0.67;
          dustRef.current.push({
            x: carScreenX - 58,
            y: roadTopY + 18 + (Math.random() * 8 - 4),
            vx: -45 - Math.random() * 35,
            vy: -12 - Math.random() * 14,
            r: 5 + Math.random() * 5,
            alpha: 0.6,
          });
        }

        // Check collectible gold coin auto-pickup by car
        for (const item of collectiblesRef.current) {
          if (!item.collected && Math.abs(item.progress - progressRef.current) < 2.2) {
            item.collected = true;
            playSound('coin_drop', sfxEnabled);
            setRoadStarsCollected((c) => c + 1);
            onCollectRoadStar();
            const carScreenX = Math.max(84, viewW * 0.24);
            const roadTopY = viewH * 0.67;
            popsRef.current.push({
              x: carScreenX + 20,
              y: roadTopY - 46,
              vy: -44,
              alpha: 1,
              text: '+1 🪙',
            });
          }
        }

        // Sync rounded HUD progress only when integer changes (never 60Hz spam)
        const roundedPct = Math.round(progressRef.current);
        if (roundedPct !== lastHudPctRef.current) {
          lastHudPctRef.current = roundedPct;
          setHudProgress(roundedPct);
        }

        // Check if car reached next pending gate
        const nextGate = findNextPendingGate(progressRef.current, completedGatesRef.current);
        if (nextGate) {
          progressRef.current = nextGate.stopProgress;
          lastHudPctRef.current = Math.round(nextGate.stopProgress);
          setHudProgress(lastHudPctRef.current);
          openGateChallenge(nextGate);
        }
      }

      if (hornFlashRef.current > 0) {
        hornFlashRef.current = Math.max(0, hornFlashRef.current - dt);
      }

      // ======================================================================
      // Render Scene
      // ======================================================================
      const prog = progressRef.current;
      const biome = getRoadBiome(prog);
      const roadTopY = viewH * 0.67;
      const carScreenX = Math.max(84, viewW * 0.24);
      const pxPerPct = 34;

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, roadTopY);
      skyGrad.addColorStop(0, biome.skyTop);
      skyGrad.addColorStop(1, biome.skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, viewW, viewH);

      // Sun
      const sunX = viewW - 72;
      const sunY = 48;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
      ctx.fill();

      // Parallax Clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 250 - roadOffsetRef.current * 0.14) % (viewW + 180) + (viewW + 180)) % (viewW + 180) - 90;
        const cy = 34 + (i % 2) * 26;
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.arc(cx + 18, cy - 6, 22, 0, Math.PI * 2);
        ctx.arc(cx + 38, cy, 16, 0, Math.PI * 2);
        ctx.fill();
      }

      // Far Parallax Hills / Mountains
      ctx.fillStyle = biome.farHill;
      ctx.beginPath();
      ctx.moveTo(0, roadTopY);
      for (let x = 0; x <= viewW + 40; x += 24) {
        const worldX = x + roadOffsetRef.current * 0.25;
        const h = Math.sin(worldX * 0.008) * 34 + Math.cos(worldX * 0.015) * 16;
        ctx.lineTo(x, roadTopY - 56 - h);
      }
      ctx.lineTo(viewW, roadTopY);
      ctx.closePath();
      ctx.fill();

      // Near Parallax Hills
      ctx.fillStyle = biome.nearHill;
      ctx.beginPath();
      ctx.moveTo(0, roadTopY);
      for (let x = 0; x <= viewW + 40; x += 20) {
        const worldX = x + roadOffsetRef.current * 0.5;
        const h = Math.sin(worldX * 0.012 + 1.4) * 22 + 14;
        ctx.lineTo(x, roadTopY - 24 - h);
      }
      ctx.lineTo(viewW, roadTopY);
      ctx.closePath();
      ctx.fill();

      // Ground Shoulder Strip
      ctx.fillStyle = biome.groundColor;
      ctx.fillRect(0, roadTopY - 12, viewW, 18);

      // Biome Scenery Landmarks (Desert dunes/palms -> Olive trees -> Orange trees -> Dome of the Rock)
      const spacing = 135;
      const startIdx = Math.floor((roadOffsetRef.current * 0.85 - 120) / spacing);
      for (let i = startIdx; i < startIdx + Math.ceil(viewW / spacing) + 3; i++) {
        const sx = i * spacing - roadOffsetRef.current * 0.85;
        if (sx < -90 || sx > viewW + 90) continue;

        if (prog < 25) {
          // Desert Palm Tree
          ctx.fillStyle = '#92400E';
          ctx.fillRect(sx - 4, roadTopY - 46, 8, 38);
          ctx.fillStyle = '#15803D';
          for (let a = -2; a <= 2; a++) {
            ctx.beginPath();
            ctx.ellipse(sx + a * 11, roadTopY - 48 + Math.abs(a) * 3, 14, 5, a * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (prog < 55) {
          // Palestinian Olive Tree
          ctx.fillStyle = '#78350F';
          ctx.fillRect(sx - 5, roadTopY - 38, 10, 30);
          ctx.fillStyle = '#4D7C0F';
          ctx.beginPath();
          ctx.arc(sx, roadTopY - 50, 22, 0, Math.PI * 2);
          ctx.arc(sx - 15, roadTopY - 42, 16, 0, Math.PI * 2);
          ctx.arc(sx + 15, roadTopY - 42, 16, 0, Math.PI * 2);
          ctx.fill();
          // Tiny olives
          ctx.fillStyle = '#1C1917';
          ctx.beginPath();
          ctx.arc(sx - 8, roadTopY - 46, 2.6, 0, Math.PI * 2);
          ctx.arc(sx + 9, roadTopY - 52, 2.6, 0, Math.PI * 2);
          ctx.arc(sx + 2, roadTopY - 40, 2.6, 0, Math.PI * 2);
          ctx.fill();
        } else if (prog < 80) {
          // Jaffa Orange Tree
          ctx.fillStyle = '#78350F';
          ctx.fillRect(sx - 5, roadTopY - 36, 10, 28);
          ctx.fillStyle = '#15803D';
          ctx.beginPath();
          ctx.arc(sx, roadTopY - 50, 23, 0, Math.PI * 2);
          ctx.fill();
          // Glowing Jaffa Oranges
          ctx.fillStyle = '#FB923C';
          [
            [-9, -54],
            [8, -56],
            [-4, -42],
            [11, -43],
          ].forEach(([ox, oy]) => {
            ctx.beginPath();
            ctx.arc(sx + ox, roadTopY + oy, 4.5, 0, Math.PI * 2);
            ctx.fill();
          });
        } else {
          // Jerusalem Stone Arch Column
          ctx.fillStyle = '#E7D3B0';
          ctx.strokeStyle = '#B08D57';
          ctx.lineWidth = 2;
          ctx.fillRect(sx - 14, roadTopY - 42, 28, 34);
          ctx.strokeRect(sx - 14, roadTopY - 42, 28, 34);
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(sx, roadTopY - 26, 7, Math.PI, 0);
          ctx.fill();
        }
      }

      // Approaching Al-Quds Golden Dome Landmark when progress >= 72%
      if (prog >= 72) {
        const domeX = carScreenX + (99 - prog) * pxPerPct + 48;
        if (domeX < viewW + 140) {
          ctx.save();
          ctx.translate(domeX, roadTopY - 10);
          // Stone sanctuary
          ctx.fillStyle = '#F8FAFC';
          ctx.strokeStyle = '#0369A1';
          ctx.lineWidth = 2;
          ctx.fillRect(-52, -46, 104, 46);
          ctx.strokeRect(-52, -46, 104, 46);
          ctx.fillStyle = '#0284C7';
          ctx.fillRect(-52, -46, 104, 14);
          // Golden dome
          ctx.fillStyle = '#F59E0B';
          ctx.strokeStyle = '#92400E';
          ctx.beginPath();
          ctx.arc(0, -46, 36, Math.PI, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Crescent tip
          ctx.strokeStyle = '#B45309';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(0, -82);
          ctx.lineTo(0, -96);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Asphalt Road
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, roadTopY, viewW, viewH - roadTopY);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(0, roadTopY, viewW, 4);

      // Dashed Road Lines
      ctx.fillStyle = '#FEF08A';
      const dashSpacing = 74;
      const dashOffset = roadOffsetRef.current % dashSpacing;
      const midRoadY = roadTopY + (viewH - roadTopY) * 0.45;
      for (let x = -dashOffset; x < viewW + dashSpacing; x += dashSpacing) {
        ctx.beginPath();
        ctx.roundRect(x, midRoadY, 38, 6, 3);
        ctx.fill();
      }

      // Upcoming Gate Signposts on Road
      for (const gate of PALESTINE_GATES) {
        const gx = carScreenX + (gate.stopProgress - prog) * pxPerPct;
        if (gx < -40 || gx > viewW + 60) continue;
        const passed = completedGatesRef.current.includes(gate.index);
        ctx.save();
        ctx.fillStyle = '#78350F';
        ctx.fillRect(gx - 3, roadTopY - 62, 6, 62);
        ctx.fillStyle = passed ? '#16A34A' : '#DC2626';
        ctx.beginPath();
        ctx.roundRect(gx - 38, roadTopY - 82, 76, 26, 10);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px Cairo, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(gate.shortLabel, gx, roadTopY - 69);
        ctx.restore();
      }

      // Collectible Stars & Gifts along Road
      const pulse = Math.sin(now * 0.005) * 4;
      for (const item of collectiblesRef.current) {
        if (item.collected) continue;
        const ix = carScreenX + (item.progress - prog) * pxPerPct;
        if (ix < -30 || ix > viewW + 30) continue;
        const iy = roadTopY - item.laneOffset + pulse;

        ctx.save();
        if (item.kind === 'star') {
          ctx.fillStyle = '#FACC15';
          ctx.strokeStyle = '#92400E';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(ix, iy, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(ix, iy, 10, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#B45309';
          drawStarShape(ix, iy, 6.5, 3, now * 0.002);
          ctx.fill();
        } else {
          ctx.fillStyle = '#EF4444';
          ctx.strokeStyle = '#991B1B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(ix - 13, iy - 13, 26, 26, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(ix - 3, iy - 13, 6, 26);
          ctx.fillRect(ix - 13, iy - 3, 26, 6);
        }
        ctx.restore();
      }

      // Update & Draw Dust Particles
      for (let i = dustRef.current.length - 1; i >= 0; i--) {
        const p = dustRef.current[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += 10 * dt;
        p.alpha -= 1.2 * dt;
        if (p.alpha <= 0) {
          dustRef.current.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(245, 222, 179, ${p.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Car (Custom Photo OR Default Shas)
      const carY = roadTopY + 4;
      const bounceY = speedRef.current > 0.2 ? Math.sin(bouncePhaseRef.current) * 3 : 0;
      if (customCarImgRef.current) {
        drawCustomCar(carScreenX, carY, bounceY, customCarImgRef.current, avatarImgRef.current);
      } else {
        drawDefaultShas(carScreenX, carY, bounceY, wheelAngleRef.current, avatarImgRef.current);
      }

      // Horn visual sound waves
      if (hornFlashRef.current > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(250, 204, 21, ${Math.min(1, hornFlashRef.current * 2)})`;
        ctx.lineWidth = 3.5;
        for (let r = 1; r <= 2; r++) {
          ctx.beginPath();
          ctx.arc(carScreenX + 74, carY - 12, 12 + r * 12, -0.6, 0.6);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Floating "+1 ★" Pops
      for (let i = popsRef.current.length - 1; i >= 0; i--) {
        const pop = popsRef.current[i];
        pop.y += pop.vy * dt;
        pop.alpha -= 1.15 * dt;
        if (pop.alpha <= 0) {
          popsRef.current.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = pop.alpha;
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 3;
        ctx.font = '900 18px Cairo, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }

      animId = window.requestAnimationFrame(frame);
    };

    animId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [onCollectRoadStar, openGateChallenge, sfxEnabled]);

  // Complete current gate & resume driving
  const finishGateAndResume = (gate: PalestineGateDef) => {
    const nextCompleted = completedGates.includes(gate.index)
      ? completedGates
      : [...completedGates, gate.index];
    completedGatesRef.current = nextCompleted;
    setCompletedGates(nextCompleted);
    setActiveGate(null);
    setGateSolved(false);
    setGateFeedback(null);
    phaseRef.current = 'driving';
    setPhase('driving');
  };

  // Gate 1: 5 Daily Prayers Quiz
  const handleGate1Answer = (count: number) => {
    if (gateSolved || !activeGate) return;
    if (count === 5) {
      setGateSolved(true);
      setGateFeedback('ما شاء الله يا أسامة! نصلي ٥ صلوات كل يوم!');
      playSound('fanfare', sfxEnabled);
      void playDadPraiseOrSpeak(activeGate.winAudioId, activeGate.winAudioText, voiceEnabled);
    } else {
      playSound('error', sfxEnabled);
      setGateFeedback('حاول مرة أخرى يا بطل! عدّ الصلوات جيداً!');
      void playAudio(
        'palestine_try_again',
        'حاول مرة أخرى يا أسامة البطل، أنت ذكي وستعرف الإجابة الصحيحة!',
        voiceEnabled
      );
    }
  };

  // Gate 2: Jaffa Oranges Picking & Sharing
  const handlePickOrange = (idx: number) => {
    if (gateSolved || pickedOranges[idx] || !activeGate) return;
    const next = [...pickedOranges];
    next[idx] = true;
    setPickedOranges(next);
    playSound('chime', sfxEnabled);

    const count = next.filter(Boolean).length;
    if (count === 3) {
      setGateSolved(true);
      setGateFeedback('بارك الله فيك يا كريم! شاركت كل البرتقال في سلة الصدقة!');
      playSound('fanfare', sfxEnabled);
      void playDadPraiseOrSpeak(activeGate.winAudioId, activeGate.winAudioText, voiceEnabled);
    }
  };

  // Gate 3: Olive Groves Manners Quiz
  const handleGate3Answer = (isGood: boolean) => {
    if (gateSolved || !activeGate) return;
    if (isGood) {
      setGateSolved(true);
      setGateFeedback('أحسنت يا مؤدب! نقول بسم الله والحمد لله ونطيع بابا وماما!');
      playSound('fanfare', sfxEnabled);
      void playDadPraiseOrSpeak(activeGate.winAudioId, activeGate.winAudioText, voiceEnabled);
    } else {
      playSound('error', sfxEnabled);
      setGateFeedback('فكّر بقلبك الجميل يا أسامة! أي تصرف يُسعد ماما وبابا؟');
      void playAudio(
        'palestine_try_again',
        'حاول مرة أخرى يا أسامة البطل، أنت ذكي وستعرف الإجابة الصحيحة!',
        voiceEnabled
      );
    }
  };

  // Gate 4A: Color Palestine Flag
  const handleColorFlagPart = (part: FlagPartId) => {
    if (gate4Step !== 'flag' || flagColored[part]) return;
    const next = { ...flagColored, [part]: true };
    setFlagColored(next);
    playSound('stamp', sfxEnabled);

    if (isFlagCompletelyColored(next)) {
      setGate4Step('kaaba');
      setGateFeedback('رائع! علم فلسطين جميل جداً! والآن أين نذهب للحج؟');
      playSound('chime', sfxEnabled);
      void playAudio(
        'palestine_gate4_kaaba_q',
        'علم فلسطين أصبح رائعاً جداً! والآن يا ذكي: إلى أي بيت مقدس يذهب المسلمون لأداء الحج؟ اختر الكعبة المشرفة!',
        voiceEnabled
      );
    }
  };

  // Gate 4B: Kaaba & Ramadan Pillars Quiz
  const handleGate4Kaaba = (isKaaba: boolean) => {
    if (gate4Step !== 'kaaba') return;
    if (isKaaba) {
      setGate4Step('ramadan');
      setGateFeedback('أحسنت! الكعبة المشرفة للحج! والآن اختر هلال رمضان للصيام!');
      playSound('chime', sfxEnabled);
      void playAudio(
        'palestine_gate4_ramadan_q',
        'أحسنت يا بطل! الكعبة المشرفة للحج! والآن: ما الهلال الجميل الذي يبشرنا بشهر رمضان والصيام؟',
        voiceEnabled
      );
    } else {
      playSound('error', sfxEnabled);
      void playAudio(
        'palestine_try_again',
        'حاول مرة أخرى يا أسامة البطل، أنت ذكي وستعرف الإجابة الصحيحة!',
        voiceEnabled
      );
    }
  };

  const handleGate4Ramadan = (isRamadan: boolean) => {
    if (gate4Step !== 'ramadan' || !activeGate) return;
    if (isRamadan) {
      setGate4Step('done');
      setGateSolved(true);
      setGateFeedback('عبقري يا أسامة! أتقنت العلم وأركان الإسلام! القدس قريبة جداً!');
      playSound('fanfare', sfxEnabled);
      void playDadPraiseOrSpeak(activeGate.winAudioId, activeGate.winAudioText, voiceEnabled);
    } else {
      playSound('error', sfxEnabled);
      void playAudio(
        'palestine_try_again',
        'حاول مرة أخرى يا أسامة البطل، أنت ذكي وستعرف الإجابة الصحيحة!',
        voiceEnabled
      );
    }
  };

  // Gate 5: Claim Grand Palestine Hero Medal & +20 Stars
  const handleClaimVictoryReward = () => {
    if (tripRewardClaimed) return;
    setTripRewardClaimed(true);
    setCelebrateBurst(true);
    playSound('fanfare', sfxEnabled);
    void playDadPraiseOrSpeak(
      'palestine_gate5_win',
      'مبروك يا بطل فلسطين! لقد أتممت الرحلة بنجاح وحصلت على وسام بطل فلسطين وعشرين عملة ذهبية!',
      voiceEnabled
    );
    onCompleteTrip(PALESTINE_TRIP_REWARD_STARS);
  };

  // Clean instant replay without page reload
  const handleRestartTrip = () => {
    stopAllAudio();
    progressRef.current = 0;
    speedRef.current = 0;
    roadOffsetRef.current = 0;
    wheelAngleRef.current = 0;
    lastHudPctRef.current = 0;
    gasHeldRef.current = false;
    completedGatesRef.current = [];
    collectiblesRef.current = createInitialCollectibles();
    dustRef.current = [];
    popsRef.current = [];
    phaseRef.current = 'ready';

    setPhase('ready');
    setHudProgress(0);
    setRoadStarsCollected(0);
    setCompletedGates([]);
    setActiveGate(null);
    setGateSolved(false);
    setGateFeedback(null);
    setTripRewardClaimed(false);
    setIsGasHeld(false);

    void playAudio(
      'palestine_intro',
      'أهلاً يا أسامة البطل! اليوم سننطلق في رحلة رائعة بسيارتنا إلى فلسطين الحبيبة والقدس الشريف! اضغط باستمرار على دواسة البنزين لننطلق!',
      voiceEnabled
    );
  };

  const currentBiome = getRoadBiome(hudProgress);

  return (
    <section
      className="space-y-4"
      aria-label="رحلة أسامة إلى فلسطين"
      data-testid="palestine-road-trip"
      data-progress={hudProgress}
      data-phase={phase}
      data-stars-collected={roadStarsCollected}
    >
      <ConfettiBurst
        visible={celebrateBurst}
        starsEarned={PALESTINE_TRIP_REWARD_STARS}
        title="مبروك يا بطل فلسطين! 🇵🇸"
        subtitle="حصلت على وسام بطل فلسطين وعشرين عملة ذهبية!"
        onContinue={() => setCelebrateBurst(false)}
      />

      {/* Top Journey Header & Progress Bar */}
      <div className="clay-card p-4 sm:p-5 bg-gradient-to-br from-emerald-50/90 via-white to-amber-50/85 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                void playAudio(
                  'palestine_intro',
                  'أهلاً يا أسامة البطل! اليوم سننطلق في رحلة رائعة بسيارتنا إلى فلسطين الحبيبة والقدس الشريف! اضغط باستمرار على دواسة البنزين لننطلق!',
                  true
                )
              }
              aria-label="استمع لشرح رحلة فلسطين"
              className="clay-btn flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-amber-400 text-stone-950 cursor-pointer shrink-0"
            >
              <Volume2 className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg sm:text-2xl font-black text-stone-900">
                رحلة أسامة إلى فلسطين
              </h1>
              <p className="text-xs font-extrabold text-emerald-700">
                المنطقة الحالية: {currentBiome.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="clay-inset flex min-h-[44px] items-center gap-1.5 px-3 py-1 font-display text-sm font-black text-amber-800 tabular-nums">
              <GoldCoinSVG className="h-5 w-5" />
              <span>+{roadStarsCollected}</span>
            </span>

            <button
              type="button"
              onClick={() => setCarCustomizerOpen(true)}
              data-testid="open-car-customizer-btn"
              className="clay-tile flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 font-display text-xs sm:text-sm font-black text-emerald-800 cursor-pointer"
            >
              <Car className="h-4 w-4 text-emerald-600" />
              <span>صورة السيارة</span>
            </button>
          </div>
        </div>

        {/* Visual Road Progress Bar towards Al-Quds */}
        <div className="space-y-1.5">
          <div className="relative h-6 w-full rounded-full bg-stone-200/90 p-1 shadow-inner" dir="ltr">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-500 to-emerald-600 transition-all duration-150"
              style={{ width: `${Math.max(4, hudProgress)}%` }}
            />

            {/* 5 Gate Dots */}
            {PALESTINE_GATES.map((g) => {
              const done = completedGates.includes(g.index);
              return (
                <span
                  key={g.id}
                  title={g.title}
                  style={{ left: `${g.stopProgress}%` }}
                  className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white text-[10px] font-black shadow-xs ${
                    done
                      ? 'bg-emerald-600 text-white'
                      : g.index === 4
                        ? 'bg-amber-400 text-stone-950'
                        : 'bg-white text-stone-600'
                  }`}
                >
                  {done ? '✓' : g.index + 1}
                </span>
              );
            })}
          </div>

          <div
            className="flex items-center justify-between text-[11px] font-extrabold text-stone-600 px-1"
            dir="ltr"
          >
            <span>🚙 البداية</span>
            <span className="tabular-nums" dir="rtl">
              {hudProgress}% نحو القدس
            </span>
            <span>القدس الشريف 🕌</span>
          </div>
        </div>
      </div>

      {/* 60fps Side-Scrolling Road Canvas Stage */}
      <div className="clay-card overflow-hidden p-2 sm:p-3 bg-stone-900/5">
        <div
          ref={stageContainerRef}
          className="relative h-[260px] sm:h-[330px] w-full overflow-hidden rounded-[22px] border-2 border-white/80 shadow-inner bg-sky-200"
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointerDown}
            data-testid="palestine-road-canvas"
            className="block h-full w-full touch-none cursor-pointer"
          />

          {/* Ready Prompt Banner (non-blocking, clears immediately on gas press) */}
          {phase === 'ready' && (
            <div className="pointer-events-none absolute inset-x-3 top-3 flex justify-center">
              <div className="rounded-2xl bg-white/92 px-4 py-2 text-center font-display text-xs sm:text-sm font-black text-stone-900 shadow-md border border-amber-200">
                اضغط باستمرار على دواسة البنزين ⛽ لتنطلق نحو القدس وتجمع العملات الذهبية!
              </div>
            </div>
          )}
        </div>

        {/* Thumb-Friendly Large Tactile Controls */}
        <div className="mt-3 grid grid-cols-12 gap-3">
          <button
            type="button"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              startGas();
            }}
            onPointerUp={stopGas}
            onPointerLeave={stopGas}
            onPointerCancel={stopGas}
            disabled={phase === 'gate' || phase === 'victory'}
            data-testid="gas-pedal-btn"
            className={`clay-btn col-span-8 flex min-h-[76px] items-center justify-center gap-3 rounded-3xl px-5 py-3 font-display text-xl sm:text-2xl font-black text-white select-none touch-none cursor-pointer transition-transform disabled:opacity-50 ${
              isGasHeld
                ? 'bg-emerald-700 scale-[0.98]'
                : 'bg-gradient-to-b from-emerald-500 to-emerald-600'
            }`}
          >
            <Fuel className="h-8 w-8 shrink-0" />
            <span>{isGasHeld ? 'انطلق يا بطل! 💨' : 'دواسة البنزين ⛽'}</span>
          </button>

          <button
            type="button"
            onClick={handleHorn}
            data-testid="horn-btn"
            aria-label="إطلاق بوري السيارة"
            className="clay-btn col-span-4 flex min-h-[76px] flex-col items-center justify-center gap-0.5 rounded-3xl bg-amber-400 px-3 py-2 font-display text-base sm:text-lg font-black text-stone-950 select-none cursor-pointer active:scale-95"
          >
            <span className="text-2xl leading-none" aria-hidden="true">
              📯
            </span>
            <span>البوري</span>
          </button>
        </div>
      </div>

      {/* ================================================================== */}
      {/* 5 Story Gate Challenge Modal (Gates 1 - 4)                         */}
      {/* ================================================================== */}
      {phase === 'gate' && activeGate && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-stone-950/65 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={activeGate.title}
          data-testid={`gate-modal-${activeGate.index + 1}`}
        >
          <div className="clay-card w-full max-w-xl p-5 sm:p-6 space-y-5 my-auto bg-[#FFFDF8]">
            {/* Gate Header + Voice Replay */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 font-display text-lg font-black text-white shrink-0">
                  {activeGate.index + 1}
                </span>
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
                    {activeGate.title}
                  </h2>
                  <p className="text-xs font-extrabold text-emerald-700">
                    محطة {activeGate.index + 1} من ٥ في طريقنا إلى القدس
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void playAudio(activeGate.audioId, activeGate.audioText, true)}
                aria-label="إعادة سماع السؤال"
                className="clay-btn flex min-h-[54px] min-w-[54px] items-center justify-center rounded-full bg-amber-400 text-stone-950 cursor-pointer shrink-0"
              >
                <Volume2 className="h-6 w-6" />
              </button>
            </div>

            {/* GATE 1: Launch Gate - Travel Dua & 5 Daily Prayers */}
            {activeGate.id === 'gate1_launch' && (
              <div className="space-y-4">
                <div className="rounded-3xl bg-emerald-50 border-2 border-emerald-200 p-4 text-center space-y-1">
                  <p className="font-display text-xl sm:text-2xl font-black text-emerald-900">
                    «بِسْمِ اللَّهِ، تَوَكَّلْنَا عَلَى اللَّهِ» 🤲
                  </p>
                  <p className="text-sm font-extrabold text-stone-700">
                    كم عدد الصلوات التي نصليها كل يوم يا أسامة؟
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[
                    { count: 3, label: '٣ صلوات', icons: '🌙☀️🌙' },
                    { count: 5, label: '٥ صلوات', icons: '🕌✨🕌' },
                    { count: 2, label: 'صلاتان', icons: '☀️🌙' },
                  ].map((opt) => (
                    <button
                      key={opt.count}
                      type="button"
                      onClick={() => handleGate1Answer(opt.count)}
                      data-testid={`gate1-opt-${opt.count}`}
                      className={`clay-tile flex min-h-[124px] flex-col items-center justify-center gap-2 p-3 text-center cursor-pointer transition-transform active:scale-95 ${
                        gateSolved && opt.count === 5
                          ? 'border-emerald-500 bg-emerald-100 ring-4 ring-emerald-300'
                          : ''
                      }`}
                    >
                      <span className="text-2xl" aria-hidden="true">
                        {opt.icons}
                      </span>
                      <span className="font-display text-3xl font-black text-stone-900 tabular-nums">
                        {opt.count}
                      </span>
                      <span className="text-xs font-extrabold text-stone-600">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* GATE 2: Jaffa Orange Orchards - Pick & Share 3 Oranges */}
            {activeGate.id === 'gate2_jaffa' && (
              <div className="space-y-4">
                <div className="rounded-3xl bg-orange-50 border-2 border-orange-200 p-4 text-center">
                  <p className="font-display text-lg font-black text-orange-900">
                    اقطف البرتقالات الثلاث وضعها في سلة الصدقة والمشاركة! 🍊🧺
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {pickedOranges.map((picked, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={picked}
                      onClick={() => handlePickOrange(idx)}
                      data-testid={`jaffa-orange-${idx + 1}`}
                      className={`clay-tile flex min-h-[112px] flex-col items-center justify-center gap-1.5 p-3 cursor-pointer transition-all ${
                        picked
                          ? 'bg-emerald-50 border-emerald-300 opacity-75'
                          : 'bg-amber-50/70 hover:scale-105 active:scale-95'
                      }`}
                    >
                      <span className="text-5xl" aria-hidden="true">
                        {picked ? '✅' : '🍊'}
                      </span>
                      <span className="text-xs font-black text-stone-700">
                        {picked ? 'في السلة!' : 'اقطفني!'}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Charity Basket Counter */}
                <div className="clay-inset flex items-center justify-center gap-3 p-3.5">
                  <span className="text-3xl" aria-hidden="true">
                    🧺
                  </span>
                  <div className="text-right">
                    <p className="font-display text-base font-black text-stone-900">
                      سلة الصدقة والمشاركة
                    </p>
                    <p className="text-xs font-extrabold text-emerald-700 tabular-nums">
                      {pickedOranges.filter(Boolean).length} / 3 برتقالات لذيذة
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* GATE 3: Olive Groves - Good Muslim Manners */}
            {activeGate.id === 'gate3_olives' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2.5 text-center">
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
                    <span className="text-2xl">🍽️</span>
                    <p className="font-display text-sm font-black text-emerald-900">
                      قبل الطعام: بسم الله
                    </p>
                  </div>
                  <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3">
                    <span className="text-2xl">🙌</span>
                    <p className="font-display text-sm font-black text-sky-900">
                      بعد الطعام: الحمد لله
                    </p>
                  </div>
                </div>

                <p className="text-center font-display text-base font-black text-stone-800">
                  عندما ينادينا بابا أو ماما، ماذا يفعل البطل المؤدب؟
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleGate3Answer(true)}
                    data-testid="gate3-good-btn"
                    className={`clay-tile flex min-h-[132px] flex-col items-center justify-center gap-2 p-4 text-center cursor-pointer ${
                      gateSolved ? 'border-emerald-500 bg-emerald-100 ring-4 ring-emerald-300' : ''
                    }`}
                  >
                    <Heart className="h-12 w-12 fill-rose-500 text-rose-600" />
                    <span className="font-display text-base font-black text-stone-900">
                      أطيعهما وأبتسم بحب
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleGate3Answer(false)}
                    data-testid="gate3-bad-btn"
                    className="clay-tile flex min-h-[132px] flex-col items-center justify-center gap-2 p-4 text-center cursor-pointer"
                  >
                    <span className="text-5xl" aria-hidden="true">
                      😠
                    </span>
                    <span className="font-display text-base font-black text-stone-700">
                      أغضب ولا أسمع الكلام
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* GATE 4: Palestine Flag Coloring + Hajj & Ramadan Pillars */}
            {activeGate.id === 'gate4_flag' && (
              <div className="space-y-4">
                {gate4Step === 'flag' && (
                  <>
                    <p className="text-center font-display text-base font-black text-stone-800">
                      المس كل جزء من علم فلسطين لتلوينه بالألوان الأربعة! 🇵🇸
                    </p>

                    {/* Interactive SVG Flag */}
                    <div className="mx-auto max-w-[320px] rounded-2xl border-2 border-stone-300 bg-stone-100 p-2 shadow-inner">
                      <svg viewBox="0 0 300 180" className="w-full h-auto rounded-xl overflow-hidden">
                        {/* Black Top Stripe */}
                        <rect
                          x="0"
                          y="0"
                          width="300"
                          height="60"
                          fill={flagColored.black ? '#1C1917' : '#E7E5E4'}
                          stroke="#78716C"
                          strokeWidth="2"
                          className="cursor-pointer transition-colors"
                          data-testid="flag-part-black"
                          onClick={() => handleColorFlagPart('black')}
                        />
                        {/* White Middle Stripe */}
                        <rect
                          x="0"
                          y="60"
                          width="300"
                          height="60"
                          fill={flagColored.white ? '#FFFFFF' : '#D6D3D1'}
                          stroke="#78716C"
                          strokeWidth="2"
                          className="cursor-pointer transition-colors"
                          data-testid="flag-part-white"
                          onClick={() => handleColorFlagPart('white')}
                        />
                        {/* Green Bottom Stripe */}
                        <rect
                          x="0"
                          y="120"
                          width="300"
                          height="60"
                          fill={flagColored.green ? '#15803D' : '#E7E5E4'}
                          stroke="#78716C"
                          strokeWidth="2"
                          className="cursor-pointer transition-colors"
                          data-testid="flag-part-green"
                          onClick={() => handleColorFlagPart('green')}
                        />
                        {/* Red Triangle */}
                        <polygon
                          points="0,0 115,90 0,180"
                          fill={flagColored.red ? '#DC2626' : '#FCA5A5'}
                          stroke="#78716C"
                          strokeWidth="2"
                          className="cursor-pointer transition-colors"
                          data-testid="flag-part-red"
                          onClick={() => handleColorFlagPart('red')}
                        />
                      </svg>
                    </div>

                    {/* Accessible large tap buttons below flag too */}
                    <div className="grid grid-cols-4 gap-2">
                      {FLAG_PARTS.map((part) => (
                        <button
                          key={part.id}
                          type="button"
                          onClick={() => handleColorFlagPart(part.id)}
                          data-testid={`flag-btn-${part.id}`}
                          className={`min-h-[48px] rounded-2xl border-2 px-2 py-2 font-display text-xs font-black cursor-pointer flex items-center justify-center gap-1 ${
                            flagColored[part.id]
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                              : 'border-stone-200 bg-white text-stone-800'
                          }`}
                        >
                          <span
                            className="h-4 w-4 rounded-full border border-stone-400 shrink-0"
                            style={{ backgroundColor: part.hex }}
                          />
                          <span>{flagColored[part.id] ? '✓' : part.label}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {gate4Step === 'kaaba' && (
                  <div className="space-y-3">
                    <p className="text-center font-display text-lg font-black text-stone-900">
                      إلى أين نذهب لأداء فريضة الحج يا أسامة؟ 🕋
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleGate4Kaaba(true)}
                        data-testid="gate4-kaaba-btn"
                        className="clay-tile flex min-h-[140px] flex-col items-center justify-center gap-2 p-4 cursor-pointer"
                      >
                        <KaabaSVG className="w-20 h-20" />
                        <span className="font-display text-base font-black text-stone-900">
                          الكعبة المشرفة
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleGate4Kaaba(false)}
                        className="clay-tile flex min-h-[140px] flex-col items-center justify-center gap-2 p-4 cursor-pointer"
                      >
                        <span className="text-6xl" aria-hidden="true">
                          ☀️
                        </span>
                        <span className="font-display text-base font-black text-stone-700">
                          الشمس
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {(gate4Step === 'ramadan' || gate4Step === 'done') && (
                  <div className="space-y-3">
                    <p className="text-center font-display text-lg font-black text-stone-900">
                      ما الهلال الذي يبشّرنا بشهر رمضان والصيام؟ 🌙
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleGate4Ramadan(true)}
                        data-testid="gate4-ramadan-btn"
                        className={`clay-tile flex min-h-[140px] flex-col items-center justify-center gap-2 p-4 cursor-pointer ${
                          gateSolved ? 'border-emerald-500 bg-emerald-100 ring-4 ring-emerald-300' : ''
                        }`}
                      >
                        <RamadanCrescentSVG className="w-20 h-20" />
                        <span className="font-display text-base font-black text-stone-900">
                          هلال رمضان
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleGate4Ramadan(false)}
                        className="clay-tile flex min-h-[140px] flex-col items-center justify-center gap-2 p-4 cursor-pointer"
                      >
                        <span className="text-6xl" aria-hidden="true">
                          ⚽
                        </span>
                        <span className="font-display text-base font-black text-stone-700">
                          كرة القدم
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Gate Feedback & Continue Button */}
            {gateFeedback && (
              <p className="text-center font-display text-sm sm:text-base font-black text-emerald-700">
                {gateFeedback}
              </p>
            )}

            {gateSolved && (
              <button
                type="button"
                onClick={() => finishGateAndResume(activeGate)}
                data-testid="gate-continue-btn"
                className="clay-btn flex min-h-[58px] w-full items-center justify-center gap-2 bg-emerald-600 px-5 py-3 font-display text-lg font-black text-white cursor-pointer"
              >
                <Check className="h-6 w-6" />
                <span>أكمل الرحلة إلى القدس! 🚙</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* GATE 5: Grand Victory Modal in Al-Quds & Dome of the Rock          */}
      {/* ================================================================== */}
      {phase === 'victory' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-stone-950/70 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="الوصول إلى القدس الشريف"
          data-testid="palestine-victory-modal"
        >
          <div className="clay-card w-full max-w-xl p-5 sm:p-6 space-y-4 my-auto bg-gradient-to-b from-amber-50/95 via-white to-emerald-50/90 text-center">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1 font-display text-xs font-black text-white">
                <Flag className="h-3.5 w-3.5" />
                <span>وصلنا إلى القدس الشريف!</span>
              </span>

              <button
                type="button"
                onClick={() =>
                  void playAudio(
                    'palestine_gate5_arrive',
                    'الله أكبر! وصلنا إلى مدينة القدس الشريف والمسجد الأقصى المبارك وقبة الصخرة الذهبية! المسجد الأقصى أولى القبلتين ومسرى نبينا محمد صلى الله عليه وسلم!',
                    true
                  )
                }
                aria-label="استمع لمعلومة المسجد الأقصى"
                className="clay-btn flex min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-amber-400 text-stone-950 cursor-pointer"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>

            {/* Dome of the Rock Illustration + Celebrating Osama */}
            <div className="relative mx-auto max-w-[380px]">
              <DomeOfTheRockSVG className="w-full h-44 sm:h-48 drop-shadow-md" />
              <div className="absolute -bottom-3 left-3 w-24 h-24">
                <OsamaHeroAvatar mode="celebrate" className="w-full h-full" />
              </div>
            </div>

            <div className="space-y-1.5 pt-2">
              <h2 className="font-display text-2xl sm:text-3xl font-black text-stone-900">
                مبروك يا بطل فلسطين! 🇵🇸
              </h2>
              <p className="text-sm font-extrabold text-stone-700 leading-relaxed">
                المسجد الأقصى المبارك في القدس هو أولى القبلتين ومسرى نبينا محمد ﷺ!
              </p>
            </div>

            {/* Medal & +20 Stars Reward Card */}
            <div className="clay-surface-warm flex items-center justify-center gap-4 p-4 border-2 border-amber-300">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400 text-stone-950 shadow-sm shrink-0">
                <Award className="h-8 w-8" />
              </div>
              <div className="text-right">
                <p className="font-display text-lg font-black text-stone-900">
                  وسام بطل فلسطين
                </p>
                <p className="flex items-center gap-1 text-sm font-black text-amber-700">
                  <Sparkles className="h-4 w-4" />
                  <span>+{PALESTINE_TRIP_REWARD_STARS} عملة ذهبية لأسامة!</span>
                </p>
              </div>
            </div>

            {!tripRewardClaimed ? (
              <button
                type="button"
                onClick={handleClaimVictoryReward}
                data-testid="claim-palestine-reward-btn"
                className="clay-btn flex min-h-[60px] w-full items-center justify-center gap-2 bg-amber-400 px-5 py-3 font-display text-xl font-black text-stone-950 cursor-pointer"
              >
                <GoldCoinSVG className="h-7 w-7" />
                <span>استلام الوسام والعملات (+20 🪙)</span>
              </button>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleRestartTrip}
                  data-testid="replay-palestine-btn"
                  className="clay-btn flex min-h-[54px] items-center justify-center gap-2 bg-emerald-600 px-4 py-2.5 font-display text-base font-black text-white cursor-pointer"
                >
                  <RotateCcw className="h-5 w-5" />
                  <span>العب الرحلة مرة أخرى</span>
                </button>
                <button
                  type="button"
                  onClick={onGoHome}
                  className="clay-tile flex min-h-[54px] items-center justify-center gap-2 px-4 py-2.5 font-display text-base font-black text-stone-800 cursor-pointer"
                >
                  <Home className="h-5 w-5" />
                  <span>العودة للرئيسية</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* Custom Adventure Car Uploader Modal (accessible inside road trip)  */}
      {/* ================================================================== */}
      {carCustomizerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="تخصيص صورة سيارة أسامة"
        >
          <div className="clay-card w-full max-w-lg p-5 space-y-4 my-auto">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-black text-stone-900">
                تخصيص سيارة المغامرة
              </h3>
              <button
                type="button"
                onClick={() => setCarCustomizerOpen(false)}
                aria-label="إغلاق نافذة تخصيص السيارة"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl bg-stone-100 text-stone-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <CustomCarUploader
              companion={companion}
              compact
              onSaved={() => {
                setCustomCarUrl(loadCustomCar());
              }}
            />

            <button
              type="button"
              onClick={() => setCarCustomizerOpen(false)}
              className="clay-btn flex min-h-[48px] w-full items-center justify-center bg-sky-600 font-display text-sm font-black text-white cursor-pointer"
            >
              العودة إلى الطريق
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
