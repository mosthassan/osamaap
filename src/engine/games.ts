import {
  DisappearedRound,
  ExploreCard,
  GameItemIcon,
  GeniusMode,
  GeniusPuzzle,
  MemoryCardItem,
  SmartHeartScenario,
} from './types';

// ============================================================================
// 1. Memory & Focus Arena (Animals, Fruits, Space, Geometric Shapes, Balls)
// ============================================================================

interface CardTemplate {
  pairId: string;
  label: string;
  icon: GameItemIcon;
}

export const MEMORY_POOL: CardTemplate[] = [
  { pairId: 'lion', label: 'أسد', icon: 'lion' },
  { pairId: 'camel', label: 'جمل', icon: 'camel' },
  { pairId: 'elephant', label: 'فيل', icon: 'elephant' },
  { pairId: 'fish', label: 'سمكة', icon: 'fish' },
  { pairId: 'apple', label: 'تفاحة', icon: 'apple' },
  { pairId: 'banana', label: 'موزة', icon: 'banana' },
  { pairId: 'strawberry', label: 'فراولة', icon: 'strawberry' },
  { pairId: 'watermelon', label: 'بطيخ', icon: 'watermelon' },
  { pairId: 'sun', label: 'شمس', icon: 'sun' },
  { pairId: 'moon', label: 'قمر', icon: 'moon' },
  { pairId: 'rocket', label: 'صاروخ', icon: 'rocket' },
  { pairId: 'planet', label: 'كوكب', icon: 'planet' },
  { pairId: 'star', label: 'نجمة', icon: 'starShape' },
  { pairId: 'heart', label: 'قلب', icon: 'heartShape' },
  { pairId: 'triangle', label: 'مثلث', icon: 'triangleShape' },
  { pairId: 'football', label: 'كرة قدم', icon: 'football' },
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

export function createDisappearedRound(
  level: number,
  randomFn: () => number = Math.random
): DisappearedRound {
  const itemCount = Math.min(5, 2 + level); // L1=3, L2=4, L3+=5
  const pool = shuffleArray(MEMORY_POOL, randomFn);
  const shownItems = pool.slice(0, itemCount).map((t) => ({
    id: t.pairId,
    label: t.label,
    icon: t.icon,
  }));

  const missingIdx = Math.floor(randomFn() * shownItems.length);
  const missingItem = shownItems[missingIdx];
  const distractors = pool
    .slice(itemCount, itemCount + 2)
    .map((t) => ({ id: t.pairId, label: t.label, icon: t.icon, isCorrect: false }));

  const choices = shuffleArray(
    [{ ...missingItem, isCorrect: true }, ...distractors],
    randomFn
  );

  return {
    id: `disappeared-${level}-${missingItem.id}-${Math.floor(randomFn() * 1000)}`,
    shownItems,
    missingItem,
    choices,
  };
}

// ============================================================================
// 2. Little Genius (Counting 1..10, Comparisons, Patterns & Odd-One-Out)
// ============================================================================

const ARABIC_NUM_WORDS = [
  'صفر',
  'واحد',
  'اثنان',
  'ثلاثة',
  'أربعة',
  'خمسة',
  'ستة',
  'سبعة',
  'ثمانية',
  'تسعة',
  'عشرة',
];

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠'];

const COUNTING_THEMES: { icon: GameItemIcon; singular: string; plural: string }[] = [
  { icon: 'apple', singular: 'تفاحة', plural: 'تفاحات' },
  { icon: 'starShape', singular: 'نجمة', plural: 'نجوم' },
  { icon: 'football', singular: 'كرة', plural: 'كرات' },
  { icon: 'banana', singular: 'موزة', plural: 'موزات' },
  { icon: 'rocket', singular: 'صاروخ', plural: 'صواريخ' },
  { icon: 'fish', singular: 'سمكة', plural: 'أسماك' },
];

const COMPARE_PUZZLES: Omit<GeniusPuzzle, 'id'>[] = [
  {
    mode: 'compare',
    promptAudioId: 'genius_cmp_1',
    promptTitle: 'أيهما أكبر حجماً؟',
    promptAudio: 'انظر يا أسامة! أيهما أكبر حجماً: الفيل أم النحلة؟',
    options: [
      { id: 'c-1', label: 'الفيل', voiceLabel: 'الفيل كبير', compareVisual: { icon: 'elephant', scale: 'big' }, isCorrect: true },
      { id: 'c-2', label: 'النحلة', voiceLabel: 'النحلة صغيرة', compareVisual: { icon: 'bee', scale: 'small' }, isCorrect: false },
    ],
    hintIndex: 0,
  },
  {
    mode: 'compare',
    promptAudioId: 'genius_cmp_2',
    promptTitle: 'أيهما أطول رقبة؟',
    promptAudio: 'أيهما أطول يا أسامة: الزرافة أم القطة؟',
    options: [
      { id: 'c-1', label: 'القطة', voiceLabel: 'القطة قصيرة', compareVisual: { icon: 'cat', scale: 'short' }, isCorrect: false },
      { id: 'c-2', label: 'الزرافة', voiceLabel: 'الزرافة طويلة', compareVisual: { icon: 'giraffe', scale: 'tall' }, isCorrect: true },
    ],
    hintIndex: 1,
  },
  {
    mode: 'compare',
    promptAudioId: 'genius_cmp_3',
    promptTitle: 'أيهما أسرع في السباق؟',
    promptAudio: 'فكّر يا عبقري! أيهما أسرع: الصاروخ أم السلحفاة؟',
    options: [
      { id: 'c-1', label: 'الصاروخ', voiceLabel: 'الصاروخ سريع جداً', icon: 'rocket', isCorrect: true },
      { id: 'c-2', label: 'السلحفاة', voiceLabel: 'السلحفاة بطيئة', icon: 'turtle', isCorrect: false },
    ],
    hintIndex: 0,
  },
  {
    mode: 'compare',
    promptAudioId: 'genius_cmp_4',
    promptTitle: 'أيهما أصغر حجماً؟',
    promptAudio: 'انتبه للسؤال! أيهما أصغر حجماً: القمر أم التفاحة؟',
    options: [
      { id: 'c-1', label: 'التفاحة', voiceLabel: 'التفاحة صغيرة', compareVisual: { icon: 'apple', scale: 'small' }, isCorrect: true },
      { id: 'c-2', label: 'القمر', voiceLabel: 'القمر كبير', compareVisual: { icon: 'moon', scale: 'big' }, isCorrect: false },
    ],
    hintIndex: 0,
  },
  {
    mode: 'compare',
    promptAudioId: 'genius_cmp_5',
    promptTitle: 'أيهما أكثر عدداً؟',
    promptAudio: 'عدّ جيداً! أيهما أكثر عدداً: خمس نجوم أم نجمتان؟',
    options: [
      { id: 'c-1', label: 'خمس نجوم', voiceLabel: 'خمس نجوم أكثر', compareVisual: { icon: 'starShape', scale: 'big', count: 5 }, isCorrect: true },
      { id: 'c-2', label: 'نجمتان', voiceLabel: 'نجمتان أقل', compareVisual: { icon: 'starShape', scale: 'small', count: 2 }, isCorrect: false },
    ],
    hintIndex: 0,
  },
];

const LOGIC_PUZZLES: Omit<GeniusPuzzle, 'id'>[] = [
  {
    mode: 'logic',
    promptAudioId: 'genius_logic_1',
    promptTitle: 'أكمل النمط!',
    promptAudio: 'انظر يا أسامة! تفاحة، موزة، تفاحة، موزة... ماذا يأتي بعدها؟',
    sequenceIcons: ['apple', 'banana', 'apple', 'banana', 'mystery'],
    options: [
      { id: 'l-1', label: 'تفاحة', voiceLabel: 'تفاحة', icon: 'apple', isCorrect: true },
      { id: 'l-2', label: 'موزة', voiceLabel: 'موزة', icon: 'banana', isCorrect: false },
      { id: 'l-3', label: 'أسد', voiceLabel: 'أسد', icon: 'lion', isCorrect: false },
    ],
    hintIndex: 0,
  },
  {
    mode: 'logic',
    promptAudioId: 'genius_logic_2',
    promptTitle: 'اكتشف المختلف!',
    promptAudio: 'ثلاثة من الفواكه اللذيذة وواحد حيوان! أين المختلف؟',
    options: [
      { id: 'l-1', label: 'تفاحة', voiceLabel: 'تفاحة', icon: 'apple', isCorrect: false },
      { id: 'l-2', label: 'فراولة', voiceLabel: 'فراولة', icon: 'strawberry', isCorrect: false },
      { id: 'l-3', label: 'أسد', voiceLabel: 'أسد', icon: 'lion', isCorrect: true },
      { id: 'l-4', label: 'بطيخ', voiceLabel: 'بطيخ', icon: 'watermelon', isCorrect: false },
    ],
    hintIndex: 2,
  },
  {
    mode: 'logic',
    promptAudioId: 'genius_logic_3',
    promptTitle: 'أكمل سلسلة الفضاء!',
    promptAudio: 'شمس، قمر، شمس، قمر... ما الذي ينقص النهاية؟',
    sequenceIcons: ['sun', 'moon', 'sun', 'moon', 'mystery'],
    options: [
      { id: 'l-1', label: 'قمر', voiceLabel: 'قمر', icon: 'moon', isCorrect: false },
      { id: 'l-2', label: 'شمس', voiceLabel: 'شمس', icon: 'sun', isCorrect: true },
      { id: 'l-3', label: 'سمكة', voiceLabel: 'سمكة', icon: 'fish', isCorrect: false },
    ],
    hintIndex: 1,
  },
  {
    mode: 'logic',
    promptAudioId: 'genius_logic_4',
    promptTitle: 'من يعيش في السماء والفضاء؟',
    promptAudio: 'انتبه يا ذكي! ثلاثة حيوانات وشيء واحد يطير إلى الفضاء!',
    options: [
      { id: 'l-1', label: 'جمل', voiceLabel: 'جمل', icon: 'camel', isCorrect: false },
      { id: 'l-2', label: 'صاروخ', voiceLabel: 'صاروخ', icon: 'rocket', isCorrect: true },
      { id: 'l-3', label: 'فيل', voiceLabel: 'فيل', icon: 'elephant', isCorrect: false },
      { id: 'l-4', label: 'قطة', voiceLabel: 'قطة', icon: 'cat', isCorrect: false },
    ],
    hintIndex: 1,
  },
  {
    mode: 'logic',
    promptAudioId: 'genius_logic_5',
    promptTitle: 'أكمل نمط الأشكال!',
    promptAudio: 'نجمة، نجمة، قلب، نجمة، نجمة... ماذا يأتي بعد ذلك؟',
    sequenceIcons: ['starShape', 'starShape', 'heartShape', 'starShape', 'starShape', 'mystery'],
    options: [
      { id: 'l-1', label: 'قلب', voiceLabel: 'قلب', icon: 'heartShape', isCorrect: true },
      { id: 'l-2', label: 'نجمة', voiceLabel: 'نجمة', icon: 'starShape', isCorrect: false },
      { id: 'l-3', label: 'مثلث', voiceLabel: 'مثلث', icon: 'triangleShape', isCorrect: false },
    ],
    hintIndex: 0,
  },
];

export function generateGeniusPuzzle(
  mode: GeniusMode,
  level: number,
  index: number
): GeniusPuzzle {
  if (mode === 'counting') {
    const maxNum = Math.min(10, 3 + level * 2); // L1: up to 5, L2: up to 7, L3+: up to 9..10
    const minNum = level >= 3 ? 3 : 1;
    const targetCount = minNum + ((index * 3 + level) % (maxNum - minNum + 1));
    const theme = COUNTING_THEMES[(index + level) % COUNTING_THEMES.length];

    const distractorA = targetCount > 1 ? targetCount - 1 : targetCount + 2;
    const distractorB = targetCount < 10 ? targetCount + 1 : targetCount - 2;
    const nums = [targetCount, distractorA, distractorB];
    const rotated = [
      nums[index % 3],
      nums[(index + 1) % 3],
      nums[(index + 2) % 3],
    ];
    const hintIndex = rotated.indexOf(targetCount);

    return {
      id: `counting-${level}-${index}-${targetCount}`,
      mode: 'counting',
      promptAudioId: `genius_count_${theme.icon}`,
      promptTitle: 'عدّ الأشكال واختر الرقم الصحيح!',
      promptAudio: `كم عدد ال${theme.plural} في الصورة يا أسامة؟ عدّها واختر الرقم!`,
      countItems: { icon: theme.icon, count: targetCount },
      options: rotated.map((num, idx) => ({
        id: `num-${idx}-${num}`,
        label: ARABIC_NUM_WORDS[num],
        voiceLabel: ARABIC_NUM_WORDS[num],
        displayNumber: ARABIC_DIGITS[num],
        isCorrect: num === targetCount,
      })),
      hintIndex,
    };
  }

  const pool = mode === 'compare' ? COMPARE_PUZZLES : LOGIC_PUZZLES;
  const chosen = pool[(index + (level > 1 ? 1 : 0)) % pool.length];
  return {
    ...chosen,
    id: `${mode}-${level}-${index}`,
  };
}

// ============================================================================
// 3. World of Exploration (12 Rich Audio-Visual Encyclopedia Cards)
// ============================================================================

export const EXPLORE_CARDS: ExploreCard[] = [
  {
    id: 'exp-lion',
    topic: 'animals',
    topicLabel: 'الحيوانات',
    title: 'الأسد ملك الغابة',
    explanationAudioId: 'explore_lion_info',
    explanationAudio: 'الأسد حيوان قوي وشجاع، يعيش في السافانا الخضراء وله لبدة جميلة تحمي رقبته!',
    diagramType: 'savanna',
    quizAudioId: 'explore_lion_q',
    quizAudio: 'أين يعيش الأسد يا أسامة؟',
    quizQuestion: 'أين يعيش الأسد؟',
    quizOptions: [
      { id: 'q-1', label: 'السافانا والغابة', icon: 'savanna', isCorrect: true },
      { id: 'q-2', label: 'أعماق البحر', icon: 'sea', isCorrect: false },
      { id: 'q-3', label: 'على سطح القمر', icon: 'moon', isCorrect: false },
    ],
  },
  {
    id: 'exp-camel',
    topic: 'animals',
    topicLabel: 'الحيوانات',
    title: 'الجمل سفينة الصحراء',
    explanationAudioId: 'explore_camel_info',
    explanationAudio: 'الجمل صبور جداً ويعيش في الصحراء الحارة، ويخزن الطاقة في سنامه ليسير مسافات طويلة!',
    diagramType: 'desert',
    quizAudioId: 'explore_camel_q',
    quizAudio: 'من هو الحيوان الذي يعيش في الصحراء؟',
    quizQuestion: 'من يعيش في الصحراء؟',
    quizOptions: [
      { id: 'q-1', label: 'السمكة', icon: 'fish', isCorrect: false },
      { id: 'q-2', label: 'الجمل', icon: 'camel', isCorrect: true },
      { id: 'q-3', label: 'الفيل', icon: 'elephant', isCorrect: false },
    ],
  },
  {
    id: 'exp-sun',
    topic: 'space',
    topicLabel: 'الفضاء',
    title: 'الشمس المضيئة',
    explanationAudioId: 'explore_sun_info',
    explanationAudio: 'الشمس نجم كبير ومضيء في الفضاء! تعطينا الضوء والدفء في النهار وتدور حولها الكواكب!',
    diagramType: 'sun_system',
    quizAudioId: 'explore_sun_q',
    quizAudio: 'ما الذي يعطينا الضوء والدفء في النهار؟',
    quizQuestion: 'ماذا يعطينا الضوء في النهار؟',
    quizOptions: [
      { id: 'q-1', label: 'الشمس', icon: 'sun', isCorrect: true },
      { id: 'q-2', label: 'التفاحة', icon: 'apple', isCorrect: false },
      { id: 'q-3', label: 'الكرة', icon: 'football', isCorrect: false },
    ],
  },
  {
    id: 'exp-moon',
    topic: 'space',
    topicLabel: 'الفضاء',
    title: 'القمر في الليل',
    explanationAudioId: 'explore_moon_info',
    explanationAudio: 'القمر يدور حول كوكب الأرض، ونراه يضيء في السماء الجميلة ليلاً بين النجوم!',
    diagramType: 'moon_night',
    quizAudioId: 'explore_moon_q',
    quizAudio: 'متى نرى القمر والنجوم تلمع في السماء؟',
    quizQuestion: 'ما الذي يضيء السماء ليلاً؟',
    quizOptions: [
      { id: 'q-1', label: 'القمر', icon: 'moon', isCorrect: true },
      { id: 'q-2', label: 'السحاب الممطر', icon: 'cloudRain', isCorrect: false },
      { id: 'q-3', label: 'الجمل', icon: 'camel', isCorrect: false },
    ],
  },
  {
    id: 'exp-eye',
    topic: 'body',
    topicLabel: 'جسمي وحواسي',
    title: 'حاسة البصر والعين',
    explanationAudioId: 'explore_eye_info',
    explanationAudio: 'أعطانا الله عينين جميلتين لنرى بهما الألوان والطيور، ونحافظ عليهما بالراحة والبعد عن الشاشات طويلاً!',
    diagramType: 'sense_eye',
    quizAudioId: 'explore_eye_q',
    quizAudio: 'بأي عضو نرى الألوان الجميلة يا أسامة؟',
    quizQuestion: 'بماذا نرى الألوان؟',
    quizOptions: [
      { id: 'q-1', label: 'العين', icon: 'eye', isCorrect: true },
      { id: 'q-2', label: 'الأذن', icon: 'ear', isCorrect: false },
      { id: 'q-3', label: 'الموزة', icon: 'banana', isCorrect: false },
    ],
  },
  {
    id: 'exp-ear',
    topic: 'body',
    topicLabel: 'جسمي وحواسي',
    title: 'حاسة السمع والأذن',
    explanationAudioId: 'explore_ear_info',
    explanationAudio: 'نسمع بأذنينا صوت ماما وبابا، وزقزقة العصافير، وصفارة الحكم في الملعب!',
    diagramType: 'sense_ear',
    quizAudioId: 'explore_ear_q',
    quizAudio: 'بأي عضو نسمع صوت بابا وماما؟',
    quizQuestion: 'بماذا نسمع الأصوات؟',
    quizOptions: [
      { id: 'q-1', label: 'الأذن', icon: 'ear', isCorrect: true },
      { id: 'q-2', label: 'العين', icon: 'eye', isCorrect: false },
      { id: 'q-3', label: 'التفاحة', icon: 'apple', isCorrect: false },
    ],
  },
  {
    id: 'exp-rain',
    topic: 'weather',
    topicLabel: 'الفصول والطقس',
    title: 'كيف ينزل المطر؟',
    explanationAudioId: 'explore_rain_info',
    explanationAudio: 'ترتفع قطرات الماء إلى السماء وتصنع غيوماً، وعندما تمتلئ الغيوم ينزل المطر ليسقي الأشجار والأزهار!',
    diagramType: 'rain_cycle',
    quizAudioId: 'explore_rain_q',
    quizAudio: 'من أين ينزل المطر ليسقي الأشجار؟',
    quizQuestion: 'من أين ينزل المطر؟',
    quizOptions: [
      { id: 'q-1', label: 'السحاب', icon: 'cloudRain', isCorrect: true },
      { id: 'q-2', label: 'الصاروخ', icon: 'rocket', isCorrect: false },
      { id: 'q-3', label: 'الطبيب', icon: 'doctor', isCorrect: false },
    ],
  },
  {
    id: 'exp-summer',
    topic: 'weather',
    topicLabel: 'الفصول والطقس',
    title: 'فصل الصيف الدافئ',
    explanationAudioId: 'explore_summer_info',
    explanationAudio: 'في فصل الصيف تكون الشمس مشرقة والجو دافئاً، ونشرب الكثير من الماء ونرتدي ملابس خفيفة!',
    diagramType: 'summer_sun',
    quizAudioId: 'explore_summer_q',
    quizAudio: 'ماذا نشرب كثيراً في فصل الصيف الدافئ؟',
    quizQuestion: 'ماذا نشرب في الصيف؟',
    quizOptions: [
      { id: 'q-1', label: 'الماء النقي', icon: 'water', isCorrect: true },
      { id: 'q-2', label: 'سيارة الإطفاء', icon: 'firetruck', isCorrect: false },
      { id: 'q-3', label: 'الهلال', icon: 'moon', isCorrect: false },
    ],
  },
  {
    id: 'exp-apple',
    topic: 'fruits',
    topicLabel: 'الفواكه الصحية',
    title: 'التفاح اللذيذ',
    explanationAudioId: 'explore_apple_info',
    explanationAudio: 'التفاح فاكهة لذيذة ومقرمشة تنمو على الأشجار، وتجعل جسم أسامة وأسنانه قوية!',
    diagramType: 'orchard_apple',
    quizAudioId: 'explore_apple_q',
    quizAudio: 'أي صورة هي فاكهة التفاح الصحية؟',
    quizQuestion: 'اختر فاكهة التفاح',
    quizOptions: [
      { id: 'q-1', label: 'تفاحة', icon: 'apple', isCorrect: true },
      { id: 'q-2', label: 'كرة', icon: 'football', isCorrect: false },
      { id: 'q-3', label: 'نحلة', icon: 'bee', isCorrect: false },
    ],
  },
  {
    id: 'exp-banana',
    topic: 'fruits',
    topicLabel: 'الفواكه الصحية',
    title: 'الموز يمنحنا الطاقة',
    explanationAudioId: 'explore_banana_info',
    explanationAudio: 'الموز الأصفر غني بالطاقة والفيتامينات، يأكله الأبطال قبل اللعب والجري في الملعب!',
    diagramType: 'banana_tree',
    quizAudioId: 'explore_banana_q',
    quizAudio: 'أي فاكهة صفراء تمنحنا الطاقة؟',
    quizQuestion: 'اختر الموز الأصفر',
    quizOptions: [
      { id: 'q-1', label: 'موزة', icon: 'banana', isCorrect: true },
      { id: 'q-2', label: 'فراولة', icon: 'strawberry', isCorrect: false },
      { id: 'q-3', label: 'سمكة', icon: 'fish', isCorrect: false },
    ],
  },
  {
    id: 'exp-doctor',
    topic: 'jobs',
    topicLabel: 'المهن البطولية',
    title: 'الطبيب الماهر',
    explanationAudioId: 'explore_doctor_info',
    explanationAudio: 'الطبيب يساعد المرضى ويفحص قلوبنا بالسماعة لكي نشفى ونعود بصحة وسعادة!',
    diagramType: 'clinic',
    quizAudioId: 'explore_doctor_q',
    quizAudio: 'من يساعدنا عندما نمرض لنصبح بصحة جيدة؟',
    quizQuestion: 'من يساعد المرضى؟',
    quizOptions: [
      { id: 'q-1', label: 'الطبيب', icon: 'doctor', isCorrect: true },
      { id: 'q-2', label: 'رجل الإطفاء', icon: 'firefighter', isCorrect: false },
      { id: 'q-3', label: 'السلحفاة', icon: 'turtle', isCorrect: false },
    ],
  },
  {
    id: 'exp-firefighter',
    topic: 'jobs',
    topicLabel: 'المهن البطولية',
    title: 'رجل الإطفاء الشجاع',
    explanationAudioId: 'explore_firefighter_info',
    explanationAudio: 'رجل الإطفاء الشجاع يركب سيارة الإطفاء الحمراء ويستخدم الماء لإطفاء الحرائق وإنقاذ الناس!',
    diagramType: 'fire_station',
    quizAudioId: 'explore_firefighter_q',
    quizAudio: 'من يطفئ الحرائق وينقذ الناس بشجاعة؟',
    quizQuestion: 'من البطل الشجاع؟',
    quizOptions: [
      { id: 'q-1', label: 'رجل الإطفاء', icon: 'firefighter', isCorrect: true },
      { id: 'q-2', label: 'الموزة', icon: 'banana', isCorrect: false },
      { id: 'q-3', label: 'القمر', icon: 'moon', isCorrect: false },
    ],
  },
];

// ============================================================================
// 4. Smart Heart (10 Scenarios for Emotions, Empathy & Good Manners)
// ============================================================================

export const SMART_HEART_SCENARIOS: SmartHeartScenario[] = [
  {
    id: 'sh-happy',
    category: 'emotions',
    title: 'أين الوجه السعيد؟',
    promptAudioId: 'heart_happy_q',
    promptAudio: 'يا أسامة، عندما تفرح بهدية جميلة كيف يكون وجهك؟ اختر الوجه السعيد!',
    sceneIcon: 'starShape',
    options: [
      { id: 'o1', label: 'سعيد ومبتسم', icon: 'happyFace', isCorrect: true, feedbackAudioId: 'heart_happy_ok', feedbackAudio: 'أحسنت! الابتسامة الجميلة تنشر السعادة!' },
      { id: 'o2', label: 'حزين', icon: 'sadFace', isCorrect: false, feedbackAudio: 'هذا وجه حزين، ابحث عن الوجه المبتسم!' },
      { id: 'o3', label: 'غاضب', icon: 'angryFace', isCorrect: false, feedbackAudio: 'هذا وجه غاضب، أين الابتسامة؟' },
    ],
  },
  {
    id: 'sh-sad',
    category: 'emotions',
    title: 'تعرّف على الحزن',
    promptAudioId: 'heart_sad_q',
    promptAudio: 'صديقك ضاعت لعبته وهو يشعر بالحزن. أي وجه يدل على الحزن؟',
    sceneIcon: 'toys',
    options: [
      { id: 'o1', label: 'فرحان', icon: 'happyFace', isCorrect: false, feedbackAudio: 'هذا سعيد، نحن نبحث عن الوجه الحزين!' },
      { id: 'o2', label: 'حزين', icon: 'sadFace', isCorrect: true, feedbackAudioId: 'heart_sad_ok', feedbackAudio: 'صحيح! وعندما نرى صديقاً حزيناً نواسه ونخفف عنه.' },
      { id: 'o3', label: 'غاضب', icon: 'angryFace', isCorrect: false, feedbackAudio: 'هذا غاضب، انظر للوجه ذي الدمعة!' },
    ],
  },
  {
    id: 'sh-angry',
    category: 'emotions',
    title: 'ماذا نفعل عند الغضب؟',
    promptAudioId: 'heart_angry_q',
    promptAudio: 'إذا شعرت بالغضب الشديد، ما التصرف الذكي الذي يهدّئ قلبك؟',
    sceneIcon: 'angryFace',
    options: [
      { id: 'o1', label: 'نشرب ماءً ونهدأ', icon: 'water', isCorrect: true, feedbackAudioId: 'heart_angry_ok', feedbackAudio: 'رائع يا أسامة! التنفس العميق وشرب الماء يذهب الغضب!' },
      { id: 'o2', label: 'نكسر الألعاب', icon: 'toys', isCorrect: false, feedbackAudio: 'تكسير الألعاب يفسدها، البطل يهدأ ويشرب ماءً!' },
    ],
  },
  {
    id: 'sh-fall',
    category: 'manners',
    title: 'صديقك سقط في الملعب!',
    promptAudioId: 'heart_fall_q',
    promptAudio: 'أوه! سقط صديقك أثناء الجري بالكرة وتألم! ماذا تفعل يا أسامة؟',
    sceneIcon: 'football',
    options: [
      { id: 'o1', label: 'أساعده ليقف', icon: 'helpFriend', isCorrect: true, feedbackAudioId: 'heart_fall_ok', feedbackAudio: 'بارك الله فيك! البطل الحقيقي يساعد أصدقاءه دائماً!' },
      { id: 'o2', label: 'أتركه حزيناً', icon: 'sadFace', isCorrect: false, feedbackAudio: 'صديقنا يحتاج مساعدتنا، هيا نمد يدنا له!' },
    ],
  },
  {
    id: 'sh-share',
    category: 'manners',
    title: 'المشاركة مع الأصدقاء',
    promptAudioId: 'heart_share_q',
    promptAudio: 'أخوك أو صديقك يريد أن يلعب بالكرة معك. ماذا تفعل؟',
    sceneIcon: 'football',
    options: [
      { id: 'o1', label: 'نتشارك اللعب معاً', icon: 'shareToys', isCorrect: true, feedbackAudioId: 'heart_share_ok', feedbackAudio: 'ممتاز! اللعب معاً بالمشاركة أجمل بكثير!' },
      { id: 'o2', label: 'أغضب وأمنعه', icon: 'angryFace', isCorrect: false, feedbackAudio: 'المشاركة تجلب الحب والفرح بيننا!' },
    ],
  },
  {
    id: 'sh-permission',
    category: 'manners',
    title: 'أدب الاستئذان',
    promptAudioId: 'heart_permission_q',
    promptAudio: 'تريد الدخول إلى غرفة ماما وبابا أو أخذ شيء لغيرك. ماذا تفعل أولاً؟',
    sceneIcon: 'parents',
    options: [
      { id: 'o1', label: 'أطرق الباب وأستأذن', icon: 'knockDoor', isCorrect: true, feedbackAudioId: 'heart_permission_ok', feedbackAudio: 'أحسنت يا مؤدب! الاستئذان من أجمل الأخلاق!' },
      { id: 'o2', label: 'أدخل فجأة', icon: 'rocket', isCorrect: false, feedbackAudio: 'لا ندخل فجأة، نطرق الباب بلطف ونستأذن!' },
    ],
  },
  {
    id: 'sh-truth',
    category: 'manners',
    title: 'البطل صادق دائماً',
    promptAudioId: 'heart_truth_q',
    promptAudio: 'انكسرت لعبة دون قصد منك. ماذا تقول لماما وبابا؟',
    sceneIcon: 'toys',
    options: [
      { id: 'o1', label: 'أقول الصدق بلطف', icon: 'truthful', isCorrect: true, feedbackAudioId: 'heart_truth_ok', feedbackAudio: 'ما شاء الله! الصدق صفة الأبطال الذين يحبهم الله!' },
      { id: 'o2', label: 'أخفي الأمر غاضباً', icon: 'angryFace', isCorrect: false, feedbackAudio: 'الصدق يجعل ماما وبابا فخورين بك دائماً!' },
    ],
  },
  {
    id: 'sh-thanks',
    category: 'manners',
    title: 'كلمة الشكر الجميلة',
    promptAudioId: 'heart_thanks_q',
    promptAudio: 'قدّمت لك ماما عصيراً طازجاً أو هدية. ماذا تقول لها؟',
    sceneIcon: 'apple',
    options: [
      { id: 'o1', label: 'أقول شكراً بابتسامة', icon: 'thanks', isCorrect: true, feedbackAudioId: 'heart_thanks_ok', feedbackAudio: 'رائع! كلمة شكراً تسعد قلب ماما وبابا!' },
      { id: 'o2', label: 'آخذه وأذهب حزيناً', icon: 'sadFace', isCorrect: false, feedbackAudio: 'تذكر أن تقول شكراً بابتسامة جميلة!' },
    ],
  },
  {
    id: 'sh-parents',
    category: 'manners',
    title: 'بر الوالدين',
    promptAudioId: 'heart_parents_q',
    promptAudio: 'ندتك ماما لتساعدها في ترتيب الطاولة. كيف تستجيب؟',
    sceneIcon: 'parents',
    options: [
      { id: 'o1', label: 'أساعدها بحب وحضن', icon: 'hugParents', isCorrect: true, feedbackAudioId: 'heart_parents_ok', feedbackAudio: 'رضى الله في رضى الوالدين! أنت رائع يا أسامة!' },
      { id: 'o2', label: 'أغضب وأرفض', icon: 'angryFace', isCorrect: false, feedbackAudio: 'نسمع كلام ماما وبابا بكل حب واحترام!' },
    ],
  },
  {
    id: 'sh-kind-words',
    category: 'emotions',
    title: 'صديقك حزين، كيف تسعده؟',
    promptAudioId: 'heart_kind_q',
    promptAudio: 'رأيت صديقك يبكي لأنه اشتاق لوالدته. ماذا تقدم له؟',
    sceneIcon: 'sadFace',
    options: [
      { id: 'o1', label: 'ابتسامة ولعبة لطيفة', icon: 'shareToys', isCorrect: true, feedbackAudioId: 'heart_kind_ok', feedbackAudio: 'قلبُك ذكي ورحيم يا أسامة!' },
      { id: 'o2', label: 'وجه غاضب', icon: 'angryFace', isCorrect: false, feedbackAudio: 'الصديق الحزين يحتاج ابتسامة وكلمة طيبة!' },
    ],
  },
];
