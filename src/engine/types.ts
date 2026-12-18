export type AppView =
  | 'home'
  | 'palestine'
  | 'letters'
  | 'explore'
  | 'genius'
  | 'memory'
  | 'heart'
  | 'creative'
  | 'missions'
  | 'treasure';

export type ShasMood = 'happy' | 'excited' | 'thinking' | 'sleepy' | 'cheering';

export type ShasColorId = 'sand' | 'crimson' | 'sky' | 'emerald' | 'rally';
export type TireId = 'standard' | 'monster' | 'gold';
export type DecalId = 'none' | 'number10' | 'star' | 'flame';
export type RoofItemId = 'none' | 'football' | 'trophy' | 'lightbar';
export type VehicleTypeId = 'shas' | 'racecar';

export type GarageCategory = 'vehicle' | 'color' | 'tire' | 'decal' | 'roof';

export interface GarageItem {
  id: string;
  category: GarageCategory;
  name: string;
  cost: number;
  value: VehicleTypeId | ShasColorId | TireId | DecalId | RoofItemId;
  previewHex?: string;
}

export interface CompanionConfig {
  vehicle: VehicleTypeId;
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
  voicePromptAudioId?: string;
  icon: 'toys' | 'water' | 'parents' | 'teeth' | 'thanks';
  stars: number;
  completedToday: boolean;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: 'trophy' | 'star' | 'shas' | 'brain' | 'compass' | 'heart' | 'palette' | 'flag' | 'coin' | 'saver' | 'letters';
}

export interface MotivationalRewardDef {
  id: string;
  title: string;
  description: string;
  cost: number;
  emoji: string;
  isCustom?: boolean;
}

export interface PurchasedCoupon {
  uid: string;
  rewardId: string;
  title: string;
  emoji: string;
  cost: number;
  purchasedAt: string;
  redeemed: boolean;
  redeemedAt?: string;
}

export interface ParentSettings {
  dailyLimitMinutes: number; // 5, 15, 20, 30
  voiceEnabled: boolean;
  sfxEnabled: boolean;
}

export interface AppState {
  childName: string;
  stars: number;
  totalStarsEarned: number;
  companion: CompanionConfig;
  progress: {
    explore: AdaptiveProgress;
    genius: AdaptiveProgress;
    memory: AdaptiveProgress;
    heart: AdaptiveProgress;
    creative: AdaptiveProgress;
    letters: AdaptiveProgress;
  };
  completedExploreIds: string[];
  completedHeartIds: string[];
  masteredLetterIds: string[];
  creativeDrawingsCount: number;
  palestineTripsCompleted: number;
  savingsGoalId: string | null;
  customRewards: MotivationalRewardDef[];
  purchasedCoupons: PurchasedCoupon[];
  redeemedCouponsCount: number;
  missions: HeroMission[];
  unlockedAchievements: string[];
  settings: ParentSettings;
  usedSecondsToday: number;
  lastActiveDate: string; // YYYY-MM-DD
  sleepLocked: boolean;
}

export type GameItemIcon =
  | 'shas'
  | 'racecar'
  | 'football'
  | 'trophy'
  | 'helmet'
  | 'tire'
  | 'compass'
  | 'lion'
  | 'camel'
  | 'elephant'
  | 'bee'
  | 'giraffe'
  | 'cat'
  | 'turtle'
  | 'fish'
  | 'apple'
  | 'banana'
  | 'strawberry'
  | 'watermelon'
  | 'sun'
  | 'moon'
  | 'planet'
  | 'rocket'
  | 'cloudRain'
  | 'eye'
  | 'ear'
  | 'doctor'
  | 'firefighter'
  | 'starShape'
  | 'heartShape'
  | 'triangleShape'
  | 'circleShape'
  | 'happyFace'
  | 'sadFace'
  | 'angryFace'
  | 'shareToys'
  | 'helpFriend'
  | 'knockDoor'
  | 'truthful'
  | 'hugParents'
  | 'toys'
  | 'water'
  | 'parents'
  | 'teeth'
  | 'thanks'
  | 'desert'
  | 'savanna'
  | 'sea'
  | 'hospital'
  | 'firetruck'
  | 'palette';

export interface MemoryCardItem {
  uid: string;
  pairId: string;
  label: string;
  icon: GameItemIcon;
  matched: boolean;
}

export interface DisappearedRound {
  id: string;
  shownItems: { id: string; label: string; icon: GameItemIcon }[];
  missingItem: { id: string; label: string; icon: GameItemIcon };
  choices: { id: string; label: string; icon: GameItemIcon; isCorrect: boolean }[];
}

export type GeniusMode = 'counting' | 'compare' | 'logic';

export interface GeniusOption {
  id: string;
  label: string;
  voiceLabel: string;
  icon?: GameItemIcon;
  displayNumber?: string;
  compareVisual?: { icon: GameItemIcon; scale: 'big' | 'small' | 'tall' | 'short'; count?: number };
  isCorrect: boolean;
}

export interface GeniusPuzzle {
  id: string;
  mode: GeniusMode;
  promptAudioId: string;
  promptAudio: string;
  promptTitle: string;
  countItems?: { icon: GameItemIcon; count: number };
  sequenceIcons?: (GameItemIcon | 'mystery')[];
  options: GeniusOption[];
  hintIndex: number;
}

export type ExploreTopic =
  | 'animals'
  | 'space'
  | 'body'
  | 'weather'
  | 'fruits'
  | 'jobs';

export interface ExploreOption {
  id: string;
  label: string;
  icon: GameItemIcon;
  isCorrect: boolean;
}

export interface ExploreCard {
  id: string;
  topic: ExploreTopic;
  topicLabel: string;
  title: string;
  explanationAudioId: string;
  explanationAudio: string;
  diagramType:
    | 'savanna'
    | 'desert'
    | 'sun_system'
    | 'moon_night'
    | 'sense_eye'
    | 'sense_ear'
    | 'rain_cycle'
    | 'summer_sun'
    | 'orchard_apple'
    | 'banana_tree'
    | 'clinic'
    | 'fire_station';
  quizAudioId: string;
  quizAudio: string;
  quizQuestion: string;
  quizOptions: ExploreOption[];
}

export interface SmartHeartOption {
  id: string;
  label: string;
  icon: GameItemIcon;
  isCorrect: boolean;
  feedbackAudioId?: string;
  feedbackAudio: string;
}

export interface SmartHeartScenario {
  id: string;
  category: 'emotions' | 'manners';
  title: string;
  promptAudioId: string;
  promptAudio: string;
  sceneIcon: GameItemIcon;
  options: SmartHeartOption[];
}

export interface AudioManifestItem {
  id: string;
  category: string;
  text: string;
}

export interface AlphabetWagonDef {
  id: string;
  title: string;
  subtitle: string;
  themeColor: string;
  accentHex: string;
  emoji: string;
  letterIds: string[];
}

export interface AlphabetQuizOption {
  id: string;
  word: string;
  emoji: string;
  icon?: GameItemIcon;
  isCorrect: boolean;
}

export interface AlphabetLetterDef {
  id: string;
  order: number;
  wagonId: string;
  char: string;
  displayForm: string;
  name: string;
  harakat: {
    fatha: { form: string; speak: string };
    damma: { form: string; speak: string };
    kasra: { form: string; speak: string };
  };
  exampleWord: string;
  exampleEmoji: string;
  visualIcon?: GameItemIcon;
  storyMnemonic: string;
  traceHint: string;
  similarChars: [string, string];
  quizOptions: AlphabetQuizOption[];
}

export interface AlphabetHuntTile {
  uid: string;
  char: string;
  isTarget: boolean;
  found: boolean;
}


export interface ParentGateChallenge {
  a: number;
  b: number;
  operator: '+' | '×';
  answer: number;
  questionText: string;
}
