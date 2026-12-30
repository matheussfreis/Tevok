import assert from 'node:assert/strict';
import test from 'node:test';
import { XP_RULE_VERSION } from '../config/xpRewardMatrix';
import { ALL_ACHIEVEMENTS } from './achievementsData';
import { LAB_STUDIES } from './bibleLabData';
import { LEARNING_TRAILS_V040, evaluateAllLearningTrails } from './learningTrailsV040';
import {
  LANGUAGE_DRILLS_V040,
  ORATORY_EXERCISES_V040,
  RESPONSIBLE_GIFT_REFLECTIONS_V040,
  SERMON_EXERCISES_V040,
} from './ministryV040';
import { FLASHCARDS, TRUTH_OR_MYTH } from './quizData';
import { ALL_COMPARATIVE_PERSPECTIVES } from './theologicalPerspectivesExtra';
import { CULTURAL_COMPARISONS_V040, WORLD_ENCYCLOPEDIA_V040 } from './worldEncyclopediaV040';
import { getMegaQuizBank } from '../engine/megaQuizBank';
import {
  auditQuizBankQuality,
  QUIZ_MODALITIES,
  V040_QUIZ_CATEGORIES,
} from '../engine/quizModalities';
import { buildContextualKnowledgeLinks, getKnowledgeNetworkStats } from '../utils/knowledgeNetwork';
import { createInitialState } from '../engine/storage';

test('v0.4.0 quiz bank passes quality audit with 20 modalities and 22 categories', () => {
  const bank = getMegaQuizBank();
  const audit = auditQuizBankQuality(bank);
  assert.equal(audit.healthy, true, JSON.stringify(audit));
  assert.ok(audit.totalQuestions >= 3155, `Expected >= 3155 questions, got ${audit.totalQuestions}`);
  assert.equal(QUIZ_MODALITIES.length, 20);
  assert.equal(V040_QUIZ_CATEGORIES.length, 22);
  assert.ok(TRUTH_OR_MYTH.length >= 32);
  assert.ok(FLASHCARDS.length >= 42);
});

test('v0.4.0 Bible Lab has 42 strictly unique study IDs and zero new v0.4.0 chapterId overlaps', () => {
  assert.equal(LAB_STUDIES.length, 42);
  const ids = new Set(LAB_STUDIES.map((s) => s.id));
  assert.equal(ids.size, LAB_STUDIES.length, 'Duplicate Lab study ID detected');
  const legacyChapters = new Set(LAB_STUDIES.filter((s) => !s.id.startsWith('lab-v040-')).map((s) => s.chapterId));
  const v040Studies = LAB_STUDIES.filter((s) => s.id.startsWith('lab-v040-'));
  assert.equal(v040Studies.length, 12);
  for (const s of v040Studies) {
    assert.equal(legacyChapters.has(s.chapterId), false, `v0.4.0 study ${s.id} overlaps legacy chapterId ${s.chapterId}`);
  }
  assert.equal(new Set(v040Studies.map((s) => s.chapterId)).size, 12, 'Duplicate chapterId inside v0.4.0 Lab studies');
});

test('v0.4.0 Theological Perspectives expanded to 42 unique entries', () => {
  assert.equal(ALL_COMPARATIVE_PERSPECTIVES.length, 42);
  const ids = new Set(ALL_COMPARATIVE_PERSPECTIVES.map((p) => p.id));
  assert.equal(ids.size, 42);
});

test('v0.4.0 World Encyclopedia separates evidence, interpretation and hypothesis', () => {
  assert.ok(WORLD_ENCYCLOPEDIA_V040.length >= 6);
  for (const item of WORLD_ENCYCLOPEDIA_V040) {
    assert.ok(item.evidence.length > 10);
    assert.ok(item.interpretation.length > 10);
    assert.ok(item.hypothesis.length > 10);
    assert.ok(['evidencia', 'interpretacao', 'hipotese'].includes(item.epistemicLevel));
  }
  assert.ok(CULTURAL_COMPARISONS_V040.length >= 3);
});

test('v0.4.0 Ministry exercises are populated and Gifts remain non-diagnostic', () => {
  assert.ok(SERMON_EXERCISES_V040.length >= 3);
  assert.ok(ORATORY_EXERCISES_V040.length >= 4);
  assert.ok(LANGUAGE_DRILLS_V040.length >= 6);
  assert.ok(RESPONSIBLE_GIFT_REFLECTIONS_V040.length >= 2);
  for (const g of RESPONSIBLE_GIFT_REFLECTIONS_V040) {
    assert.ok(g.safeguardNote.length > 30);
    assert.match(g.safeguardNote.toLowerCase(), /nenhum teste automático|fruto do espírito|discernimento/);
  }
});

test('achievements catalog reaches 310+ (including 10 Quick Studies) within Firestore 400 cap with zero duplicates', () => {
  assert.ok(ALL_ACHIEVEMENTS.length >= 310);
  assert.ok(ALL_ACHIEVEMENTS.length <= 400);
  const ids = new Set(ALL_ACHIEVEMENTS.map((a) => a.id));
  assert.equal(ids.size, ALL_ACHIEVEMENTS.length);
});

test('v0.4.0 Learning Trails evaluate cleanly against default profile state', () => {
  assert.equal(LEARNING_TRAILS_V040.length, 10);
  const state = createInitialState();
  const evals = evaluateAllLearningTrails(state);
  assert.equal(evals.length, 10);
  for (const e of evals) {
    assert.ok(e.progress.percent >= 0 && e.progress.percent <= 100);
  }
});

test('v0.4.0 Contextual Knowledge Network resolves real cross-module links for Abraão', () => {
  const links = buildContextualKnowledgeLinks({ entityName: 'Abraão', refsText: 'Gênesis 12:1–3' });
  const modules = new Set(links.map((l) => l.targetModule));
  assert.ok(links.length >= 3, `Expected >= 3 cross-module links, got ${links.length}`);
  assert.ok(modules.size >= 2, `Expected >= 2 target modules, got ${modules.size}`);
  const stats = getKnowledgeNetworkStats();
  assert.equal(stats.labStudies, 42);
  assert.equal(stats.perspectives, 42);
});

test('v0.4.0 XP rule matrix version is bumped to 0.4.0', () => {
  assert.equal(XP_RULE_VERSION, '0.4.0');
});
