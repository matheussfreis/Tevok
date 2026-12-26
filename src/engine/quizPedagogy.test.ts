import test from 'node:test';
import assert from 'node:assert/strict';
import { getMegaQuizBank } from './megaQuizBank';

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function optionAppearsInPrompt(option: string, prompt: string): boolean {
  const promptNorm = normalize(prompt);
  const base = option.split('(')[0]?.trim() || option;
  const norm = normalize(base);
  // Only flag named locations/terms with meaningful length so generic words don't trigger false alarms
  if (norm.length < 4) return false;
  const rx = new RegExp(`(?<![\\p{L}\\d])${escapeRegExp(norm)}(?![\\p{L}\\d])`, 'iu');
  return rx.test(promptNorm);
}

test('mega quiz bank questions have valid structure, unique options, explanation, and biblical reference', () => {
  const bank = getMegaQuizBank();
  assert.ok(bank.length > 100, `Expected substantial quiz bank, got ${bank.length}`);

  const ids = new Set<string>();
  const issues: string[] = [];

  for (const q of bank) {
    if (ids.has(q.id)) {
      issues.push(`Duplicate ID: ${q.id}`);
    }
    ids.add(q.id);

    if (!q.prompt || q.prompt.trim().length < 12) {
      issues.push(`${q.id}: prompt too short`);
    }
    const expectedMinOpts = q.format === 'true_false' || q.format === 'order' ? 2 : 4;
    if (!Array.isArray(q.options) || q.options.length < expectedMinOpts) {
      issues.push(`${q.id} (${q.format}): expected >= ${expectedMinOpts} options, got ${q.options?.length}`);
      continue;
    }
    const normalizedOpts = q.options.map((o) => normalize(o));
    if (normalizedOpts.some((o) => !o)) {
      issues.push(`${q.id}: empty option`);
    }
    if (new Set(normalizedOpts).size !== q.options.length) {
      issues.push(`${q.id}: duplicate options -> ${JSON.stringify(q.options)}`);
    }
    if (q.correctIndex < 0 || q.correctIndex >= q.options.length) {
      issues.push(`${q.id}: invalid correctIndex ${q.correctIndex}`);
    }
    if (!q.explanation || q.explanation.trim().length < 8) {
      issues.push(`${q.id}: missing/short explanation`);
    }
    if (!q.reference || q.reference.trim().length < 2) {
      issues.push(`${q.id}: missing reference`);
    }
  }

  assert.equal(issues.length, 0, `Pedagogical structure issues:\n${issues.slice(0, 25).join('\n')}`);
});

test('Selêucia quiz question never includes "Antioquia da Síria" as a distractor', () => {
  const bank = getMegaQuizBank();
  const seleuciaQ = bank.find((q) => q.id === 'atlas-loc-name-seleucia');
  assert.ok(seleuciaQ, 'Expected atlas-loc-name-seleucia question to exist');
  assert.equal(seleuciaQ.options[seleuciaQ.correctIndex], 'Selêucia');
  assert.ok(
    !seleuciaQ.options.some((opt) => normalize(opt).includes('antioquia da siria')),
    `Selêucia should not offer "Antioquia da Síria" as an option: ${JSON.stringify(seleuciaQ.options)}`
  );
});

test('Atlas location-name and location-region questions do not leak distractor names verbatim inside their prompt', () => {
  const bank = getMegaQuizBank();
  const atlasQs = bank.filter(
    (q) => q.id.startsWith('atlas-loc-name-') || q.id.startsWith('atlas-loc-reg-')
  );
  assert.ok(atlasQs.length > 0);

  const leaks: string[] = [];
  for (const q of atlasQs) {
    for (let i = 0; i < q.options.length; i++) {
      if (i === q.correctIndex) continue;
      const opt = q.options[i];
      if (optionAppearsInPrompt(opt, q.prompt)) {
        leaks.push(`${q.id}: distractor "${opt}" appears in prompt "${q.prompt}"`);
      }
    }
  }

  assert.equal(leaks.length, 0, `Atlas distractor leaks detected:\n${leaks.slice(0, 25).join('\n')}`);
});

test('generated book and character identification questions do not spoil the correct answer in their prompt', () => {
  const bank = getMegaQuizBank();
  const checked = bank.filter(
    (q) =>
      q.id.endsWith('-theme-id') ||
      q.id.endsWith('-event-id') ||
      q.id.endsWith('-verse-id') ||
      q.id.endsWith('-char-who') ||
      q.id.endsWith('-char-book')
  );
  const spoiled = checked.filter((q) =>
    optionAppearsInPrompt(q.options[q.correctIndex] ?? '', q.prompt)
  );
  assert.equal(
    spoiled.length,
    0,
    `Spoiled generated questions:\n${spoiled.map((q) => `${q.id}: "${q.options[q.correctIndex]}" in "${q.prompt}"`).join('\n')}`
  );
});
