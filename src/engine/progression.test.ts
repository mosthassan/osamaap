import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  addCustomMotivationalReward,
  buyMotivationalCoupon,
  computeNextAdaptiveProgress,
  createInitialAppState,
  createParentGateChallenge,
  DEFAULT_MISSIONS,
  deleteCustomMotivationalReward,
  evaluateAchievements,
  getSavingsGoalSummary,
  redeemPurchasedCoupon,
  resetDailyRollover,
  setSavingsGoal,
  tickDailyUsage,
  unlockOrEquipGarageItem,
  verifyParentGateAnswer,
} from './progression';
import {
  createDisappearedRound,
  createMemoryDeck,
  EXPLORE_CARDS,
  generateGeniusPuzzle,
  SMART_HEART_SCENARIOS,
} from './games';
import { computeCropLayout, computeRectCropLayout } from './avatar';
import { groupAudioManifest, pickArabicVoice, resolveAudioTier } from './audio';
import {
  createInitialCollectibles,
  findNextPendingGate,
  getRoadBiome,
  isFlagCompletelyColored,
  PALESTINE_GATES,
} from './palestineTrip';
import {
  base64DataUrlToBlob,
  blobToBase64DataUrl,
  buildStateSyncSignature,
  hasRequiredFirebaseConfig,
  isValidSyncCode,
  normalizeSyncCode,
  readFirebaseEnvConfig,
} from './firebase';
import { mergeAppState } from './storage';
import {
  ALPHABET_LETTERS,
  ALPHABET_WAGONS,
  buildLetterHuntRound,
  getWagonLetters,
} from './alphabet';

test('initial state is personalized for Osama with 6-pillar progress', () => {
  const state = createInitialAppState('2026-12-12');
  assert.equal(state.childName, 'أسامة');
  assert.equal(state.stars, 10);
  assert.equal(state.companion.vehicle, 'shas');
  assert.ok(state.progress.explore);
  assert.ok(state.progress.genius);
  assert.ok(state.progress.memory);
  assert.ok(state.progress.heart);
  assert.ok(state.progress.creative);
});

test('adaptive difficulty advances on consecutive streak and steps down gently on misses', () => {
  let progress = { level: 1, streak: 0, misses: 0, completedCount: 0 };

  progress = computeNextAdaptiveProgress(progress, true);
  assert.equal(progress.level, 1);
  assert.equal(progress.streak, 1);

  progress = computeNextAdaptiveProgress(progress, true);
  assert.equal(progress.level, 2);
  assert.equal(progress.streak, 0);

  progress = computeNextAdaptiveProgress(progress, false);
  progress = computeNextAdaptiveProgress(progress, false);
  assert.equal(progress.level, 1);
});

test('treasure gallery unlocks vehicles, colors, and trophies when stars allow', () => {
  const initial = createInitialAppState('2026-12-12');

  const resColor = unlockOrEquipGarageItem(initial, 'color-crimson');
  assert.equal(resColor.status, 'unlocked');
  assert.equal(resColor.state.stars, 5);
  assert.equal(resColor.state.companion.color, 'crimson');

  // Cannot unlock 12-star racecar with 5 stars
  const resCarFail = unlockOrEquipGarageItem(resColor.state, 'vehicle-racecar');
  assert.equal(resCarFail.status, 'insufficient_stars');

  // Give enough stars and unlock racecar
  const richState = { ...resColor.state, stars: 25 };
  const resCarOk = unlockOrEquipGarageItem(richState, 'vehicle-racecar');
  assert.equal(resCarOk.status, 'unlocked');
  assert.equal(resCarOk.state.companion.vehicle, 'racecar');
});

test('memory deck and what-disappeared round scale with adaptive level', () => {
  const deckL1 = createMemoryDeck(1, () => 0.4);
  const deckL3 = createMemoryDeck(3, () => 0.4);
  assert.equal(deckL1.length, 6);
  assert.equal(deckL3.length, 12);

  const dRound1 = createDisappearedRound(1, () => 0.35);
  const dRound3 = createDisappearedRound(3, () => 0.35);
  assert.equal(dRound1.shownItems.length, 3);
  assert.equal(dRound3.shownItems.length, 5);
  assert.equal(dRound1.choices.filter((c) => c.isCorrect).length, 1);
});

test('little genius puzzles generate valid single-correct counting, compare, and logic challenges', () => {
  const modes = ['counting', 'compare', 'logic'] as const;
  for (const mode of modes) {
    for (let i = 0; i < 5; i++) {
      const puzzle = generateGeniusPuzzle(mode, 1 + (i % 3), i);
      const correctCount = puzzle.options.filter((o) => o.isCorrect).length;
      assert.equal(correctCount, 1, `Expected 1 correct option in ${mode} #${i}`);
      if (mode === 'counting') {
        assert.ok(puzzle.countItems && puzzle.countItems.count >= 1 && puzzle.countItems.count <= 10);
      }
    }
  }
});

test('explore encyclopedia has 12 cards covering all 6 early-childhood topics', () => {
  assert.equal(EXPLORE_CARDS.length, 12);
  const topics = new Set(EXPLORE_CARDS.map((c) => c.topic));
  assert.deepEqual(
    Array.from(topics).sort(),
    ['animals', 'body', 'fruits', 'jobs', 'space', 'weather']
  );
  for (const card of EXPLORE_CARDS) {
    assert.equal(card.quizOptions.filter((o) => o.isCorrect).length, 1);
  }
});

test('smart heart has 10 emotional and manners scenarios with single best choice', () => {
  assert.equal(SMART_HEART_SCENARIOS.length, 10);
  for (const sc of SMART_HEART_SCENARIOS) {
    assert.equal(sc.options.filter((o) => o.isCorrect).length, 1);
  }
});

test('parent gate challenge and sleep timer work properly', () => {
  const challenge = createParentGateChallenge(() => 0.6);
  assert.equal(verifyParentGateAnswer(challenge, String(challenge.answer)), true);
  assert.equal(verifyParentGateAnswer(challenge, '9999'), false);

  let state = createInitialAppState('2026-12-12');
  state.settings.dailyLimitMinutes = 5;
  state = tickDailyUsage(state, 300);
  assert.equal(state.sleepLocked, true);

  const nextDay = resetDailyRollover(state, '2026-12-13');
  assert.equal(nextDay.sleepLocked, false);
  assert.equal(nextDay.usedSecondsToday, 0);
});

test('achievement evaluator grants badges across explore, genius, heart, creative, and memory', () => {
  const state = createInitialAppState('2026-12-12');
  state.totalStarsEarned = 42;
  state.completedExploreIds = ['a', 'b', 'c', 'd', 'e'];
  state.completedHeartIds = ['h1', 'h2', 'h3', 'h4'];
  state.progress.genius.completedCount = 6;
  state.progress.memory.completedCount = 3;
  state.creativeDrawingsCount = 1;

  const badges = evaluateAchievements(state);
  assert.ok(badges.includes('first-star'));
  assert.ok(badges.includes('explore-scholar'));
  assert.ok(badges.includes('genius-mind'));
  assert.ok(badges.includes('memory-falcon'));
  assert.ok(badges.includes('smart-heart'));
  assert.ok(badges.includes('creative-artist'));
  assert.ok(badges.includes('champion-cup'));
});

test('avatar crop layout covers viewport and clamps excessive pan offsets', () => {
  const rect = computeCropLayout(800, 600, 256, 1.5, 9999, -9999);
  assert.ok(rect.drawW >= 256);
  assert.ok(rect.drawH >= 256);
  // Ensure image always covers [0..256] without leaving blank gaps
  assert.ok(rect.drawX <= 0.001);
  assert.ok(rect.drawY <= 0.001);
  assert.ok(rect.drawX + rect.drawW >= 255.999);
  assert.ok(rect.drawY + rect.drawH >= 255.999);
});

test('pickArabicVoice normalizes underscore locales and selects best Arabic voice', () => {
  const pickedUnderscore = pickArabicVoice([
    { lang: 'en-US', name: 'English' },
    { lang: 'ar_SA', name: 'Samsung Arabic' },
  ]);
  assert.equal(pickedUnderscore?.name, 'Samsung Arabic');

  const pickedEg = pickArabicVoice([
    { lang: 'en-GB', name: 'British' },
    { lang: 'ar-EG', name: 'Google Arabic' },
  ]);
  assert.equal(pickedEg?.lang, 'ar-EG');

  assert.equal(pickArabicVoice([{ lang: 'en-US', name: 'English' }]), undefined);
});

test('resolveAudioTier enforces Dad Voice -> Local MP3 -> Web Speech priority', () => {
  assert.equal(resolveAudioTier({ hasDadClip: true, hasMp3File: true }), 'dad_voice');
  assert.equal(resolveAudioTier({ hasDadClip: true, hasMp3File: false }), 'dad_voice');
  assert.equal(resolveAudioTier({ hasDadClip: false, hasMp3File: true }), 'local_mp3');
  assert.equal(resolveAudioTier({ hasDadClip: false, hasMp3File: false }), 'web_speech');
});

test('groupAudioManifest orders Welcome and Encouragement categories first', () => {
  const grouped = groupAudioManifest([
    { id: 'z1', category: 'مهام البطل', text: 'مهمة' },
    { id: 'e1', category: 'التشجيع والفوز', text: 'فوز' },
    { id: 'w1', category: 'الترحيب', text: 'مرحبا' },
    { id: 'x1', category: 'عالم الاستكشاف', text: 'اسد' },
  ]);
  assert.deepEqual(
    grouped.map((g) => g.category),
    ['الترحيب', 'التشجيع والفوز', 'مهام البطل', 'عالم الاستكشاف']
  );
});

test('audio manifest.json contains unique IDs and covers all games and missions', () => {
  const manifestPath = path.resolve(process.cwd(), 'public/audio/manifest.json');
  const raw = fs.readFileSync(manifestPath, 'utf-8');
  const manifest = JSON.parse(raw) as { id: string; category: string; text: string }[];

  assert.ok(Array.isArray(manifest) && manifest.length >= 80);
  const idMap = new Map<string, { id: string; category: string; text: string }>();
  for (const entry of manifest) {
    assert.ok(entry.id && /^[A-Za-z0-9_]+$/.test(entry.id), `Invalid audio ID: ${entry.id}`);
    assert.ok(entry.category && entry.text.trim().length > 0, `Empty text for ${entry.id}`);
    assert.equal(idMap.has(entry.id), false, `Duplicate audio ID: ${entry.id}`);
    idMap.set(entry.id, entry);
  }

  for (const card of EXPLORE_CARDS) {
    assert.ok(idMap.has(card.explanationAudioId), `Missing ${card.explanationAudioId}`);
    assert.ok(idMap.has(card.quizAudioId), `Missing ${card.quizAudioId}`);
  }
  for (const sc of SMART_HEART_SCENARIOS) {
    assert.ok(idMap.has(sc.promptAudioId), `Missing ${sc.promptAudioId}`);
    const correctOpt = sc.options.find((o) => o.isCorrect);
    assert.ok(correctOpt?.feedbackAudioId && idMap.has(correctOpt.feedbackAudioId));
  }
  for (const m of DEFAULT_MISSIONS) {
    assert.ok(m.voicePromptAudioId && idMap.has(m.voicePromptAudioId), `Missing mission audio ${m.voicePromptAudioId}`);
  }
  for (const mode of ['counting', 'compare', 'logic'] as const) {
    for (let i = 0; i < 6; i++) {
      const p = generateGeniusPuzzle(mode, 1, i);
      assert.ok(idMap.has(p.promptAudioId), `Missing puzzle audio ${p.promptAudioId}`);
    }
  }
});

test('normalizeSyncCode and isValidSyncCode handle Arabic-Indic digits and 4-6 digit bounds', () => {
  assert.equal(normalizeSyncCode('٢٠٢٦'), '2026');
  assert.equal(normalizeSyncCode('ab-12 345678'), '123456');
  assert.equal(isValidSyncCode('123'), false);
  assert.equal(isValidSyncCode('1234'), true);
  assert.equal(isValidSyncCode('202699'), true);
  assert.equal(isValidSyncCode('1234567'), false);
  assert.equal(isValidSyncCode('12ab'), false);
});

test('hasRequiredFirebaseConfig detects missing vs populated Vite env vars gracefully', () => {
  const emptyCfg = readFirebaseEnvConfig({});
  assert.equal(hasRequiredFirebaseConfig(emptyCfg), false);

  const validCfg = readFirebaseEnvConfig({
    VITE_FIREBASE_API_KEY: 'test-key',
    VITE_FIREBASE_PROJECT_ID: 'osama-app',
    VITE_FIREBASE_APP_ID: '1:123:web:abc',
  });
  assert.equal(hasRequiredFirebaseConfig(validCfg), true);
});

test('buildStateSyncSignature ignores 5-second ticks inside same minute and tracks meaningful changes', () => {
  const s1 = createInitialAppState('2026-12-12');
  const s2 = { ...s1, usedSecondsToday: 25 };
  const s3 = { ...s1, stars: s1.stars + 3 };

  assert.equal(buildStateSyncSignature(s1), buildStateSyncSignature(s2));
  assert.notEqual(buildStateSyncSignature(s1), buildStateSyncSignature(s3));
});

test('mergeAppState safely merges partial cloud state and blob/base64 roundtrip preserves audio bytes', async () => {
  const merged = mergeAppState({ stars: 42, creativeDrawingsCount: 3 }, '2026-12-12');
  assert.equal(merged.stars, 42);
  assert.equal(merged.creativeDrawingsCount, 3);
  assert.equal(merged.childName, 'أسامة');
  assert.ok(merged.missions.length >= 4);

  const sampleBytes = new Uint8Array([1, 2, 3, 4, 250, 251, 252]);
  const originalBlob = new Blob([sampleBytes], { type: 'audio/webm' });
  const encoded = await blobToBase64DataUrl(originalBlob);
  assert.ok(encoded.startsWith('data:audio/webm;base64,'));
  const decoded = base64DataUrlToBlob(encoded);
  assert.ok(decoded);
  const decodedBytes = new Uint8Array(await decoded!.arrayBuffer());
  assert.equal(decodedBytes.length, sampleBytes.length);
  assert.deepEqual(Array.from(decodedBytes), Array.from(sampleBytes));
});

test('Palestine road trip biomes, gates, collectibles, flag coloring, and achievement work properly', () => {
  assert.equal(getRoadBiome(0).id, 'desert');
  assert.equal(getRoadBiome(35).id, 'olive');
  assert.equal(getRoadBiome(65).id, 'orange');
  assert.equal(getRoadBiome(90).id, 'alquds');

  assert.equal(PALESTINE_GATES.length, 5);
  assert.equal(findNextPendingGate(5, []), null);
  assert.equal(findNextPendingGate(15, [])?.id, 'gate1_launch');
  assert.equal(findNextPendingGate(15, [0]), null);
  assert.equal(findNextPendingGate(99, [0, 1, 2, 3])?.id, 'gate5_alquds');

  assert.equal(
    isFlagCompletelyColored({ black: true, white: true, green: true, red: false }),
    false
  );
  assert.equal(
    isFlagCompletelyColored({ black: true, white: true, green: true, red: true }),
    true
  );

  const collectibles = createInitialCollectibles();
  assert.ok(collectibles.length >= 10);
  assert.ok(collectibles.every((c) => !c.collected));

  // Verify manifest contains all Palestine gate & intro phrases
  const manifestPath = path.resolve(process.cwd(), 'public/audio/manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as { id: string }[];
  const manifestIds = new Set(manifest.map((m) => m.id));
  assert.ok(manifestIds.has('palestine_pillar'));
  assert.ok(manifestIds.has('palestine_intro'));
  assert.ok(manifestIds.has('palestine_gate4_kaaba_q'));
  assert.ok(manifestIds.has('palestine_gate4_ramadan_q'));
  for (const gate of PALESTINE_GATES) {
    assert.ok(manifestIds.has(gate.audioId), `Missing gate audio ${gate.audioId}`);
    assert.ok(manifestIds.has(gate.winAudioId), `Missing gate win audio ${gate.winAudioId}`);
  }

  // Verify palestine-hero achievement unlocks upon completing 1 trip
  const state = createInitialAppState('2026-12-12');
  assert.equal(evaluateAchievements(state).includes('palestine-hero'), false);
  const completedState = mergeAppState({ palestineTripsCompleted: 1 }, '2026-12-12');
  assert.equal(evaluateAchievements(completedState).includes('palestine-hero'), true);

  // Verify rectangular car crop layout covers 400x240 frame cleanly
  const carRect = computeRectCropLayout(1200, 900, 400, 240, 1.4, 9999, -9999);
  assert.ok(carRect.drawW >= 400);
  assert.ok(carRect.drawH >= 240);
  assert.ok(carRect.drawX <= 0.001);
  assert.ok(carRect.drawY <= 0.001);
  assert.ok(carRect.drawX + carRect.drawW >= 399.999);
  assert.ok(carRect.drawY + carRect.drawH >= 239.999);
});

test('1:1 star-to-coin migration, smart savings goal, coupons, and parent custom rewards work cleanly', () => {
  // 1:1 migration preserves legacy saved star balance as coins seamlessly
  const migrated = mergeAppState({ stars: 27, totalStarsEarned: 35 }, '2026-12-18');
  assert.equal(migrated.stars, 27);
  assert.equal(migrated.totalStarsEarned, 35);
  assert.equal(migrated.savingsGoalId, 'coupon-football');

  // Smart savings goal calculation & switching
  const goal1 = getSavingsGoalSummary(migrated);
  assert.ok(goal1);
  assert.equal(goal1!.id, 'coupon-football');
  assert.equal(goal1!.readyToBuy, true);

  const garageGoalState = setSavingsGoal(migrated, 'vehicle-racecar');
  const garageGoal = getSavingsGoalSummary(garageGoalState);
  assert.equal(garageGoal?.id, 'vehicle-racecar');
  assert.equal(garageGoal?.kind, 'garage');

  // Add & delete custom parent motivational reward
  const withCustom = addCustomMotivationalReward(migrated, 'رحلة للدراجة', 15, '🚲');
  assert.equal(withCustom.customRewards.length, 1);
  const customId = withCustom.customRewards[0].id;

  // Buy custom coupon -> deducts coins & unlocks smart-saver achievement
  const buyRes = buyMotivationalCoupon(withCustom, customId, '2026-12-18T10:00:00Z');
  assert.equal(buyRes.status, 'purchased');
  assert.equal(buyRes.state.stars, 12);
  assert.equal(buyRes.state.purchasedCoupons.length, 1);
  assert.ok(evaluateAchievements(buyRes.state).includes('smart-saver'));

  // Redeem coupon via parent gate
  const couponUid = buyRes.coupon!.uid;
  const redeemRes = redeemPurchasedCoupon(buyRes.state, couponUid, '2026-12-18T11:00:00Z');
  assert.equal(redeemRes.redeemed, true);
  assert.equal(redeemRes.state.redeemedCouponsCount, 1);
  assert.equal(redeemRes.state.purchasedCoupons[0].redeemed, true);

  // Insufficient coins check (12 coins remaining, coupon-drive costs 20)
  const failBuy = buyMotivationalCoupon(redeemRes.state, 'coupon-drive');
  assert.equal(failBuy.status, 'insufficient_coins');

  // Delete custom reward cleanly clears savingsGoalId if targeted
  const targeted = setSavingsGoal(withCustom, customId);
  const afterDelete = deleteCustomMotivationalReward(targeted, customId);
  assert.equal(afterDelete.customRewards.length, 0);
  assert.equal(afterDelete.savingsGoalId, null);

  // Verify manifest covers all coin & savings audio IDs
  const manifestPath = path.resolve(process.cwd(), 'public/audio/manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as { id: string }[];
  const ids = new Set(manifest.map((m) => m.id));
  for (const id of [
    'coin_drop_prompt',
    'coin_drop_saved',
    'savings_goal_ready',
    'coupon_bought',
    'coupon_redeemed',
  ]) {
    assert.ok(ids.has(id), `Missing coin/shop audio ID: ${id}`);
  }
});

test('Alphabet Train covers all 28 Arabic letters across 7 wagons with valid stages, achievements, and audio manifest', () => {
  assert.equal(ALPHABET_WAGONS.length, 7);
  assert.equal(ALPHABET_LETTERS.length, 28);

  const uniqueIds = new Set(ALPHABET_LETTERS.map((l) => l.id));
  const uniqueChars = new Set(ALPHABET_LETTERS.map((l) => l.char));
  assert.equal(uniqueIds.size, 28);
  assert.equal(uniqueChars.size, 28);

  // Every wagon has 4 valid letters covering all 28 uniquely
  const wagonCoveredIds = new Set<string>();
  for (const wagon of ALPHABET_WAGONS) {
    const letters = getWagonLetters(wagon.id);
    assert.equal(letters.length, 4);
    for (const l of letters) {
      wagonCoveredIds.add(l.id);
    }
  }
  assert.equal(wagonCoveredIds.size, 28);

  for (const letter of ALPHABET_LETTERS) {
    assert.ok(letter.storyMnemonic.trim().length > 10);
    assert.ok(letter.traceHint.trim().length > 10);
    assert.equal(letter.similarChars.length, 2);
    assert.equal(letter.quizOptions.length, 3);
    assert.equal(letter.quizOptions.filter((o) => o.isCorrect).length, 1);

    const hunt = buildLetterHuntRound(letter, () => 0.35);
    assert.equal(hunt.length, 9);
    assert.equal(hunt.filter((t) => t.isTarget).length, 3);
    assert.equal(hunt.filter((t) => !t.isTarget).length, 6);
  }

  // Merge state preserves masteredLetterIds and progress.letters
  const initial = createInitialAppState('2026-12-18');
  assert.deepEqual(initial.masteredLetterIds, []);
  assert.ok(initial.progress.letters);

  const fiveLetters = ALPHABET_LETTERS.slice(0, 5).map((l) => l.id);
  const state5 = mergeAppState({ masteredLetterIds: fiveLetters }, '2026-12-18');
  assert.ok(evaluateAchievements(state5).includes('letter-hunter'));
  assert.equal(evaluateAchievements(state5).includes('alphabet-champion'), false);

  const all28 = ALPHABET_LETTERS.map((l) => l.id);
  const state28 = mergeAppState({ masteredLetterIds: all28 }, '2026-12-18');
  assert.ok(evaluateAchievements(state28).includes('alphabet-champion'));

  // Manifest covers all 28 letters and stage prompts
  const manifestPath = path.resolve(process.cwd(), 'public/audio/manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as { id: string }[];
  const ids = new Set(manifest.map((m) => m.id));
  for (const id of [
    'pillar_letters',
    'letters_intro',
    'letters_stage_trace',
    'letters_stage_quiz',
    'letters_stage_hunt',
    'letters_win',
  ]) {
    assert.ok(ids.has(id), `Missing alphabet audio ID: ${id}`);
  }
  for (const letter of ALPHABET_LETTERS) {
    assert.ok(ids.has(letter.id), `Missing audio clip for letter ${letter.id}`);
  }
});



