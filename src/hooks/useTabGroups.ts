import { useState, useEffect, useCallback } from 'react';

export const useTabGroups = () =>
{
  const [tabGroups, setTabGroups] = useState<chrome.tabGroups.TabGroup[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleError = useCallback((operation: string) =>
  {
    const err = chrome.runtime.lastError;
    if (err)
    {
      console.error(`TabGroup ${operation} error:`, err.message);
      setError(err.message || `Failed to ${operation}`);
      return true;
    }
    setError(null);
    return false;
  }, []);

  const fetchTabGroups = useCallback(() =>
  {
    if (typeof chrome !== 'undefined' && chrome.tabGroups)
    {
      // query() title/color can be stale after tabGroups.update (brave#52949).
      // Refresh each group via get() so Space name matching still works.
      chrome.tabGroups.query({ windowId: chrome.windows.WINDOW_ID_CURRENT }, async (result) =>
      {
        if (handleError('fetch')) return;

        const fresh: chrome.tabGroups.TabGroup[] = [];
        for (const group of result)
        {
          try
          {
            fresh.push(await chrome.tabGroups.get(group.id));
          }
          catch
          {
            // Group removed mid-fetch — skip
          }
        }
        setTabGroups(fresh);
      });
    }
  }, [handleError]);

  useEffect(() =>
  {
    fetchTabGroups();

    const listeners = [
      chrome.tabGroups?.onCreated,
      chrome.tabGroups?.onUpdated,
      chrome.tabGroups?.onRemoved,
      chrome.tabGroups?.onMoved,
    ];

    const handleUpdate = () => fetchTabGroups();

    listeners.forEach((listener: any) => listener?.addListener(handleUpdate));

    // ISSUE_52949_WORKAROUND: patch local state directly since query() returns stale data
    const onMessage = (msg: any) =>
    {
      if (msg.type === 'TAB_GROUP_TITLE_SET')
      {
        setTabGroups(prev => prev.map(g =>
          g.id === msg.groupId
            ? { ...g, title: msg.title, color: msg.color }
            : g
        ));
      }
    };
    chrome.runtime?.onMessage?.addListener(onMessage);

    return () =>
    {
      listeners.forEach((listener: any) => listener?.removeListener(handleUpdate));
      chrome.runtime?.onMessage?.removeListener(onMessage);
    };
  }, [fetchTabGroups]);

  const updateGroup = useCallback((groupId: number,
                                   properties: { title?: string; color?: chrome.tabGroups.ColorEnum }) =>
  {
    chrome.tabGroups.update(groupId, properties, () =>
    {
      handleError('update');
    });
  }, [handleError]);

  const moveGroup = useCallback((groupId: number, index: number) =>
  {
    chrome.tabGroups.move(groupId, { index }, () =>
    {
      handleError('move');
    });
  }, [handleError]);

  return { tabGroups, updateGroup, moveGroup, error };
};
