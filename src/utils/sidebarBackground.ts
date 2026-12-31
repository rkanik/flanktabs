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

export interface SidebarBgHue
{
  id: string;
  label: string;
  chipHex: string;
  shades: SidebarBgSwatch[];
}

/** Neutral families only. Each shade is light enough or dark enough for WCAG text contrast. */
const SIDEBAR_BG_HUES: SidebarBgHue[] = [
  {
    id: 'neutral',
    label: 'Neutral',
    chipHex: '#737373',
    shades: [
      { id: 'white', label: 'White', hex: '#ffffff' },
      { id: 'neutral-50', label: 'Neutral 50', hex: '#fafafa' },
      { id: 'neutral-100', label: 'Neutral 100', hex: '#f5f5f5' },
      { id: 'black', label: 'Black', hex: '#000000' },
      { id: 'neutral-950', label: 'Neutral 950', hex: '#0a0a0a' },
      { id: 'neutral-900', label: 'Neutral 900', hex: '#171717' },
      { id: 'neutral-800', label: 'Neutral 800', hex: '#262626' },
    ],
  },
  {
    id: 'slate',
    label: 'Slate',
    chipHex: '#64748b',
    shades: [
      { id: 'slate-50', label: 'Slate 50', hex: '#f8fafc' },
      { id: 'slate-100', label: 'Slate 100', hex: '#f1f5f9' },
      { id: 'slate-200', label: 'Slate 200', hex: '#e2e8f0' },
      { id: 'ink', label: 'Ink', hex: '#010409' },
      { id: 'charcoal', label: 'Charcoal', hex: '#0d1117' },
      { id: 'graphite', label: 'Graphite', hex: '#161b22' },
      { id: 'midnight', label: 'Midnight', hex: '#21262d' },
      { id: 'slate-950', label: 'Slate 950', hex: '#020617' },
      { id: 'slate-900', label: 'Slate 900', hex: '#0f172a' },
    ],
  },
  {
    id: 'stone',
    label: 'Stone',
    chipHex: '#78716c',
    shades: [
      { id: 'stone-50', label: 'Stone 50', hex: '#fafaf9' },
      { id: 'stone-100', label: 'Stone 100', hex: '#f5f5f4' },
      { id: 'stone-200', label: 'Stone 200', hex: '#e7e5e4' },
      { id: 'stone-950', label: 'Stone 950', hex: '#0c0a09' },
      { id: 'stone-900', label: 'Stone 900', hex: '#1c1917' },
      { id: 'stone-800', label: 'Stone 800', hex: '#292524' },
    ],
  },
  {
    id: 'zinc',
    label: 'Zinc',
    chipHex: '#71717a',
    shades: [
      { id: 'zinc-50', label: 'Zinc 50', hex: '#fafafa' },
      { id: 'zinc-100', label: 'Zinc 100', hex: '#f4f4f5' },
      { id: 'zinc-200', label: 'Zinc 200', hex: '#e4e4e7' },
      { id: 'zinc-950', label: 'Zinc 950', hex: '#09090b' },
      { id: 'zinc-900', label: 'Zinc 900', hex: '#18181b' },
      { id: 'zinc-800', label: 'Zinc 800', hex: '#27272a' },
    ],
  },
  {
    id: 'gray',
    label: 'Gray',
    chipHex: '#6b7280',
    shades: [
      { id: 'gray-50', label: 'Gray 50', hex: '#f9fafb' },
      { id: 'gray-100', label: 'Gray 100', hex: '#f3f4f6' },
      { id: 'gray-200', label: 'Gray 200', hex: '#e5e7eb' },
      { id: 'gray-950', label: 'Gray 950', hex: '#030712' },
      { id: 'gray-900', label: 'Gray 900', hex: '#111827' },
      { id: 'gray-800', label: 'Gray 800', hex: '#1f2937' },
    ],
  },
];

/** Lookup hues and match a stored hex, including older mid-tone palette values. */
export class SidebarBgCatalog
{
  hues(): readonly SidebarBgHue[]
  {
    return SIDEBAR_BG_HUES;
  }

  hueById(id: string): SidebarBgHue | undefined
  {
    return SIDEBAR_BG_HUES.find((hue) => hue.id === id);
  }

  hueIdForHex(hex: string): string | null
  {
    if (!isSidebarBgHex(hex)) return null;
    const needle = hex.toLowerCase();

    // Exact shade match first
    for (const hue of SIDEBAR_BG_HUES)
    {
      if (hue.shades.some((shade) => shade.hex.toLowerCase() === needle))
      {
        return hue.id;
      }
    }

    return nearestNeutralFamilyId(needle);
  }
}

function nearestNeutralFamilyId(hex: string): string
{
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);

  // Warm bias → stone, cool bias → slate, else closest chip among remaining greys
  if (r > b + 8 && r >= g) return 'stone';
  if (b > r + 8 && b >= g) return 'slate';

  let bestId = 'neutral';
  let bestDist = Number.POSITIVE_INFINITY;
  // Compare against Neutral / Zinc / Gray chips
  for (const hue of SIDEBAR_BG_HUES)
  {
    if (hue.id === 'slate' || hue.id === 'stone') continue;
    const chip = hue.chipHex.replace('#', '');
    const cr = parseInt(chip.slice(0, 2), 16);
    const cg = parseInt(chip.slice(2, 4), 16);
    const cb = parseInt(chip.slice(4, 6), 16);
    const dist = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
    if (dist < bestDist)
    {
      bestDist = dist;
      bestId = hue.id;
    }
  }
  return bestId;
}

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
