import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeNextAdaptiveProgress,
  createInitialAppState,
  createParentGateChallenge,
  evaluateAchievements,
  resetDailyRollover,
  tickDailyUsage,
  unlockOrEquipGarageItem,
  verifyParentGateAnswer,
} from './progression';
import {
  createMemoryDeck,
  generateLightSequence,
  generateLogicPuzzle,
  WHY_CARDS,
} from './games';

test('adaptive difficulty advances on consecutive streak and steps down gently on misses', () => {
  let progress = { level: 1, streak: 0, misses: 0, completedCount: 0 };

  // First win increments streak
  progress = computeNextAdaptiveProgress(progress, true);
  assert.equal(progress.level, 1);
  assert.equal(progress.streak, 1);
  assert.equal(progress.completedCount, 1);

  // Second consecutive win advances to level 2 and resets streak
  progress = computeNextAdaptiveProgress(progress, true);
  assert.equal(progress.level, 2);
  assert.equal(progress.streak, 0);
  assert.equal(progress.completedCount, 2);

  // Two consecutive misses drop back down to level 1
  progress = computeNextAdaptiveProgress(progress, false);
  assert.equal(progress.level, 2);
  assert.equal(progress.misses, 1);

  progress = computeNextAdaptiveProgress(progress, false);
  assert.equal(progress.level, 1);
  assert.equal(progress.misses, 0);
});

test('garage unlocks item when enough stars and rejects when stars insufficient', () => {
  const initial = createInitialAppState('2026-12-12');
  assert.equal(initial.stars, 10);

  // Unlock 5-star crimson color
  const res1 = unlockOrEquipGarageItem(initial, 'color-crimson');
  assert.equal(res1.status, 'unlocked');
  assert.equal(res1.state.stars, 5);
  assert.equal(res1.state.companion.color, 'crimson');

  // Re-equipping is free
  const res2 = unlockOrEquipGarageItem(res1.state, 'color-sand');
  assert.equal(res2.status, 'equipped');
  assert.equal(res2.state.stars, 5);
  assert.equal(res2.state.companion.color, 'sand');

  // Cannot unlock 20-star trophy with 5 stars
  const res3 = unlockOrEquipGarageItem(res2.state, 'roof-trophy');
  assert.equal(res3.status, 'insufficient_stars');
  assert.equal(res3.state.stars, 5);
});

test('memory deck builds balanced pairs scaling with adaptive level', () => {
  const l1Deck = createMemoryDeck(1, () => 0.4);
  assert.equal(l1Deck.length, 6); // 3 pairs

  const l3Deck = createMemoryDeck(3, () => 0.4);
  assert.equal(l3Deck.length, 12); // 6 pairs

  // Every pairId appears exactly twice
  const counts = new Map<string, number>();
  for (const card of l3Deck) {
    counts.set(card.pairId, (counts.get(card.pairId) ?? 0) + 1);
  }
  for (const count of counts.values()) {
    assert.equal(count, 2);
  }
});

test('light sequence scales length with level', () => {
  const seq1 = generateLightSequence(1, () => 0.5);
  const seq5 = generateLightSequence(5, () => 0.5);
  assert.equal(seq1.length, 3);
  assert.equal(seq5.length, 7);
});

test('logic puzzles have valid single correct option across all modes', () => {
  const modes = ['pattern', 'odd_one', 'cause_effect'] as const;
  for (const mode of modes) {
    for (let i = 0; i < 4; i++) {
      const puzzle = generateLogicPuzzle(mode, 1, i);
      const correctCount = puzzle.options.filter((o) => o.isCorrect).length;
      assert.equal(correctCount, 1, `Expected 1 correct option for ${mode} #${i}`);
    }
  }
});

test('why road cards each have valid quiz question and single correct answer', () => {
  assert.ok(WHY_CARDS.length >= 5);
  for (const card of WHY_CARDS) {
    const correctCount = card.quizOptions.filter((o) => o.isCorrect).length;
    assert.equal(correctCount, 1);
  }
});

test('parent gate challenge verifies both Western and Arabic-Indic digits', () => {
  const challenge = createParentGateChallenge(() => 0.6); // multiplication
  assert.equal(challenge.answer, challenge.a * challenge.b);
  assert.equal(verifyParentGateAnswer(challenge, String(challenge.answer)), true);
  assert.equal(verifyParentGateAnswer(challenge, String(challenge.answer + 1)), false);

  const arabicDigits = String(challenge.answer).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  assert.equal(verifyParentGateAnswer(challenge, arabicDigits), true);
});

test('sleep timer triggers sleepLocked at limit and resets on new date rollover', () => {
  let state = createInitialAppState('2026-12-12');
  state.settings.dailyLimitMinutes = 5; // 300s
  state = tickDailyUsage(state, 299);
  assert.equal(state.sleepLocked, false);

  state = tickDailyUsage(state, 5);
  assert.equal(state.sleepLocked, true);
  assert.equal(state.usedSecondsToday, 300);

  // Next day resets timer & lock
  const nextDay = resetDailyRollover(state, '2026-12-13');
  assert.equal(nextDay.sleepLocked, false);
  assert.equal(nextDay.usedSecondsToday, 0);
});

test('achievement evaluator grants badges when milestones are crossed', () => {
  const state = createInitialAppState('2026-12-12');
  state.totalStarsEarned = 32;
  state.progress.memory.completedCount = 3;
  state.missions[0].completedToday = true;
  const badges = evaluateAchievements(state);
  assert.ok(badges.includes('first-star'));
  assert.ok(badges.includes('memory-falcon'));
  assert.ok(badges.includes('real-hero'));
  assert.ok(badges.includes('champion-cup'));
});
