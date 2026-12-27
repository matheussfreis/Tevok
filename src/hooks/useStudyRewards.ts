import { useCallback } from 'react';
import {
  applyVerifiedStudyReward,
  StudyRewardRequest,
  StudyRewardResult,
} from '../utils/studyXp';
import type { TeolearnState } from '../types/teolearn';

/**
 * Reusable hook to orchestrate verified study XP transitions consistently
 * across modules while keeping anti-farming rules centralized in `studyXp.ts`.
 */
export function useStudyRewards(
  onApplyState: (updater: (prev: TeolearnState) => TeolearnState, result: StudyRewardResult) => void,
) {
  const claimStudyReward = useCallback(
    (currentState: TeolearnState, request: StudyRewardRequest): StudyRewardResult => {
      const result = applyVerifiedStudyReward(currentState, request);
      if (result.granted) {
        onApplyState(() => result.nextState, result);
      }
      return result;
    },
    [onApplyState],
  );

  return { claimStudyReward };
}
