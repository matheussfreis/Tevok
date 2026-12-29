import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_PROVERBS_PERSPECTIVES,
  PROVERB_LENS_META,
  getProverbPerspectivesForDay,
  pickInitialPerspectiveIndex,
} from './proverbsPerspectives';
import {
  BIBLIOMANCY_LIBRARY,
  BIBLIOMANCY_THEMES,
  drawNextBibliomancyEntry,
  getBibliomancyByTheme,
  resolveBibliomancyTranslationText,
} from './bibliomancyData';
import { parseBibleReference } from '../engine/scriptureParser';
import { FULL_BIBLE_BOOKS } from '../engine/bibleLibrary';
import { buildAdminIntegrityReport } from '../utils/adminIntegrity';
import { createInitialState } from '../engine/storage';

function extractVerseNumbers(reference: string): Set<number> {
  const afterColon = reference.split(':')[1] ?? '';
  const nums = new Set<number>();
  for (const part of afterColon.split(',')) {
    const match = part.trim().match(/^(\d+)(?:\s*[–—-]\s*(\d+))?/);
    if (match) {
      const start = Number(match[1]);
      const end = match[2] ? Number(match[2]) : start;
      for (let v = start; v <= end; v++) nums.add(v);
    }
  }
  return nums;
}

function lexicalJaccard(a: string, b: string): number {
  const toTokens = (s: string) =>
    new Set(
      s
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 3),
    );
  const ta = toTokens(a);
  const tb = toTokens(b);
  let inter = 0;
  for (const token of ta) {
    if (tb.has(token)) inter++;
  }
  return inter / Math.max(1, ta.size + tb.size - inter);
}

test('Proverbs has 31 chapters × 3 genuinely distinct perspectives (93 total, zero verse overlap within each chapter)', () => {
  assert.equal(ALL_PROVERBS_PERSPECTIVES.length, 93);
  assert.equal(PROVERB_LENS_META.cristo.label, 'Espiritual e Teológica');
  assert.equal(PROVERB_LENS_META.coracao.label, 'Humana e Comportamental');
  assert.equal(PROVERB_LENS_META.pratica.label, 'Prática e Aplicação Pessoal');

  const allIds = new Set<string>();
  const allTitles = new Set<string>();

  for (let day = 1; day <= 31; day++) {
    const list = getProverbPerspectivesForDay(day);
    assert.equal(list.length, 3, `Chapter ${day} must have 3 perspectives`);
    assert.deepEqual(
      list.map((p) => p.lens),
      ['pratica', 'coracao', 'cristo'],
    );

    const verseSets = list.map((p) => extractVerseNumbers(p.focusVerseRef));
    for (let i = 0; i < 3; i++) {
      const p = list[i];
      allIds.add(p.id);
      allTitles.add(p.title.trim().toLowerCase());

      assert.ok(parseBibleReference(p.focusVerseRef), `Invalid Proverbs ref: ${p.focusVerseRef}`);
      assert.ok(verseSets[i].size > 0, `Chapter ${day} ${p.lens} must cite explicit verse(s)`);
      assert.ok(p.contextNote && p.contextNote.trim().length >= 30, `Missing contextNote on ${p.id}`);
      assert.ok(p.reflection.trim().length >= 120, `Reflection too short on ${p.id}`);
      assert.ok(p.practicalStep.trim().length >= 40, `practicalStep too short on ${p.id}`);
      assert.ok(p.prayer.trim().endsWith('Em nome de Jesus, amém.'), `Prayer closing missing on ${p.id}`);
      assert.equal(p.takeaways.length, 3, `${p.id} must have 3 takeaways`);

      for (let j = i + 1; j < 3; j++) {
        // Zero shared verse numbers between any two perspectives of the same chapter
        for (const v of verseSets[i]) {
          assert.ok(
            !verseSets[j].has(v),
            `Proverbs Ch ${day} shares verse ${v} between ${p.lens} (${p.focusVerseRef}) and ${list[j].lens} (${list[j].focusVerseRef})`,
          );
        }
        // Reflections must be lexically distinct (anti-duplication guard)
        const sim = lexicalJaccard(p.reflection, list[j].reflection);
        assert.ok(
          sim < 0.25,
          `Proverbs Ch ${day} ${p.lens} vs ${list[j].lens} reflection similarity too high (${sim.toFixed(2)})`,
        );
      }
    }
  }

  assert.equal(allIds.size, 93);
  assert.equal(allTitles.size, 93);
  assert.equal(pickInitialPerspectiveIndex(() => 0.1), 0);
  assert.equal(pickInitialPerspectiveIndex(() => 0.5), 1);
  assert.equal(pickInitialPerspectiveIndex(() => 0.9), 2);
});

test('Bibliomancy catalog has exactly 400 distinct, valid, contextualized verses across all 66 books and 20 themes', () => {
  assert.equal(BIBLIOMANCY_LIBRARY.length, 400, `Expected exact 400 verses, got ${BIBLIOMANCY_LIBRARY.length}`);
  assert.equal(BIBLIOMANCY_THEMES.length, 21, 'Expected Todos + 20 themes');

  const ids = new Set<string>();
  const normalizedRefs = new Set<string>();
  const verseTexts = new Set<string>();
  const books = new Set<string>();
  const themeCounts = new Map<string, number>();
  let atCount = 0;
  let ntCount = 0;

  for (let i = 0; i < BIBLIOMANCY_LIBRARY.length; i++) {
    const entry = BIBLIOMANCY_LIBRARY[i];
    assert.equal(entry.id, `bib-${i + 1}`, `Stable sequential ID expected at index ${i}`);
    assert.ok(!ids.has(entry.id), `Duplicate ID: ${entry.id}`);
    ids.add(entry.id);

    const normRef = entry.reference.trim().toLowerCase().replace(/[–—]/g, '-').replace(/\s+/g, ' ');
    assert.ok(!normalizedRefs.has(normRef), `Duplicate biblical reference: ${entry.reference} (${entry.id})`);
    normalizedRefs.add(normRef);

    assert.ok(!verseTexts.has(entry.verseText), `Duplicate verse text at ${entry.id}`);
    verseTexts.add(entry.verseText);

    const parsed = parseBibleReference(entry.reference);
    assert.ok(parsed, `Invalid biblical reference: ${entry.reference} (${entry.id})`);
    books.add(parsed.bookId);

    assert.ok(entry.context && entry.context.trim().length >= 30, `Missing passage context at ${entry.id}`);
    assert.ok(entry.reflection && entry.reflection.trim().length >= 30, `Missing reflection at ${entry.id}`);
    assert.ok(entry.practicalGuidance && entry.practicalGuidance.trim().length >= 15, `Missing guidance at ${entry.id}`);
    assert.ok(entry.christLens && entry.christLens.trim().length >= 15, `Missing christLens at ${entry.id}`);

    themeCounts.set(entry.theme, (themeCounts.get(entry.theme) ?? 0) + 1);
    if (entry.testament === 'AT') atCount++;
    else ntCount++;
  }

  assert.equal(ids.size, 400);
  assert.equal(normalizedRefs.size, 400);
  assert.equal(books.size, 66, `Expected all 66 biblical books represented, got ${books.size}`);
  assert.ok(atCount >= 180 && ntCount >= 180, `Expected balanced AT/NT split, got AT=${atCount}, NT=${ntCount}`);

  // All 20 themes must be populated
  for (const theme of BIBLIOMANCY_THEMES.slice(1)) {
    const count = themeCounts.get(theme) ?? 0;
    assert.ok(count >= 5, `Theme "${theme}" should have >= 5 entries, got ${count}`);
  }
});

test('Bibliomancy non-repeating draw deck exhausts theme pool without immediate repeats and resets cleanly', () => {
  const theme = 'Justiça';
  const pool = getBibliomancyByTheme(theme);
  assert.ok(pool.length >= 5);

  const seen: string[] = [];
  for (let i = 0; i < pool.length; i++) {
    const { entry, cycleReset } = drawNextBibliomancyEntry({
      recentIds: seen,
      theme,
      randomFn: () => 0,
    });
    assert.equal(cycleReset, false, `Should not reset before exhausting pool (step ${i})`);
    assert.ok(!seen.includes(entry.id), `Should not repeat ${entry.id} within active cycle`);
    seen.unshift(entry.id);
  }

  // Next draw resets cycle while still avoiding the immediately preceding entry
  const lastShown = seen[0];
  const { entry: afterReset, cycleReset } = drawNextBibliomancyEntry({
    recentIds: seen,
    theme,
    randomFn: () => 0,
  });
  assert.equal(cycleReset, true);
  assert.notEqual(afterReset.id, lastShown);
});

test('resolveBibliomancyTranslationText extracts single verses and ranges from active Bible translation', () => {
  const proverbsMeta = FULL_BIBLE_BOOKS.find((b) => b.id === 'pro');
  assert.ok(proverbsMeta);
  const mockBible: Array<{ abbrev: string; name: string; chapters: string[][] }> = [];
  mockBible[proverbsMeta.index] = {
    abbrev: 'pv',
    name: 'Provérbios',
    chapters: [
      [],
      [],
      [
        'v1',
        'v2',
        'v3',
        'v4',
        'Confia no SENHOR de todo o teu coração.',
        'Reconhece-o em todos os teus caminhos.',
      ],
    ],
  };

  const single = resolveBibliomancyTranslationText('Provérbios 3:5', mockBible, 'fallback');
  assert.equal(single, 'Confia no SENHOR de todo o teu coração.');

  const range = resolveBibliomancyTranslationText('Provérbios 3:5–6', mockBible, 'fallback');
  assert.equal(range, 'Confia no SENHOR de todo o teu coração. Reconhece-o em todos os teus caminhos.');

  const fallback = resolveBibliomancyTranslationText('Provérbios 3:5–6', null, 'fallback text');
  assert.equal(fallback, 'fallback text');
});

test('Admin integrity report validates 93 Proverbs perspectives and 400 Bibliomancy verses cleanly', () => {
  const report = buildAdminIntegrityReport(createInitialState());
  assert.equal(report.healthy, true, `Unexpected integrity issues: ${JSON.stringify(report.issues)}`);
  assert.equal(report.counts.proverbsPerspectives, 93);
  assert.equal(report.counts.bibliomancyVerses, 400);
});
