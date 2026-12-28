import { OT_QUICK_STUDIES } from './quickStudiesOT';
import { NT_QUICK_STUDIES } from './quickStudiesNT';
import type { QuickStudyItem, QuickStudyTestament } from './quickStudiesTypes';

export type {
  QuickStudyCategory,
  QuickStudyFiveSteps,
  QuickStudyItem,
  QuickStudyTestament,
} from './quickStudiesTypes';
export {
  buildQuickStudyFiveSteps,
  QUICK_STUDY_STEP_LABELS,
  QUICK_STUDY_TOTAL_STEPS,
} from './quickStudiesSteps';
export { OT_QUICK_STUDIES } from './quickStudiesOT';
export { NT_QUICK_STUDIES } from './quickStudiesNT';

export const ALL_QUICK_STUDIES: readonly QuickStudyItem[] = [
  ...OT_QUICK_STUDIES,
  ...NT_QUICK_STUDIES,
];

export const QUICK_STUDIES_BY_ID: ReadonlyMap<string, QuickStudyItem> = new Map(
  ALL_QUICK_STUDIES.map((q) => [q.id, q]),
);

export const VALID_OT_QUICK_STUDY_IDS: ReadonlySet<string> = new Set(
  OT_QUICK_STUDIES.map((q) => q.id),
);

export const VALID_NT_QUICK_STUDY_IDS: ReadonlySet<string> = new Set(
  NT_QUICK_STUDIES.map((q) => q.id),
);

export const VALID_ALL_QUICK_STUDY_IDS: ReadonlySet<string> = new Set(
  ALL_QUICK_STUDIES.map((q) => q.id),
);

export function getQuickStudiesByTestament(
  testament: QuickStudyTestament,
): readonly QuickStudyItem[] {
  return testament === 'AT' ? OT_QUICK_STUDIES : NT_QUICK_STUDIES;
}

/**
 * Counts strictly UNIQUE valid completed quick studies for a given testament.
 * Ignores legacy mission IDs (`mis-*`), invalid IDs, and duplicates.
 */
export function countCompletedQuickStudies(
  testament: QuickStudyTestament,
  completedMissionIds: readonly string[] | undefined,
): number {
  if (!completedMissionIds || completedMissionIds.length === 0) return 0;
  const validSet = testament === 'AT' ? VALID_OT_QUICK_STUDY_IDS : VALID_NT_QUICK_STUDY_IDS;
  const seen = new Set<string>();
  for (const id of completedMissionIds) {
    if (validSet.has(id)) seen.add(id);
  }
  return seen.size;
}

export interface QuickStudyProgressSummary {
  testament: QuickStudyTestament;
  completed: number;
  pending: number;
  total: number;
  percent: number;
}

export function getQuickStudyProgress(
  testament: QuickStudyTestament,
  completedMissionIds: readonly string[] | undefined,
): QuickStudyProgressSummary {
  const list = getQuickStudiesByTestament(testament);
  const completed = countCompletedQuickStudies(testament, completedMissionIds);
  const total = list.length;
  const pending = Math.max(0, total - completed);
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { testament, completed, pending, total, percent };
}

export function getNextPendingQuickStudy(
  testament: QuickStudyTestament,
  completedMissionIds: readonly string[] | undefined,
): QuickStudyItem {
  const list = getQuickStudiesByTestament(testament);
  const doneSet = new Set(completedMissionIds ?? []);
  return list.find((item) => !doneSet.has(item.id)) ?? list[0];
}
