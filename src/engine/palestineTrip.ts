export type RoadBiomeId = 'desert' | 'olive' | 'orange' | 'alquds';

export interface RoadBiomeMeta {
  id: RoadBiomeId;
  label: string;
  skyTop: string;
  skyBottom: string;
  farHill: string;
  nearHill: string;
  groundColor: string;
}

export interface PalestineGateDef {
  index: number; // 0..4
  id: 'gate1_launch' | 'gate2_jaffa' | 'gate3_olives' | 'gate4_flag' | 'gate5_alquds';
  stopProgress: number; // 0..100
  title: string;
  shortLabel: string;
  biome: RoadBiomeId;
  audioId: string;
  audioText: string;
  winAudioId: string;
  winAudioText: string;
}

export type FlagPartId = 'black' | 'white' | 'green' | 'red';

export interface RoadCollectible {
  id: number;
  progress: number; // 0..100 along the road
  laneOffset: number; // vertical offset in px above road baseline
  kind: 'star' | 'gift';
  collected: boolean;
}

export const PALESTINE_TRIP_REWARD_STARS = 20;

export const ROAD_BIOMES: Record<RoadBiomeId, RoadBiomeMeta> = {
  desert: {
    id: 'desert',
    label: 'صحراء وجبال',
    skyTop: '#38BDF8',
    skyBottom: '#FEF3C7',
    farHill: '#EAB308',
    nearHill: '#D97706',
    groundColor: '#FDE68A',
  },
  olive: {
    id: 'olive',
    label: 'بساتين الزيتون',
    skyTop: '#0EA5E9',
    skyBottom: '#E0F2FE',
    farHill: '#4D7C0F',
    nearHill: '#65A30D',
    groundColor: '#BEF264',
  },
  orange: {
    id: 'orange',
    label: 'بيارات يافا',
    skyTop: '#0284C7',
    skyBottom: '#FFEDD5',
    farHill: '#15803D',
    nearHill: '#16A34A',
    groundColor: '#86EFAC',
  },
  alquds: {
    id: 'alquds',
    label: 'القدس الشريف',
    skyTop: '#1D4ED8',
    skyBottom: '#FEF08A',
    farHill: '#C29B61',
    nearHill: '#D6B98C',
    groundColor: '#E7D3B0',
  },
};

export const PALESTINE_GATES: PalestineGateDef[] = [
  {
    index: 0,
    id: 'gate1_launch',
    stopProgress: 14,
    title: 'بوابة الانطلاق',
    shortLabel: 'الانطلاق',
    biome: 'desert',
    audioId: 'palestine_gate1_dua',
    audioText:
      'بوابة الانطلاق! قبل أن نبدأ الرحلة نقول معاً: بسم الله، توكلنا على الله! والآن يا أسامة البطل: كم عدد الصلوات التي نصليها لله في كل يوم؟',
    winAudioId: 'palestine_gate1_win',
    winAudioText: 'ما شاء الله يا أسامة! نصلي خمس صلوات كل يوم! هيا نكمل رحلتنا الجميلة!',
  },
  {
    index: 1,
    id: 'gate2_jaffa',
    stopProgress: 36,
    title: 'محطة بيارات يافا',
    shortLabel: 'يافا',
    biome: 'olive',
    audioId: 'palestine_gate2_intro',
    audioText:
      'وصلنا إلى بيارات برتقال يافا اللذيذة! هيا يا أسامة نقطف ثلاث برتقالات ونشاركها في سلة الصدقة مع أصدقائنا!',
    winAudioId: 'palestine_gate2_win',
    winAudioText: 'بارك الله فيك يا أسامة الكريم! الصدقة والزكاة والمشاركة تسعد الناس ويحبها الله كثيراً!',
  },
  {
    index: 2,
    id: 'gate3_olives',
    stopProgress: 58,
    title: 'محطة بساتين الزيتون',
    shortLabel: 'الزيتون',
    biome: 'orange',
    audioId: 'palestine_gate3_q',
    audioText:
      'وصلنا إلى بساتين الزيتون المباركة! المسلم يقول بسم الله قبل الطعام والحمد لله بعده. عندما يناديك بابا أو ماما، ما التصرف الجميل يا بطل؟',
    winAudioId: 'palestine_gate3_win',
    winAudioText: 'أحسنت يا مؤدب! بر الوالدين والأخلاق الجميلة من أحب الأعمال إلى الله!',
  },
  {
    index: 3,
    id: 'gate4_flag',
    stopProgress: 80,
    title: 'محطة ألوان العلم والأركان',
    shortLabel: 'العلم',
    biome: 'orange',
    audioId: 'palestine_gate4_flag',
    audioText:
      'وصلنا إلى محطة ألوان العلم والأركان! المس كل جزء في علم فلسطين لنلونه بالألوان الجميلة!',
    winAudioId: 'palestine_gate4_win',
    winAudioText: 'عبقري يا أسامة! أتقنت ألوان العلم وأركان الإسلام الجميلة! مدينة القدس قريبة جداً الآن!',
  },
  {
    index: 4,
    id: 'gate5_alquds',
    stopProgress: 98,
    title: 'القدس والمسجد الأقصى',
    shortLabel: 'القدس',
    biome: 'alquds',
    audioId: 'palestine_gate5_arrive',
    audioText:
      'الله أكبر! وصلنا إلى مدينة القدس الشريف والمسجد الأقصى المبارك وقبة الصخرة الذهبية! المسجد الأقصى أولى القبلتين ومسرى نبينا محمد صلى الله عليه وسلم!',
    winAudioId: 'palestine_gate5_win',
    winAudioText:
      'مبروك يا بطل فلسطين! لقد أتممت الرحلة بنجاح وحصلت على وسام بطل فلسطين وعشرين نجمة ذهبية!',
  },
];

export const FLAG_PARTS: Array<{
  id: FlagPartId;
  label: string;
  hex: string;
}> = [
  { id: 'black', label: 'الأسود', hex: '#1C1917' },
  { id: 'white', label: 'الأبيض', hex: '#FFFFFF' },
  { id: 'green', label: 'الأخضر', hex: '#15803D' },
  { id: 'red', label: 'الأحمر', hex: '#DC2626' },
];

export function getRoadBiome(progress: number): RoadBiomeMeta {
  const clamped = Math.max(0, Math.min(100, progress));
  if (clamped < 25) return ROAD_BIOMES.desert;
  if (clamped < 55) return ROAD_BIOMES.olive;
  if (clamped < 80) return ROAD_BIOMES.orange;
  return ROAD_BIOMES.alquds;
}

export function isFlagCompletelyColored(colored: Record<FlagPartId, boolean>): boolean {
  return Boolean(colored.black && colored.white && colored.green && colored.red);
}

export function createInitialCollectibles(): RoadCollectible[] {
  const checkpoints = [7, 19, 25, 31, 43, 49, 54, 65, 71, 76, 86, 92];
  return checkpoints.map((progress, idx) => ({
    id: idx + 1,
    progress,
    laneOffset: idx % 3 === 0 ? 48 : idx % 3 === 1 ? 26 : 38,
    kind: idx % 4 === 3 ? 'gift' : 'star',
    collected: false,
  }));
}

export function findNextPendingGate(
  progress: number,
  completedGateIndices: number[]
): PalestineGateDef | null {
  for (const gate of PALESTINE_GATES) {
    if (!completedGateIndices.includes(gate.index) && progress >= gate.stopProgress) {
      return gate;
    }
  }
  return null;
}
