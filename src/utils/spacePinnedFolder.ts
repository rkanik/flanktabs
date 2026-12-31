import type { Space } from './spaceMessages';
import type { PinnedSite } from '../managers/shared/pinnedSitesApi';

/** Reserved child folder name under a Space bookmark folder. */
export const SPACE_PINNED_FOLDER_TITLE = 'Pinned';

export const PINNED_BOOKMARK_META_KEY = 'pinnedBookmarkMeta';
export const PINNED_SITES_SPACE_MIGRATED_KEY = 'pinnedSitesMigratedToSpaceFolder';

export interface PinnedBookmarkMeta
{
  favicon?: string;
  customIconName?: string;
  iconColor?: string;
  emoji?: string;
}

export type PinnedBookmarkMetaMap = Record<string, PinnedBookmarkMeta>;

/**
 * Finds, creates, and reads the reserved Pinned folder that backs a named
 * Space's pin bar. All Space and Spaces-off keep the global pinnedSites list.
 */
export class SpacePinnedFolder
{
  static usesSpaceFolder(spacesEnabled: boolean, space: Space | null | undefined): boolean
  {
    return spacesEnabled && !!space && space.id !== 'all' && !!space.bookmarkFolderPath;
  }

  static isPinnedFolder(node: chrome.bookmarks.BookmarkTreeNode): boolean
  {
    return !node.url && node.title === SPACE_PINNED_FOLDER_TITLE;
  }

  static findInSpaceFolder(
    spaceFolder: chrome.bookmarks.BookmarkTreeNode | null | undefined
  ): chrome.bookmarks.BookmarkTreeNode | null
  {
    if (!spaceFolder?.children)
    {
      return null;
    }

    // Direct child only: nested folders named Pinned stay ordinary folders.
    for (const child of spaceFolder.children)
    {
      if (SpacePinnedFolder.isPinnedFolder(child))
      {
        return child;
      }
    }

    return null;
  }

  static hideFromTree(
    nodes: chrome.bookmarks.BookmarkTreeNode[]
  ): chrome.bookmarks.BookmarkTreeNode[]
  {
    return nodes.filter(node => !SpacePinnedFolder.isPinnedFolder(node));
  }

  static sitesFromFolder(
    pinnedFolder: chrome.bookmarks.BookmarkTreeNode | null,
    meta: PinnedBookmarkMetaMap
  ): PinnedSite[]
  {
    if (!pinnedFolder?.children)
    {
      return [];
    }

    const sites: PinnedSite[] = [];

    // Only URL bookmarks become pin icons. Nested folders stay hidden.
    for (const child of pinnedFolder.children)
    {
      if (!child.url)
      {
        continue;
      }

      const extra = meta[child.id] ?? {};
      sites.push({
        id: child.id,
        url: child.url,
        title: child.title || child.url,
        favicon: extra.favicon,
        customIconName: extra.customIconName,
        iconColor: extra.iconColor,
        emoji: extra.emoji,
      });
    }

    return sites;
  }

  static async getChildren(folderId: string): Promise<chrome.bookmarks.BookmarkTreeNode[]>
  {
    return new Promise((resolve) =>
    {
      chrome.bookmarks.getChildren(folderId, (children) =>
      {
        resolve(children || []);
      });
    });
  }

  static async ensureFolder(spaceFolderId: string): Promise<chrome.bookmarks.BookmarkTreeNode>
  {
    const children = await SpacePinnedFolder.getChildren(spaceFolderId);
    const existing = children.find(child => SpacePinnedFolder.isPinnedFolder(child));
    if (existing)
    {
      return existing;
    }

    return new Promise((resolve, reject) =>
    {
      chrome.bookmarks.create(
        { parentId: spaceFolderId, title: SPACE_PINNED_FOLDER_TITLE, index: 0 },
        (node) =>
        {
          if (chrome.runtime.lastError || !node)
          {
            reject(new Error(chrome.runtime.lastError?.message || 'Failed to create Pinned folder'));
            return;
          }
          resolve(node);
        }
      );
    });
  }

  static async createBookmark(
    pinnedFolderId: string,
    title: string,
    url: string,
    index?: number
  ): Promise<chrome.bookmarks.BookmarkTreeNode>
  {
    return new Promise((resolve, reject) =>
    {
      const arg: chrome.bookmarks.BookmarkCreateArg = {
        parentId: pinnedFolderId,
        title,
        url,
      };
      if (index !== undefined)
      {
        arg.index = index;
      }

      chrome.bookmarks.create(arg, (node) =>
      {
        if (chrome.runtime.lastError || !node)
        {
          reject(new Error(chrome.runtime.lastError?.message || 'Failed to create pinned bookmark'));
          return;
        }
        resolve(node);
      });
    });
  }

  static async moveBookmark(
    bookmarkId: string,
    parentId: string,
    index?: number
  ): Promise<void>
  {
    return new Promise((resolve, reject) =>
    {
      const dest: chrome.bookmarks.BookmarkDestinationArg = { parentId };
      if (index !== undefined)
      {
        dest.index = index;
      }

      chrome.bookmarks.move(bookmarkId, dest, () =>
      {
        if (chrome.runtime.lastError)
        {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve();
      });
    });
  }

  static async removeBookmark(bookmarkId: string): Promise<void>
  {
    return new Promise((resolve, reject) =>
    {
      chrome.bookmarks.remove(bookmarkId, () =>
      {
        if (chrome.runtime.lastError)
        {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve();
      });
    });
  }

  static async updateBookmark(bookmarkId: string, title: string, url: string): Promise<void>
  {
    return new Promise((resolve, reject) =>
    {
      chrome.bookmarks.update(bookmarkId, { title, url }, () =>
      {
        if (chrome.runtime.lastError)
        {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve();
      });
    });
  }

  static async getBookmark(bookmarkId: string): Promise<chrome.bookmarks.BookmarkTreeNode | null>
  {
    return new Promise((resolve) =>
    {
      chrome.bookmarks.get(bookmarkId, (nodes) =>
      {
        if (chrome.runtime.lastError || !nodes || nodes.length === 0)
        {
          resolve(null);
          return;
        }
        resolve(nodes[0]);
      });
    });
  }

  static async loadMeta(): Promise<PinnedBookmarkMetaMap>
  {
    const result = await chrome.storage.local.get([PINNED_BOOKMARK_META_KEY]);
    return (result[PINNED_BOOKMARK_META_KEY] as PinnedBookmarkMetaMap) || {};
  }

  static async saveMeta(meta: PinnedBookmarkMetaMap): Promise<void>
  {
    await chrome.storage.local.set({ [PINNED_BOOKMARK_META_KEY]: meta });
  }

  static async patchMeta(bookmarkId: string, patch: PinnedBookmarkMeta): Promise<PinnedBookmarkMetaMap>
  {
    const meta = await SpacePinnedFolder.loadMeta();
    meta[bookmarkId] = { ...meta[bookmarkId], ...patch };
    await SpacePinnedFolder.saveMeta(meta);
    return meta;
  }

  static async replaceMeta(bookmarkId: string, next: PinnedBookmarkMeta): Promise<PinnedBookmarkMetaMap>
  {
    const meta = await SpacePinnedFolder.loadMeta();
    meta[bookmarkId] = next;
    await SpacePinnedFolder.saveMeta(meta);
    return meta;
  }

  static async removeMeta(bookmarkIds: string[]): Promise<void>
  {
    const meta = await SpacePinnedFolder.loadMeta();
    // Drop icon metadata for bookmarks that left the Pinned folder.
    for (const id of bookmarkIds)
    {
      delete meta[id];
    }
    await SpacePinnedFolder.saveMeta(meta);
  }
}
