import assert from 'node:assert/strict';
import test from 'node:test';
import { getMegaQuizBank, getMegaQuizStats, pickMegaAdaptiveQuestions } from './megaQuizBank';

test('megaQuizBank has more than 1000 AT and more than 1000 NT questions with unique IDs', () => {
  const bank = getMegaQuizBank();
  const stats = getMegaQuizStats();

  assert.ok(stats.atCount >= 1000, `Expected AT >= 1000, got ${stats.atCount}`);
  assert.ok(stats.ntCount >= 1000, `Expected NT >= 1000, got ${stats.ntCount}`);
  assert.ok(stats.total >= 2000, `Expected total >= 2000, got ${stats.total}`);

  const ids = new Set(bank.map((q) => q.id));
  assert.equal(ids.size, bank.length, 'All question IDs must be unique');
});

test('every question has valid options, valid correctIndex, reference, and explanation', () => {
  const bank = getMegaQuizBank();
  for (const q of bank) {
    assert.ok(q.prompt.trim().length > 8, `Short prompt in ${q.id}`);
    assert.ok(q.options.length >= 2, `Too few options in ${q.id}`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `Invalid correctIndex in ${q.id}`);
    const normOpts = new Set(q.options.map((o) => o.trim().toLowerCase()));
    assert.equal(normOpts.size, q.options.length, `Duplicate options in ${q.id}`);
    assert.ok(q.reference.trim().length > 0, `Missing reference in ${q.id}`);
    assert.ok(q.explanation.trim().length > 0, `Missing explanation in ${q.id}`);
  }
});

test('all 4 difficulty levels are well populated', () => {
  const stats = getMegaQuizStats();
  assert.ok(stats.byDifficulty['Fácil'] >= 200, `Expected >=200 Fácil, got ${stats.byDifficulty['Fácil']}`);
  assert.ok(stats.byDifficulty['Intermediário'] >= 200, `Expected >=200 Intermediário, got ${stats.byDifficulty['Intermediário']}`);
  assert.ok(stats.byDifficulty['Avançado'] >= 200, `Expected >=200 Avançado, got ${stats.byDifficulty['Avançado']}`);
  assert.ok(stats.byDifficulty['Especialista'] >= 200, `Expected >=200 Especialista, got ${stats.byDifficulty['Especialista']}`);
});

test('pickMegaAdaptiveQuestions respects testament filter and avoids recent IDs', () => {
  const ntSample = pickMegaAdaptiveQuestions({
    testament: 'NT',
    limit: 12,
    recentQuestionIds: ['q-diag-4', 'q-diag-5'],
    targetDifficulty: 'Intermediário',
  });
  assert.equal(ntSample.length, 12);
  assert.ok(!ntSample.some((q) => q.id === 'q-diag-4' || q.id === 'q-diag-5'));

  const atSample = pickMegaAdaptiveQuestions({
    testament: 'AT',
    limit: 10,
    targetDifficulty: 'Fácil',
  });
  assert.equal(atSample.length, 10);
});
