/**
 * Find (and remember) the Chrome tab group that belongs to a Space.
 *
 * Space ↔ group linking is by title match (Space.name === group.title).
 * Do NOT use chrome.tabGroups.query({ title }) for that match: after
 * tabGroups.update(), query()'s title filter/fields can stay stale until the
 * user manually collapses/expands the group (brave#52949 / Chromium).
 * chrome.tabGroups.get() returns the real title, so we query by window only
 * and verify each candidate with get().
 *
 * A session cache of windowId:name → groupId skips the scan on the hot path
 * and survives service-worker restarts within the same browser session.
 */

const CACHE_STORAGE_KEY = 'spaceGroupIdByWindowAndName';

type GroupIdCache = Record<string, number>;

function cacheKey(windowId: number, name: string): string
{
  return `${windowId}:${name}`;
}

async function loadCache(): Promise<GroupIdCache>
{
  const result = await chrome.storage.session.get(CACHE_STORAGE_KEY);
  return (result[CACHE_STORAGE_KEY] as GroupIdCache | undefined) ?? {};
}

async function writeCache(cache: GroupIdCache): Promise<void>
{
  await chrome.storage.session.set({ [CACHE_STORAGE_KEY]: cache });
}

/** Record that this group id is the Space-named group for the window. */
export async function rememberSpaceGroup(
  windowId: number,
  name: string,
  groupId: number
): Promise<void>
{
  const cache = await loadCache();
  cache[cacheKey(windowId, name)] = groupId;
  await writeCache(cache);
}

/** Drop a cached mapping (group closed, renamed away, or space renamed). */
export async function forgetSpaceGroup(
  windowId: number,
  name: string
): Promise<void>
{
  const cache = await loadCache();
  const key = cacheKey(windowId, name);
  if (cache[key] === undefined) return;
  delete cache[key];
  await writeCache(cache);
}

/**
 * Resolve the Chrome group id for a Space name in a window, or undefined
 * if none exists yet.
 */
export async function findSpaceGroupId(
  windowId: number,
  name: string
): Promise<number | undefined>
{
  const key = cacheKey(windowId, name);
  const cache = await loadCache();
  const cachedId = cache[key];

  // Prefer cached id when the group still exists and still has this title
  if (cachedId !== undefined)
  {
    try
    {
      const cached = await chrome.tabGroups.get(cachedId);
      if (cached.windowId === windowId && cached.title === name)
      {
        return cachedId;
      }
    }
    catch
    {
      // Group gone — fall through to scan
    }
    delete cache[key];
    await writeCache(cache);
  }

  // Scan window groups; verify title via get() (query title fields can be stale)
  const groups = await chrome.tabGroups.query({ windowId });
  for (const group of groups)
  {
    try
    {
      const fresh = await chrome.tabGroups.get(group.id);
      if (fresh.title === name)
      {
        cache[key] = group.id;
        await writeCache(cache);
        return group.id;
      }
    }
    catch
    {
      // Group removed while scanning — skip
    }
  }

  return undefined;
}
