export type AppView =
  | 'home'
  | 'memory'
  | 'workshop'
  | 'why'
  | 'missions'
  | 'garage';

export type ShasMood = 'happy' | 'excited' | 'thinking' | 'sleepy' | 'cheering';

export type ShasColorId = 'sand' | 'crimson' | 'sky' | 'emerald' | 'rally';
export type TireId = 'standard' | 'monster' | 'gold';
export type DecalId = 'none' | 'number10' | 'star' | 'flame';
export type RoofItemId = 'none' | 'football' | 'trophy' | 'lightbar';

export type GarageCategory = 'color' | 'tire' | 'decal' | 'roof';

export interface GarageItem {
  id: string;
  category: GarageCategory;
  name: string;
  cost: number;
  value: ShasColorId | TireId | DecalId | RoofItemId;
  previewHex?: string;
}

export interface CompanionConfig {
  color: ShasColorId;
  tire: TireId;
  decal: DecalId;
  roof: RoofItemId;
  unlockedIds: string[];
}

export interface AdaptiveProgress {
  level: number; // 1..5
  streak: number;
  misses: number;
  completedCount: number;
}

export interface HeroMission {
  id: string;
  title: string;
  voicePrompt: string;
  icon: 'toys' | 'water' | 'parents' | 'teeth' | 'smile';
  stars: number;
  completedToday: boolean;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: 'trophy' | 'star' | 'shas' | 'brain' | 'compass' | 'heart';
}

export interface ParentSettings {
  dailyLimitMinutes: number; // 5, 15, 20, 30
  voiceEnabled: boolean;
  sfxEnabled: boolean;
}

export interface AppState {
  stars: number;
  totalStarsEarned: number;
  companion: CompanionConfig;
  progress: {
    memory: AdaptiveProgress;
    workshop: AdaptiveProgress;
    why: AdaptiveProgress;
  };
  completedWhyIds: string[];
  missions: HeroMission[];
  unlockedAchievements: string[];
  settings: ParentSettings;
  usedSecondsToday: number;
  lastActiveDate: string; // YYYY-MM-DD
  sleepLocked: boolean;
}

export type GameItemIcon =
  | 'shas'
  | 'football'
  | 'trophy'
  | 'trafficLight'
  | 'helmet'
  | 'whistle'
  | 'tire'
  | 'compass'
  | 'cone'
  | 'fuelEmpty'
  | 'fuelPump'
  | 'flatTire'
  | 'airPump'
  | 'muddyTruck'
  | 'waterHose'
  | 'goalNet'
  | 'nightRoad'
  | 'headlights'
  | 'redShas'
  | 'blueShas'
  | 'greenBall'
  | 'yellowCone'
  | 'toys'
  | 'water'
  | 'parents'
  | 'teeth'
  | 'smile'
  | 'engine'
  | 'sunbeam'
  | 'airplane'
  | 'ship';

export interface MemoryCardItem {
  uid: string;
  pairId: string;
  label: string;
  icon: GameItemIcon;
  matched: boolean;
}

export type WorkshopMode = 'pattern' | 'odd_one' | 'cause_effect';

export interface LogicOption {
  id: string;
  label: string;
  icon: GameItemIcon;
  isCorrect: boolean;
}

export interface LogicPuzzle {
  id: string;
  mode: WorkshopMode;
  promptAudio: string;
  promptTitle: string;
  sequenceIcons?: (GameItemIcon | 'mystery')[];
  stimulusIcon?: GameItemIcon;
  options: LogicOption[];
  hintIndex: number;
}

export interface WhyQuizOption {
  id: string;
  label: string;
  icon: GameItemIcon;
  isCorrect: boolean;
}

export interface WhyCard {
  id: string;
  title: string;
  shortQuestion: string;
  explanationAudio: string;
  explanationSteps: string[];
  diagramType: 'engine' | 'bounce' | 'sky' | 'wing' | 'ship';
  quizQuestion: string;
  quizOptions: WhyQuizOption[];
}

export interface ParentGateChallenge {
  a: number;
  b: number;
  operator: '+' | '×';
  answer: number;
  questionText: string;
}
