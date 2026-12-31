import { UndoableAction } from './types';
import { truncateTitle } from '../utils/truncateTitle';
import { PinnedSite } from '../managers/shared/pinnedSitesApi';
import { SpacePinnedFolder } from '../utils/spacePinnedFolder';

interface UnpinSnapshot
{
  pin: PinnedSite;
  index: number;
  tabId?: number;
}

/**
 * Undoable unpin for a named Space: delete the copy in the Pinned folder.
 * The original Space bookmark stays. Undo recreates the Pinned copy.
 */
export class UnpinSpaceBookmarkAction implements UndoableAction
{
  description = '';
  private pinnedIds: string[];
  private snapshots: UnpinSnapshot[] = [];
  private getCurrentPins: () => readonly PinnedSite[];
  private spaceFolderId: string;
  private getTabIdForPinned?: (pinnedId: string) => number | undefined;

  constructor(
    pinnedIds: string[],
    getCurrentPins: () => readonly PinnedSite[],
    spaceFolderId: string,
    getTabIdForPinned?: (pinnedId: string) => number | undefined
  )
  {
    this.pinnedIds = pinnedIds;
    this.getCurrentPins = getCurrentPins;
    this.spaceFolderId = spaceFolderId;
    this.getTabIdForPinned = getTabIdForPinned;
  }

  async do(): Promise<void>
  {
    const currentPins = this.getCurrentPins();
    const idSet = new Set(this.pinnedIds);

    this.snapshots = [];
    for (let i = 0; i < currentPins.length; i++)
    {
      const pin = currentPins[i];
      if (idSet.has(pin.id))
      {
        const snapshot: UnpinSnapshot = {
          pin: { ...pin },
          index: i,
        };

        if (this.getTabIdForPinned)
        {
          const tabId = this.getTabIdForPinned(pin.id);
          if (tabId !== undefined)
          {
            snapshot.tabId = tabId;
          }
        }

        this.snapshots.push(snapshot);
      }
    }

    if (this.snapshots.length === 1)
    {
      const name = this.snapshots[0].pin.title || this.snapshots[0].pin.url;
      this.description = `Unpinned "${truncateTitle(name)}"`;
    }
    else
    {
      this.description = `Unpinned ${this.snapshots.length} sites`;
    }

    const tabIds = this.snapshots
      .map(s => s.tabId)
      .filter((id): id is number => id !== undefined);
    if (tabIds.length > 0)
    {
      try { await chrome.tabs.remove(tabIds); }
      catch { /* tabs may already be closed */ }
    }

    // Delete each Pinned copy. Original tree bookmarks stay.
    for (const snapshot of this.snapshots)
    {
      await SpacePinnedFolder.removeBookmark(snapshot.pin.id);
    }
    await SpacePinnedFolder.removeMeta(this.snapshots.map(snapshot => snapshot.pin.id));
  }

  async undo(): Promise<void>
  {
    const pinnedFolder = await SpacePinnedFolder.ensureFolder(this.spaceFolderId);

    // Recreate copies in original order so later indexes still land correctly.
    const ordered = [...this.snapshots].sort((a, b) => a.index - b.index);
    for (const snapshot of ordered)
    {
      const created = await SpacePinnedFolder.createBookmark(
        pinnedFolder.id,
        snapshot.pin.title,
        snapshot.pin.url,
        snapshot.index
      );
      await SpacePinnedFolder.replaceMeta(created.id, {
        favicon: snapshot.pin.favicon,
        customIconName: snapshot.pin.customIconName,
        iconColor: snapshot.pin.iconColor,
        emoji: snapshot.pin.emoji,
      });
    }
  }
}
