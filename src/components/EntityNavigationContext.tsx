import React, { createContext, useContext } from 'react';

export interface EntityNavigationContextValue {
  enableEntities: boolean;
  enableOriginalWords: boolean;
  onOpenBibleChapter?: (chapterId: string) => void;
  onOpenAtlasPlace?: (placeId: string) => void;
  onOpenCharacter?: (charId: string) => void;
  onOpenOriginalLanguage?: () => void;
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
  onOpenBibleChapter,
  onOpenAtlasPlace,
  onOpenCharacter,
  onOpenOriginalLanguage,
  children,
}) => (
  <EntityNavigationContext.Provider
    value={{
      enableEntities,
      enableOriginalWords,
      onOpenBibleChapter,
      onOpenAtlasPlace,
      onOpenCharacter,
      onOpenOriginalLanguage,
    }}
  >
    {children}
  </EntityNavigationContext.Provider>
);

export function useEntityNavigation(): EntityNavigationContextValue {
  return useContext(EntityNavigationContext);
}
