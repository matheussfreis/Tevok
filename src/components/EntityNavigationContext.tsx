import React, { createContext, useContext } from 'react';
import type { StudyRewardRequest } from '../utils/studyXp';

export interface EntityNavigationContextValue {
  enableEntities: boolean;
  enableOriginalWords: boolean;
  rewardedActionIds?: string[];
  studiedCharacterIds?: string[];
  masteredTermIds?: string[];
  onOpenBibleChapter?: (chapterId: string) => void;
  onOpenAtlasPlace?: (placeId: string) => void;
  onOpenCharacter?: (charId: string) => void;
  onOpenTerm?: (termIdOrName: string) => void;
  onOpenBookStudies?: (bookId: string, studyId?: string) => void;
  onOpenOriginalLanguage?: () => void;
  onCompleteStudyReward?: (req: Omit<StudyRewardRequest, 'dateKey'>) => void;
}

const EntityNavigationContext = createContext<EntityNavigationContextValue>({
  enableEntities: true,
  enableOriginalWords: true,
});

export const EntityNavigationProvider: React.FC<
  EntityNavigationContextValue & { children: React.ReactNode }
> = ({
  enableEntities,
  enableOriginalWords,
  rewardedActionIds,
  studiedCharacterIds,
  masteredTermIds,
  onOpenBibleChapter,
  onOpenAtlasPlace,
  onOpenCharacter,
  onOpenTerm,
  onOpenBookStudies,
  onOpenOriginalLanguage,
  onCompleteStudyReward,
  children,
}) => (
  <EntityNavigationContext.Provider
    value={{
      enableEntities,
      enableOriginalWords,
      rewardedActionIds,
      studiedCharacterIds,
      masteredTermIds,
      onOpenBibleChapter,
      onOpenAtlasPlace,
      onOpenCharacter,
      onOpenTerm,
      onOpenBookStudies,
      onOpenOriginalLanguage,
      onCompleteStudyReward,
    }}
  >
    {children}
  </EntityNavigationContext.Provider>
);

export function useEntityNavigation(): EntityNavigationContextValue {
  return useContext(EntityNavigationContext);
}
