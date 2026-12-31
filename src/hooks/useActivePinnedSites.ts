import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePinnedSites } from './usePinnedSites';
import { useBookmarks } from './useBookmarks';
import { useSpacesContext } from '../contexts/SpacesContext';
import { useChromeLocalStorage } from './useChromeLocalStorage';
import { PinnedSite } from '../managers/shared/pinnedSitesApi';
import { getFaviconUrl, fetchFaviconAsBase64 } from '../utils/favicon';
import { iconToDataUrl } from '../utils/iconify';
import {
  PinnedBookmarkMetaMap,
  PINNED_SITES_SPACE_MIGRATED_KEY,
  SpacePinnedFolder,
} from '../utils/spacePinnedFolder';
import { pinnedSitesManagerProxy } from '../managers/proxies/pinnedSitesManagerProxy';

// One migration at a time across hook instances (PinnedBar + SwipeableContainer).
let pinMigrationInFlight = false;

export type PinInput = {
  url: string;
  title: string;
  faviconUrl?: string;
  bookmarkId?: string;
};

/**
 * Pin bar source for the active Space.
 * Named Space: bookmarks in SpaceFolder/Pinned.
 * All Space or Spaces off: global pinnedSites storage.
 */
export function useActivePinnedSites()
{
  const globalPins = usePinnedSites();
  const { activeSpace } = useSpacesContext();
  const { bookmarks, findFolderBySegments } = useBookmarks();
  const [spacesEnabled] = useChromeLocalStorage(
    'sidebar-use-spaces',
    true,
    { parse: (v) => v === 'true', serialize: (v) => v.toString() }
  );

  const bookmarkBacked = SpacePinnedFolder.usesSpaceFolder(spacesEnabled, activeSpace);
  const spaceFolder = bookmarkBacked && activeSpace.bookmarkFolderSegments?.length
    ? findFolderBySegments(activeSpace.bookmarkFolderSegments)
    : null;
  const pinnedFolder = SpacePinnedFolder.findInSpaceFolder(spaceFolder);

  const [meta, setMeta] = useState<PinnedBookmarkMetaMap>({});
  const [error, setError] = useState<string | null>(null);

  const reportFailure = useCallback((context: string, err: unknown) =>
  {
    console.error(`[ActivePinnedSites] ${context} failed:`, err);
    setError(String(err));
  }, []);

  const reloadMeta = useCallback(async () =>
  {
    try
    {
      setMeta(await SpacePinnedFolder.loadMeta());
    }
    catch (err)
    {
      reportFailure('load meta', err);
    }
  }, [reportFailure]);

  useEffect(() =>
  {
    void reloadMeta();

    const onChanged = (
      changes: { [key: string]: chrome.storage.StorageChange },
      area: string
    ) =>
    {
      if (area === 'local' && changes.pinnedBookmarkMeta)
      {
        setMeta((changes.pinnedBookmarkMeta.newValue as PinnedBookmarkMetaMap) || {});
      }
    };

    chrome.storage.onChanged.addListener(onChanged);
    return () => chrome.storage.onChanged.removeListener(onChanged);
  }, [reloadMeta]);

  const spacePins = useMemo(
    () => SpacePinnedFolder.sitesFromFolder(pinnedFolder, meta),
    [pinnedFolder, meta]
  );

  const pinnedSites: readonly PinnedSite[] = bookmarkBacked ? spacePins : globalPins.pinnedSites;

  const resolveSpaceFavicons = useCallback(async (sites: readonly PinnedSite[]) =>
  {
    const patches: Array<{ id: string; favicon: string; forCustomIconName?: string }> = [];

    // Resolve missing custom icons and site favicons for bookmark-backed pins.
    await Promise.all(sites.map(async (site) =>
    {
      if (site.customIconName && !site.favicon && !site.emoji)
      {
        const dataUrl = await iconToDataUrl(site.customIconName, site.iconColor);
        if (dataUrl)
        {
          patches.push({ id: site.id, favicon: dataUrl, forCustomIconName: site.customIconName });
        }
        return;
      }

      if (!site.customIconName && !site.emoji && !site.favicon && site.url)
      {
        const favicon = await fetchFaviconAsBase64(getFaviconUrl(site.url));
        if (favicon)
        {
          patches.push({ id: site.id, favicon });
        }
      }
    }));

    // Write each resolved icon onto that bookmark's metadata.
    for (const patch of patches)
    {
      await SpacePinnedFolder.patchMeta(patch.id, { favicon: patch.favicon });
    }
  }, []);

  useEffect(() =>
  {
    if (!bookmarkBacked || spacePins.length === 0)
    {
      return;
    }
    void resolveSpaceFavicons(spacePins);
  }, [bookmarkBacked, spacePins, resolveSpaceFavicons]);

  useEffect(() =>
  {
    if (!bookmarkBacked || !spaceFolder || pinMigrationInFlight)
    {
      return;
    }
    if (bookmarks.length === 0)
    {
      return;
    }

    pinMigrationInFlight = true;

    const migrate = async () =>
    {
      const stored = await chrome.storage.local.get([PINNED_SITES_SPACE_MIGRATED_KEY]);
      if (stored[PINNED_SITES_SPACE_MIGRATED_KEY])
      {
        return;
      }

      // No legacy pins left to copy: close the migration window so later All pins stay on All.
      if (globalPins.pinnedSites.length === 0)
      {
        await chrome.storage.local.set({ [PINNED_SITES_SPACE_MIGRATED_KEY]: true });
        return;
      }

      const folder = await SpacePinnedFolder.ensureFolder(spaceFolder.id);
      const existing = await SpacePinnedFolder.getChildren(folder.id);
      let index = existing.length;

      // Copy each global pin into this Space's Pinned folder, then clear the old list.
      for (const pin of globalPins.pinnedSites)
      {
        const node = await SpacePinnedFolder.createBookmark(folder.id, pin.title, pin.url, index);
        index += 1;
        await SpacePinnedFolder.replaceMeta(node.id, {
          favicon: pin.favicon,
          customIconName: pin.customIconName,
          iconColor: pin.iconColor,
          emoji: pin.emoji,
        });
      }

      await pinnedSitesManagerProxy.replaceAll([]);
      await chrome.storage.local.set({ [PINNED_SITES_SPACE_MIGRATED_KEY]: true });
    };

    migrate()
      .catch(err => reportFailure('migrate pins', err))
      .finally(() =>
      {
        pinMigrationInFlight = false;
      });
  }, [bookmarkBacked, spaceFolder, globalPins.pinnedSites, bookmarks.length, reportFailure]);

  const addPin = useCallback(async (
    url: string,
    title: string,
    faviconUrl?: string,
    atIndex?: number,
    bookmarkId?: string
  ) =>
  {
    if (!bookmarkBacked || !spaceFolder)
    {
      await globalPins.addPin(url, title, faviconUrl, atIndex);
      return;
    }

    try
    {
      const folder = await SpacePinnedFolder.ensureFolder(spaceFolder.id);
      let favicon = await fetchFaviconAsBase64(getFaviconUrl(url));
      if (!favicon && faviconUrl)
      {
        favicon = await fetchFaviconAsBase64(faviconUrl);
      }

      // Copy URL/title into Pinned. Leave the original bookmark in the Space tree.
      if (bookmarkId)
      {
        const node = await SpacePinnedFolder.getBookmark(bookmarkId);
        if (node?.url)
        {
          title = node.title || title;
          url = node.url;
        }
      }

      const created = await SpacePinnedFolder.createBookmark(folder.id, title, url, atIndex);
      if (favicon)
      {
        await SpacePinnedFolder.patchMeta(created.id, { favicon });
      }
    }
    catch (err)
    {
      reportFailure('addPin', err);
    }
  }, [bookmarkBacked, spaceFolder, globalPins, reportFailure]);

  const addPins = useCallback(async (pins: PinInput[]) =>
  {
    if (!bookmarkBacked || !spaceFolder)
    {
      await globalPins.addPins(pins);
      return;
    }

    // Pin each item in order so folder indexes stay stable.
    for (const pin of pins)
    {
      await addPin(pin.url, pin.title, pin.faviconUrl, undefined, pin.bookmarkId);
    }
  }, [bookmarkBacked, spaceFolder, globalPins, addPin]);

  const removePin = useCallback((id: string) =>
  {
    if (!bookmarkBacked || !spaceFolder)
    {
      globalPins.removePin(id);
      return;
    }

    SpacePinnedFolder.removeBookmark(id)
      .then(() => SpacePinnedFolder.removeMeta([id]))
      .catch(err => reportFailure('removePin', err));
  }, [bookmarkBacked, spaceFolder, globalPins, reportFailure]);

  const updatePin = useCallback((
    id: string,
    title: string,
    url: string,
    favicon?: string,
    customIconName?: string,
    iconColor?: string,
    emoji?: string
  ) =>
  {
    if (!bookmarkBacked)
    {
      globalPins.updatePin(id, title, url, favicon, customIconName, iconColor, emoji);
      return;
    }

    const write = async () =>
    {
      await SpacePinnedFolder.updateBookmark(id, title, url);
      await SpacePinnedFolder.replaceMeta(id, {
        favicon,
        customIconName,
        iconColor,
        emoji,
      });
    };

    write().catch(err => reportFailure('updatePin', err));
  }, [bookmarkBacked, globalPins, reportFailure]);

  const resetFavicon = useCallback(async (id: string) =>
  {
    if (!bookmarkBacked)
    {
      await globalPins.resetFavicon(id);
      return;
    }

    const site = spacePins.find(s => s.id === id);
    if (!site) return;

    const favicon = await fetchFaviconAsBase64(getFaviconUrl(site.url));
    try
    {
      await SpacePinnedFolder.replaceMeta(id, { favicon });
    }
    catch (err)
    {
      reportFailure('resetFavicon', err);
    }
  }, [bookmarkBacked, globalPins, spacePins, reportFailure]);

  const movePin = useCallback((
    activeId: string,
    overId: string,
    position: 'before' | 'after' = 'before'
  ) =>
  {
    if (!bookmarkBacked || !pinnedFolder)
    {
      globalPins.movePin(activeId, overId, position);
      return;
    }

    const move = async () =>
    {
      const children = await SpacePinnedFolder.getChildren(pinnedFolder.id);
      const overIndex = children.findIndex(child => child.id === overId);
      if (overIndex === -1)
      {
        return;
      }

      let targetIndex = position === 'after' ? overIndex + 1 : overIndex;
      const activeIndex = children.findIndex(child => child.id === activeId);
      // Chrome move uses the index after removal when staying in the same folder.
      if (activeIndex !== -1 && activeIndex < targetIndex)
      {
        targetIndex -= 1;
      }

      await SpacePinnedFolder.moveBookmark(activeId, pinnedFolder.id, targetIndex);
    };

    move().catch(err => reportFailure('movePin', err));
  }, [bookmarkBacked, pinnedFolder, globalPins, reportFailure]);

  const duplicatePin = useCallback((
    id: string,
    liveUrl?: string,
    liveTitle?: string,
    liveFavicon?: string
  ) =>
  {
    if (!bookmarkBacked || !spaceFolder)
    {
      globalPins.duplicatePin(id, liveUrl, liveTitle, liveFavicon);
      return;
    }

    const dup = async () =>
    {
      const site = spacePins.find(s => s.id === id);
      if (!site) return;

      const folder = await SpacePinnedFolder.ensureFolder(spaceFolder.id);
      const children = await SpacePinnedFolder.getChildren(folder.id);
      const index = children.findIndex(child => child.id === id);
      const created = await SpacePinnedFolder.createBookmark(
        folder.id,
        liveTitle || site.title,
        liveUrl || site.url,
        index === -1 ? undefined : index + 1
      );
      await SpacePinnedFolder.replaceMeta(created.id, {
        favicon: liveFavicon || site.favicon,
        customIconName: site.customIconName,
        iconColor: site.iconColor,
        emoji: site.emoji,
      });
    };

    dup().catch(err => reportFailure('duplicatePin', err));
  }, [bookmarkBacked, spaceFolder, spacePins, globalPins, reportFailure]);

  return {
    pinnedSites,
    addPin,
    addPins,
    removePin,
    updatePin,
    resetFavicon,
    movePin,
    duplicatePin,
    replacePinnedSites: globalPins.replacePinnedSites,
    appendPinnedSites: globalPins.appendPinnedSites,
    bookmarkBacked,
    spaceFolderId: spaceFolder?.id ?? null,
    error: error ?? globalPins.error,
  };
}
