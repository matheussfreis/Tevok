export interface ShuffledOption {
  /** Option text as presented to the user */
  text: string;
  /** Original 0-based index in the source question options array */
  originalIndex: number;
  /** Whether this option corresponds to the question's correct answer */
  isCorrect: boolean;
}

export interface ShuffledQuestionPresentation {
  /** Shuffled options ready for rendering */
  options: ShuffledOption[];
  /** Index within `options` pointing to the correct answer (-1 if source was invalid) */
  correctIndex: number;
  /** Whether the options order was shuffled (false for canonical Verdadeiro/Falso) */
  wasShuffled: boolean;
}

function normalizeLabel(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Returns true when options are strictly a canonical True/False pair
 * ("Verdadeiro" / "Falso"), which is clearer kept in canonical order.
 */
export function isTrueFalsePair(options: readonly string[]): boolean {
  if (options.length !== 2) return false;
  const normalized = options.map(normalizeLabel);
  return (
    (normalized[0] === 'verdadeiro' && normalized[1] === 'falso') ||
    (normalized[0] === 'falso' && normalized[1] === 'verdadeiro')
  );
}

/**
 * Produces a Fisher-Yates shuffled presentation of a question's answer options
 * without mutating the source array.
 *
 * Guarantees:
 * - Zero duplicate entries (every original index appears exactly once)
 * - Exact preservation of `originalIndex` and `isCorrect`
 * - Exact recalculation of `correctIndex` in the shuffled array
 * - Canonical Verdadeiro/Falso pairs stay in their natural order
 * - Never includes or alters the separate "Não sei" action
 */
export function shuffleQuestionOptions(
  options: readonly string[],
  correctIndex: number,
  rng: () => number = Math.random
): ShuffledQuestionPresentation {
  const mapped: ShuffledOption[] = options.map((text, idx) => ({
    text,
    originalIndex: idx,
    isCorrect: idx === correctIndex,
  }));

  if (mapped.length <= 1 || isTrueFalsePair(options)) {
    const resolvedCorrectIndex = mapped.findIndex((item) => item.isCorrect);
    return {
      options: mapped,
      correctIndex: resolvedCorrectIndex,
      wasShuffled: false,
    };
  }

  // Fisher-Yates shuffle on a fresh copy
  const shuffled = [...mapped];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const randomValue = rng();
    const clamped = Number.isFinite(randomValue)
      ? Math.min(Math.max(randomValue, 0), 0.999999999)
      : 0;
    const j = Math.floor(clamped * (i + 1));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }

  const resolvedCorrectIndex = shuffled.findIndex((item) => item.isCorrect);
  return {
    options: shuffled,
    correctIndex: resolvedCorrectIndex,
    wasShuffled: true,
  };
}
