import {
  GameItemIcon,
  LogicPuzzle,
  MemoryCardItem,
  WhyCard,
  WorkshopMode,
} from './types';

interface CardTemplate {
  pairId: string;
  label: string;
  icon: GameItemIcon;
}

const MEMORY_POOL: CardTemplate[] = [
  { pairId: 'shas', label: 'سيارة شاص', icon: 'shas' },
  { pairId: 'football', label: 'كرة القدم', icon: 'football' },
  { pairId: 'trophy', label: 'كأس الذهب', icon: 'trophy' },
  { pairId: 'traffic', label: 'إشارة المرور', icon: 'trafficLight' },
  { pairId: 'helmet', label: 'خوذة السباق', icon: 'helmet' },
  { pairId: 'whistle', label: 'صفارة الحكم', icon: 'whistle' },
  { pairId: 'tire', label: 'إطار قوي', icon: 'tire' },
  { pairId: 'compass', label: 'بوصلة الصحراء', icon: 'compass' },
];

export function shuffleArray<T>(items: T[], randomFn: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function getMemoryPairCount(level: number): number {
  if (level <= 1) return 3; // 6 cards
  if (level === 2) return 4; // 8 cards
  if (level === 3) return 6; // 12 cards
  return 8; // 16 cards
}

export function createMemoryDeck(
  level: number,
  randomFn: () => number = Math.random
): MemoryCardItem[] {
  const pairCount = getMemoryPairCount(level);
  const chosen = shuffleArray(MEMORY_POOL, randomFn).slice(0, pairCount);
  const deck: MemoryCardItem[] = [];
  for (const item of chosen) {
    deck.push({
      uid: `${item.pairId}-a`,
      pairId: item.pairId,
      label: item.label,
      icon: item.icon,
      matched: false,
    });
    deck.push({
      uid: `${item.pairId}-b`,
      pairId: item.pairId,
      label: item.label,
      icon: item.icon,
      matched: false,
    });
  }
  return shuffleArray(deck, randomFn);
}

export function generateLightSequence(
  level: number,
  randomFn: () => number = Math.random
): number[] {
  const length = Math.min(7, 2 + level); // L1=3, L2=4, L3=5, L4=6, L5=7
  const seq: number[] = [];
  for (let i = 0; i < length; i++) {
    seq.push(Math.floor(randomFn() * 4));
  }
  return seq;
}

const PATTERN_PUZZLES: Omit<LogicPuzzle, 'id'>[] = [
  // Level 1: Simple ABAB
  {
    mode: 'pattern',
    promptTitle: 'ما هي الصورة التالية في الصف؟',
    promptAudio: 'انظر للترتيب يا بطل! شاص، ثم كرة، شاص، ثم كرة... ماذا يأتي بعدها؟',
    sequenceIcons: ['shas', 'football', 'shas', 'football', 'mystery'],
    options: [
      { id: 'opt-1', label: 'شاص', icon: 'shas', isCorrect: true },
      { id: 'opt-2', label: 'كرة', icon: 'football', isCorrect: false },
      { id: 'opt-3', label: 'كأس', icon: 'trophy', isCorrect: false },
    ],
    hintIndex: 0,
  },
  {
    mode: 'pattern',
    promptTitle: 'أكمل مسار الأبطال!',
    promptAudio: 'قمع برتقالي، إطار، قمع برتقالي، إطار... ماذا نضع الآن؟',
    sequenceIcons: ['cone', 'tire', 'cone', 'tire', 'mystery'],
    options: [
      { id: 'opt-1', label: 'إطار', icon: 'tire', isCorrect: false },
      { id: 'opt-2', label: 'قمع', icon: 'cone', isCorrect: true },
      { id: 'opt-3', label: 'صفارة', icon: 'whistle', isCorrect: false },
    ],
    hintIndex: 1,
  },
  // Level 2+: AABB or ABC
  {
    mode: 'pattern',
    promptTitle: 'رتّب سيارات السباق!',
    promptAudio: 'شاص أحمر، شاص أحمر، شاص أزرق، شاص أزرق، شاص أحمر... من التالي؟',
    sequenceIcons: ['redShas', 'redShas', 'blueShas', 'blueShas', 'redShas', 'mystery'],
    options: [
      { id: 'opt-1', label: 'شاص أزرق', icon: 'blueShas', isCorrect: false },
      { id: 'opt-2', label: 'شاص أحمر', icon: 'redShas', isCorrect: true },
      { id: 'opt-3', label: 'كرة خضراء', icon: 'greenBall', isCorrect: false },
    ],
    hintIndex: 1,
  },
  {
    mode: 'pattern',
    promptTitle: 'أكمل سلسلة الفوز!',
    promptAudio: 'كرة، كأس، شاص... كرة، كأس... ماذا ينقص النهاية؟',
    sequenceIcons: ['football', 'trophy', 'shas', 'football', 'trophy', 'mystery'],
    options: [
      { id: 'opt-1', label: 'شاص', icon: 'shas', isCorrect: true },
      { id: 'opt-2', label: 'خوذة', icon: 'helmet', isCorrect: false },
      { id: 'opt-3', label: 'كرة', icon: 'football', isCorrect: false },
    ],
    hintIndex: 0,
  },
];

const ODD_ONE_PUZZLES: Omit<LogicPuzzle, 'id'>[] = [
  {
    mode: 'odd_one',
    promptTitle: 'اكتشف الشيء المختلف!',
    promptAudio: 'ثلاثة أشياء تستخدم في السفر والسيارات، وواحد فقط للعب في الملعب! أين المختلف؟',
    options: [
      { id: 'odd-1', label: 'شاص', icon: 'shas', isCorrect: false },
      { id: 'odd-2', label: 'إطار', icon: 'tire', isCorrect: false },
      { id: 'odd-3', label: 'كرة قدم', icon: 'football', isCorrect: true },
      { id: 'odd-4', label: 'إشارة مرور', icon: 'trafficLight', isCorrect: false },
    ],
    hintIndex: 2,
  },
  {
    mode: 'odd_one',
    promptTitle: 'من لا ينتمي للمجموعة؟',
    promptAudio: 'انتبه جيداً! ثلاثة في الملعب وواحد في الطريق!',
    options: [
      { id: 'odd-1', label: 'كرة قدم', icon: 'football', isCorrect: false },
      { id: 'odd-2', label: 'صفارة الحكم', icon: 'whistle', isCorrect: false },
      { id: 'odd-3', label: 'مضخة وقود', icon: 'fuelPump', isCorrect: true },
      { id: 'odd-4', label: 'كأس البطولة', icon: 'trophy', isCorrect: false },
    ],
    hintIndex: 2,
  },
  {
    mode: 'odd_one',
    promptTitle: 'أي شكل يختلف في اللون أو النوع؟',
    promptAudio: 'انظر للأشكال الأربعة واختر الشيء المختلف يا بطل!',
    options: [
      { id: 'odd-1', label: 'شاص أحمر', icon: 'redShas', isCorrect: false },
      { id: 'odd-2', label: 'طائرة', icon: 'airplane', isCorrect: true },
      { id: 'odd-3', label: 'شاص أزرق', icon: 'blueShas', isCorrect: false },
      { id: 'odd-4', label: 'شاص صحراوي', icon: 'shas', isCorrect: false },
    ],
    hintIndex: 1,
  },
];

const CAUSE_EFFECT_PUZZLES: Omit<LogicPuzzle, 'id'>[] = [
  {
    mode: 'cause_effect',
    promptTitle: 'السبب والنتيجة: ماذا نحتاج؟',
    promptAudio: 'أوه! مؤشر الوقود في الشاص فارغ! ماذا نستخدم لملئه؟',
    stimulusIcon: 'fuelEmpty',
    options: [
      { id: 'ce-1', label: 'مضخة الوقود', icon: 'fuelPump', isCorrect: true },
      { id: 'ce-2', label: 'صفارة الحكم', icon: 'whistle', isCorrect: false },
      { id: 'ce-3', label: 'كرة القدم', icon: 'football', isCorrect: false },
    ],
    hintIndex: 0,
  },
  {
    mode: 'cause_effect',
    promptTitle: 'كيف نصلح الإطار؟',
    promptAudio: 'الإطار فقد الهواء! ماذا نستخدم لنفخ الإطار من جديد؟',
    stimulusIcon: 'flatTire',
    options: [
      { id: 'ce-1', label: 'بوصلة', icon: 'compass', isCorrect: false },
      { id: 'ce-2', label: 'منفاخ الهواء', icon: 'airPump', isCorrect: true },
      { id: 'ce-3', label: 'كأس الذهب', icon: 'trophy', isCorrect: false },
    ],
    hintIndex: 1,
  },
  {
    mode: 'cause_effect',
    promptTitle: 'بعد اللعب في الطين!',
    promptAudio: 'الشاص اتسخ بالطين بعد المغامرة! كيف ننظفه ليصبح لامعاً؟',
    stimulusIcon: 'muddyTruck',
    options: [
      { id: 'ce-1', label: 'خرطوم الماء', icon: 'waterHose', isCorrect: true },
      { id: 'ce-2', label: 'قمع الطريق', icon: 'cone', isCorrect: false },
      { id: 'ce-3', label: 'خوذة', icon: 'helmet', isCorrect: false },
    ],
    hintIndex: 0,
  },
  {
    mode: 'cause_effect',
    promptTitle: 'الطريق مظلم ليلاً!',
    promptAudio: 'أقبل الليل والطريق مظلم! ماذا نشغّل لنرى أمامنا؟',
    stimulusIcon: 'nightRoad',
    options: [
      { id: 'ce-1', label: 'مصباح الشاص', icon: 'headlights', isCorrect: true },
      { id: 'ce-2', label: 'منفاخ الهواء', icon: 'airPump', isCorrect: false },
      { id: 'ce-3', label: 'مرمى الكرة', icon: 'goalNet', isCorrect: false },
    ],
    hintIndex: 0,
  },
];

export function generateLogicPuzzle(
  mode: WorkshopMode,
  level: number,
  index: number
): LogicPuzzle {
  const pool =
    mode === 'pattern'
      ? PATTERN_PUZZLES
      : mode === 'odd_one'
        ? ODD_ONE_PUZZLES
        : CAUSE_EFFECT_PUZZLES;

  // Higher adaptive levels lean toward latter items in the pool
  const offset = level >= 2 ? 1 : 0;
  const chosen = pool[(index + offset) % pool.length];
  return {
    ...chosen,
    id: `${mode}-${level}-${index}`,
  };
}

export const WHY_CARDS: WhyCard[] = [
  {
    id: 'why-engine',
    title: 'كيف يعمل محرك الشاص؟',
    shortQuestion: 'كيف يتحرك الشاص القوي فوق الرمال؟',
    explanationAudio:
      'بداخل المحرك مكابس قوية تتحرك للأعلى والأسفل مثل عضلات البطل! عندما يشتعل الوقود مع الهواء، يدفع المكبس بقوة فتدور الإطارات وينطلق الشاص!',
    explanationSteps: [
      'يدخل الهواء والوقود إلى المحرك',
      'تتحرك المكابس للأعلى والأسفل بقوة',
      'تدور العجلات وينطلق الشاص في الصحراء!',
    ],
    diagramType: 'engine',
    quizQuestion: 'ما الذي يدور ليجعل الشاص يتحرك على الأرض؟',
    quizOptions: [
      { id: 'q-1', label: 'الإطارات', icon: 'tire', isCorrect: true },
      { id: 'q-2', label: 'الكأس', icon: 'trophy', isCorrect: false },
      { id: 'q-3', label: 'الشمس', icon: 'sunbeam', isCorrect: false },
    ],
  },
  {
    id: 'why-bounce',
    title: 'لماذا ترتد كرة القدم؟',
    shortQuestion: 'لماذا تقفز الكرة للأعلى عندما تركلها أو تسقط على الأرض؟',
    explanationAudio:
      'الكرة مليئة بالهواء المضغوط! عندما تصطدم بالأرض، تنضغط قليلاً مثل النابض، ثم يدفعها الهواء للخارج فترتد عالياً إلى السماء!',
    explanationSteps: [
      'بداخل الكرة هواء مضغوط محبوس',
      'عند ملامسة الأرض تنضغط الكرة لحظة',
      'يرتد الهواء للخارج فتقفز الكرة للأعلى!',
    ],
    diagramType: 'bounce',
    quizQuestion: 'ماذا يوجد بداخل كرة القدم يجعلها ترتد؟',
    quizOptions: [
      { id: 'q-1', label: 'هواء مضغوط', icon: 'airPump', isCorrect: true },
      { id: 'q-2', label: 'وقود', icon: 'fuelPump', isCorrect: false },
      { id: 'q-3', label: 'طين', icon: 'muddyTruck', isCorrect: false },
    ],
  },
  {
    id: 'why-sky',
    title: 'لماذا السماء لونها أزرق؟',
    shortQuestion: 'لماذا نرى السماء زرقاء جميلة في النهار؟',
    explanationAudio:
      'ضوء الشمس أبيض ولكنه يحمل كل ألوان قوس قزح! وعندما يمر عبر الهواء فوقنا، ينتشر اللون الأزرق في كل مكان فنرى السماء زرقاء صافية!',
    explanationSteps: [
      'ضوء الشمس يجمع كل ألوان قوس قزح',
      'الهواء يبعثر الضوء الأزرق أكثر من غيره',
      'تتلون السماء بالأزرق الجميل فوق الملعب!',
    ],
    diagramType: 'sky',
    quizQuestion: 'من يرسل الضوء الأبيض الذي يحتوي كل الألوان؟',
    quizOptions: [
      { id: 'q-1', label: 'الشمس', icon: 'sunbeam', isCorrect: true },
      { id: 'q-2', label: 'إشارة المرور', icon: 'trafficLight', isCorrect: false },
      { id: 'q-3', label: 'السفينة', icon: 'ship', isCorrect: false },
    ],
  },
  {
    id: 'why-wing',
    title: 'كيف تطير الطائرة؟',
    shortQuestion: 'الطائرة ثقيلة جداً، فكيف تحلق بين الغيوم؟',
    explanationAudio:
      'جناح الطائرة مقوس من الأعلى! عندما تنطلق بسرعة، يندفع الهواء تحت الجناح بقوة أكبر من الأعلى، فيرفع الطائرة عالياً في السماء!',
    explanationSteps: [
      'المحركات تدفع الطائرة للأمام بسرعة',
      'الهواء تحت الجناح يدفعها للأعلى',
      'ترتفع الطائرة وتطير فوق السحاب!',
    ],
    diagramType: 'wing',
    quizQuestion: 'ما الذي يساعد الطائرة على التحليق في السماء؟',
    quizOptions: [
      { id: 'q-1', label: 'جناح الطائرة والهواء', icon: 'airplane', isCorrect: true },
      { id: 'q-2', label: 'صفارة الحكم', icon: 'whistle', isCorrect: false },
      { id: 'q-3', label: 'فرشاة الأسنان', icon: 'teeth', isCorrect: false },
    ],
  },
  {
    id: 'why-ship',
    title: 'لماذا تطفو السفينة الكبيرة؟',
    shortQuestion: 'لماذا لا تغرق السفينة الضخمة في البحر؟',
    explanationAudio:
      'السفينة مجوّفة ومليئة بالهواء من الداخل! وزنها موزع على مساحة كبيرة فتدفع الماء بقوة، والماء يرد بدفعها للأعلى فتطفو بأمان!',
    explanationSteps: [
      'داخل السفينة غرف واسعة مليئة بالهواء',
      'جسمها العريض يدفع كمية كبيرة من الماء',
      'الماء يرفع السفينة فتبحر فوق الأمواج!',
    ],
    diagramType: 'ship',
    quizQuestion: 'أين تبحر السفينة التي تطفو فوق الماء؟',
    quizOptions: [
      { id: 'q-1', label: 'في البحر', icon: 'ship', isCorrect: true },
      { id: 'q-2', label: 'على الشارع', icon: 'trafficLight', isCorrect: false },
      { id: 'q-3', label: 'في المرمى', icon: 'goalNet', isCorrect: false },
    ],
  },
];
