import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export interface SpaceRootActions
{
  folderId: string;
  createFolder: () => void;
  createBookmark: () => void;
  sortByName: () => void;
  sortByDate: () => void;
  expandAll: () => void;
  openAllTabs: () => void;
  openAllTabsInNewWindow: () => void;
}

interface SpaceRootActionsContextValue
{
  actions: SpaceRootActions | null;
  setActions: (actions: SpaceRootActions | null) => void;
}

const SpaceRootActionsContext = createContext<SpaceRootActionsContextValue | null>(null);

export const SpaceRootActionsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) =>
{
  const [actions, setActionsState] = useState<SpaceRootActions | null>(null);

  const setActions = useCallback((next: SpaceRootActions | null) =>
  {
    setActionsState(next);
  }, []);

  const value = useMemo(() => ({ actions, setActions }), [actions, setActions]);

  return (
    <SpaceRootActionsContext.Provider value={value}>
      {children}
    </SpaceRootActionsContext.Provider>
  );
};

export const useSpaceRootActions = (): SpaceRootActionsContextValue =>
{
  const context = useContext(SpaceRootActionsContext);
  if (!context)
  {
    throw new Error('useSpaceRootActions must be used within SpaceRootActionsProvider');
  }
  return context;
};
