import test from 'node:test';
import assert from 'node:assert/strict';
import { isTrueFalsePair, shuffleQuestionOptions } from './quizShuffle';

test('shuffleQuestionOptions preserves all options with zero duplication and exact correctness mapping', () => {
  const options = ['Mateus', 'Marcos', 'Lucas', 'João'];
  const correctIndex = 1; // Marcos

  const result = shuffleQuestionOptions(options, correctIndex, () => 0.15);

  assert.equal(result.wasShuffled, true);
  assert.equal(result.options.length, options.length);

  // Every original index appears exactly once
  const originalIndices = result.options.map((o) => o.originalIndex).sort((a, b) => a - b);
  assert.deepEqual(originalIndices, [0, 1, 2, 3]);

  // Exactly one option is marked correct and points to "Marcos"
  const correctOptions = result.options.filter((o) => o.isCorrect);
  assert.equal(correctOptions.length, 1);
  assert.equal(correctOptions[0].text, 'Marcos');
  assert.equal(correctOptions[0].originalIndex, 1);
  assert.equal(result.options[result.correctIndex].text, 'Marcos');

  // Source array was not mutated
  assert.deepEqual(options, ['Mateus', 'Marcos', 'Lucas', 'João']);
});

test('shuffleQuestionOptions avoids locking the correct answer to index 1 across varied RNG runs', () => {
  const options = ['Opção A', 'Opção Correta', 'Opção C', 'Opção D'];
  const positions = new Set<number>();

  for (let seed = 0; seed < 40; seed++) {
    let x = seed + 1;
    const pseudoRng = () => {
      x = (x * 16807) % 2147483647;
      return (x - 1) / 2147483646;
    };
    const res = shuffleQuestionOptions(options, 1, pseudoRng);
    positions.add(res.correctIndex);
    assert.equal(res.options[res.correctIndex].text, 'Opção Correta');
  }

  // Correct answer must appear in multiple distinct slots (not always index 1)
  assert.ok(positions.size >= 3, `Expected varied positions, got ${Array.from(positions).join(', ')}`);
});

test('shuffleQuestionOptions preserves canonical Verdadeiro/Falso order', () => {
  assert.equal(isTrueFalsePair(['Verdadeiro', 'Falso']), true);
  assert.equal(isTrueFalsePair(['Falso', 'Verdadeiro']), true);
  assert.equal(isTrueFalsePair(['Sim', 'Não']), false);

  const res = shuffleQuestionOptions(['Verdadeiro', 'Falso'], 1, () => 0.01);
  assert.equal(res.wasShuffled, false);
  assert.deepEqual(
    res.options.map((o) => o.text),
    ['Verdadeiro', 'Falso']
  );
  assert.equal(res.correctIndex, 1);
  assert.equal(res.options[1].isCorrect, true);
});

test('shuffleQuestionOptions handles invalid or out-of-range rng values safely without errors', () => {
  const options = ['A', 'B', 'C'];
  const resNaN = shuffleQuestionOptions(options, 2, () => Number.NaN);
  assert.equal(resNaN.options.length, 3);
  assert.equal(resNaN.options[resNaN.correctIndex].text, 'C');

  const resHigh = shuffleQuestionOptions(options, 0, () => 5.0);
  assert.equal(resHigh.options.length, 3);
  assert.equal(resHigh.options[resHigh.correctIndex].text, 'A');
});
