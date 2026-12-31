import type { Space } from './spaceMessages';

/** Mock default charcoal. Used when a Space has no palette colour. */
export const DEFAULT_SHELL_BG = '#0d1117';

/** chrome.storage.local key for the All-space sidebar background hex. */
export const ALL_SPACE_BG_KEY = 'sidebar-all-bg-color';

/** Legacy global sidebar background. Removed after migration. */
export const LEGACY_GLOBAL_BG_KEY = 'sidebar-bg-color';

/** Legacy page-tint flag. Removed after migration. */
export const LEGACY_TINT_KEY = 'sidebar-active-tab-tint';

/** One-time flag so migration does not re-run. */
export const SIDEBAR_BG_MIGRATED_KEY = 'sidebar-bg-palette-migrated';

export interface SidebarBgSwatch
{
  id: string;
  label: string;
  /** Empty string means Default (clear stored colour). */
  hex: string;
}

export const SIDEBAR_BG_PALETTE: SidebarBgSwatch[] = [
  { id: 'default', label: 'Default', hex: '' },
  { id: 'black', label: 'Black', hex: '#000000' },
  { id: 'ink', label: 'Ink', hex: '#010409' },
  { id: 'charcoal', label: 'Charcoal', hex: '#0d1117' },
  { id: 'graphite', label: 'Graphite', hex: '#161b22' },
  { id: 'midnight', label: 'Midnight', hex: '#21262d' },
  { id: 'white', label: 'White', hex: '#ffffff' },
  { id: 'slate', label: 'Slate', hex: '#334155' },
  { id: 'zinc', label: 'Zinc', hex: '#3f3f46' },
  { id: 'stone', label: 'Stone', hex: '#44403c' },
  { id: 'red-deep', label: 'Deep Red', hex: '#450a0a' },
  { id: 'orange-deep', label: 'Deep Orange', hex: '#431407' },
  { id: 'amber-deep', label: 'Deep Amber', hex: '#451a03' },
  { id: 'yellow-deep', label: 'Deep Yellow', hex: '#422006' },
  { id: 'lime-deep', label: 'Deep Lime', hex: '#1a2e05' },
  { id: 'green-deep', label: 'Deep Green', hex: '#052e16' },
  { id: 'teal-deep', label: 'Deep Teal', hex: '#042f2e' },
  { id: 'cyan-deep', label: 'Deep Cyan', hex: '#083344' },
  { id: 'blue-deep', label: 'Deep Blue', hex: '#172554' },
  { id: 'indigo-deep', label: 'Deep Indigo', hex: '#1e1b4b' },
  { id: 'violet-deep', label: 'Deep Violet', hex: '#2e1065' },
  { id: 'purple-deep', label: 'Deep Purple', hex: '#3b0764' },
  { id: 'pink-deep', label: 'Deep Pink', hex: '#500724' },
  { id: 'red', label: 'Red', hex: '#7f1d1d' },
  { id: 'orange', label: 'Orange', hex: '#9a3412' },
  { id: 'amber', label: 'Amber', hex: '#92400e' },
  { id: 'yellow', label: 'Yellow', hex: '#854d0e' },
  { id: 'lime', label: 'Lime', hex: '#3f6212' },
  { id: 'green', label: 'Green', hex: '#14532d' },
  { id: 'teal', label: 'Teal', hex: '#115e59' },
  { id: 'cyan', label: 'Cyan', hex: '#155e75' },
  { id: 'blue', label: 'Blue', hex: '#1e3a8a' },
  { id: 'indigo', label: 'Indigo', hex: '#312e81' },
  { id: 'violet', label: 'Violet', hex: '#4c1d95' },
  { id: 'purple', label: 'Purple', hex: '#581c87' },
  { id: 'pink', label: 'Pink', hex: '#831843' },
];

export function isSidebarBgHex(value: string | undefined | null): value is string
{
  return !!value && /^#[0-9A-Fa-f]{6}$/.test(value);
}

/**
 * Resolve the sidebar shell hex for the active Space.
 * All uses the All-space key. Named spaces use Space.bgColor.
 */
export function resolveSidebarBgColor(
  activeSpace: { id: string; bgColor?: string },
  allSpaceBgColor: string
): string
{
  if (activeSpace.id === 'all')
  {
    return isSidebarBgHex(allSpaceBgColor) ? allSpaceBgColor : DEFAULT_SHELL_BG;
  }

  return isSidebarBgHex(activeSpace.bgColor) ? activeSpace.bgColor : DEFAULT_SHELL_BG;
}

type LegacySpace = Space & { followGlobalBg?: boolean };

/**
 * One-time migration from global / follow-global background to per-space palette.
 */
export class SidebarBackgroundMigrator
{
  async migrate(): Promise<void>
  {
    const stored = await chrome.storage.local.get([
      SIDEBAR_BG_MIGRATED_KEY,
      LEGACY_GLOBAL_BG_KEY,
      LEGACY_TINT_KEY,
      ALL_SPACE_BG_KEY,
      'spaces',
    ]);

    if (stored[SIDEBAR_BG_MIGRATED_KEY] === true || stored[SIDEBAR_BG_MIGRATED_KEY] === 'true')
    {
      return;
    }

    const globalHex = typeof stored[LEGACY_GLOBAL_BG_KEY] === 'string'
      ? stored[LEGACY_GLOBAL_BG_KEY]
      : '';
    const spaces = Array.isArray(stored.spaces) ? stored.spaces as LegacySpace[] : [];
    const nextSpaces: Space[] = [];

    // Copy a valid override, or the old global colour, onto each named space
    for (const space of spaces)
    {
      const next: Space = { ...space };
      delete (next as LegacySpace).followGlobalBg;

      if (space.followGlobalBg === false && isSidebarBgHex(space.bgColor))
      {
        next.bgColor = space.bgColor;
      }
      else if (isSidebarBgHex(globalHex))
      {
        next.bgColor = globalHex;
      }
      else
      {
        delete next.bgColor;
      }

      nextSpaces.push(next);
    }

    const writes: Record<string, unknown> = {
      spaces: nextSpaces,
      [SIDEBAR_BG_MIGRATED_KEY]: true,
    };

    const existingAll = typeof stored[ALL_SPACE_BG_KEY] === 'string'
      ? stored[ALL_SPACE_BG_KEY]
      : '';
    if (!isSidebarBgHex(existingAll) && isSidebarBgHex(globalHex))
    {
      writes[ALL_SPACE_BG_KEY] = globalHex;
    }

    await chrome.storage.local.set(writes);
    await chrome.storage.local.remove([LEGACY_GLOBAL_BG_KEY, LEGACY_TINT_KEY]);
  }
}
