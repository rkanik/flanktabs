import { isChromeColorName } from './groupColors';

export interface TailwindAccentSwatch
{
  id: string;
  label: string;
  hex: string;
}

export interface TailwindAccentHue
{
  id: string;
  label: string;
  chipHex: string;
  shades: TailwindAccentSwatch[];
}

/** Tailwind 3 default hues. Accent shades stay saturated enough for dots and badges. */
const TAILWIND_ACCENT_HUES: TailwindAccentHue[] = [
  hue('slate', 'Slate', '#64748b', [
    ['400', '#94a3b8'], ['500', '#64748b'], ['600', '#475569'], ['700', '#334155'],
  ]),
  hue('gray', 'Gray', '#6b7280', [
    ['400', '#9ca3af'], ['500', '#6b7280'], ['600', '#4b5563'], ['700', '#374151'],
  ]),
  hue('zinc', 'Zinc', '#71717a', [
    ['400', '#a1a1aa'], ['500', '#71717a'], ['600', '#52525b'], ['700', '#3f3f46'],
  ]),
  hue('neutral', 'Neutral', '#737373', [
    ['400', '#a3a3a3'], ['500', '#737373'], ['600', '#525252'], ['700', '#404040'],
  ]),
  hue('stone', 'Stone', '#78716c', [
    ['400', '#a8a29e'], ['500', '#78716c'], ['600', '#57534e'], ['700', '#44403c'],
  ]),
  hue('red', 'Red', '#ef4444', [
    ['400', '#f87171'], ['500', '#ef4444'], ['600', '#dc2626'], ['700', '#b91c1c'],
  ]),
  hue('orange', 'Orange', '#f97316', [
    ['400', '#fb923c'], ['500', '#f97316'], ['600', '#ea580c'], ['700', '#c2410c'],
  ]),
  hue('amber', 'Amber', '#f59e0b', [
    ['400', '#fbbf24'], ['500', '#f59e0b'], ['600', '#d97706'], ['700', '#b45309'],
  ]),
  hue('yellow', 'Yellow', '#eab308', [
    ['400', '#facc15'], ['500', '#eab308'], ['600', '#ca8a04'], ['700', '#a16207'],
  ]),
  hue('lime', 'Lime', '#84cc16', [
    ['400', '#a3e635'], ['500', '#84cc16'], ['600', '#65a30d'], ['700', '#4d7c0f'],
  ]),
  hue('green', 'Green', '#22c55e', [
    ['400', '#4ade80'], ['500', '#22c55e'], ['600', '#16a34a'], ['700', '#15803d'],
  ]),
  hue('emerald', 'Emerald', '#10b981', [
    ['400', '#34d399'], ['500', '#10b981'], ['600', '#059669'], ['700', '#047857'],
  ]),
  hue('teal', 'Teal', '#14b8a6', [
    ['400', '#2dd4bf'], ['500', '#14b8a6'], ['600', '#0d9488'], ['700', '#0f766e'],
  ]),
  hue('cyan', 'Cyan', '#06b6d4', [
    ['400', '#22d3ee'], ['500', '#06b6d4'], ['600', '#0891b2'], ['700', '#0e7490'],
  ]),
  hue('sky', 'Sky', '#0ea5e9', [
    ['400', '#38bdf8'], ['500', '#0ea5e9'], ['600', '#0284c7'], ['700', '#0369a1'],
  ]),
  hue('blue', 'Blue', '#3b82f6', [
    ['400', '#60a5fa'], ['500', '#3b82f6'], ['600', '#2563eb'], ['700', '#1d4ed8'],
  ]),
  hue('indigo', 'Indigo', '#6366f1', [
    ['400', '#818cf8'], ['500', '#6366f1'], ['600', '#4f46e5'], ['700', '#4338ca'],
  ]),
  hue('violet', 'Violet', '#8b5cf6', [
    ['400', '#a78bfa'], ['500', '#8b5cf6'], ['600', '#7c3aed'], ['700', '#6d28d9'],
  ]),
  hue('purple', 'Purple', '#a855f7', [
    ['400', '#c084fc'], ['500', '#a855f7'], ['600', '#9333ea'], ['700', '#7e22ce'],
  ]),
  hue('fuchsia', 'Fuchsia', '#d946ef', [
    ['400', '#e879f9'], ['500', '#d946ef'], ['600', '#c026d3'], ['700', '#a21caf'],
  ]),
  hue('pink', 'Pink', '#ec4899', [
    ['400', '#f472b6'], ['500', '#ec4899'], ['600', '#db2777'], ['700', '#be185d'],
  ]),
  hue('rose', 'Rose', '#f43f5e', [
    ['400', '#fb7185'], ['500', '#f43f5e'], ['600', '#e11d48'], ['700', '#be123c'],
  ]),
];

const CHROME_NAME_TO_HUE: Record<string, string> = {
  grey: 'gray',
  blue: 'blue',
  red: 'red',
  yellow: 'yellow',
  green: 'green',
  pink: 'pink',
  purple: 'purple',
  cyan: 'cyan',
  orange: 'orange',
};

function hue(
  id: string,
  label: string,
  chipHex: string,
  shades: [string, string][]
): TailwindAccentHue
{
  return {
    id,
    label,
    chipHex,
    shades: shades.map(([step, hex]) => ({
      id: `${id}-${step}`,
      label: `${label} ${step}`,
      hex,
    })),
  };
}

/** Lookup Tailwind accent hues and match stored Space.color values. */
export class TailwindAccentCatalog
{
  hues(): readonly TailwindAccentHue[]
  {
    return TAILWIND_ACCENT_HUES;
  }

  hueById(id: string): TailwindAccentHue | undefined
  {
    return TAILWIND_ACCENT_HUES.find((entry) => entry.id === id);
  }

  /** Hex used to compare a stored accent against palette swatches. */
  canonicalHex(color: string): string
  {
    if (isChromeColorName(color))
    {
      const hueId = CHROME_NAME_TO_HUE[color] ?? 'gray';
      return this.hueById(hueId)?.chipHex ?? '#6b7280';
    }
    if (/^#[0-9A-Fa-f]{6}$/.test(color)) return color.toLowerCase();
    if (/^[0-9A-Fa-f]{6}$/.test(color)) return `#${color.toLowerCase()}`;
    return '';
  }

  hueIdForColor(color: string): string | null
  {
    if (isChromeColorName(color)) return CHROME_NAME_TO_HUE[color] ?? 'gray';

    const hex = this.canonicalHex(color);
    if (!hex) return null;

    // Exact shade match first
    for (const entry of TAILWIND_ACCENT_HUES)
    {
      if (entry.shades.some((shade) => shade.hex.toLowerCase() === hex))
      {
        return entry.id;
      }
    }

    return nearestHueId(hex);
  }

  hasHex(hex: string): boolean
  {
    const needle = hex.toLowerCase();
    return TAILWIND_ACCENT_HUES.some((entry) =>
      entry.shades.some((shade) => shade.hex.toLowerCase() === needle)
    );
  }
}

function nearestHueId(hex: string): string
{
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);

  let bestId = TAILWIND_ACCENT_HUES[0]!.id;
  let bestDist = Number.POSITIVE_INFINITY;
  // Pick the hue whose 500 chip is closest in RGB
  for (const entry of TAILWIND_ACCENT_HUES)
  {
    const chip = entry.chipHex.replace('#', '');
    const cr = parseInt(chip.slice(0, 2), 16);
    const cg = parseInt(chip.slice(2, 4), 16);
    const cb = parseInt(chip.slice(4, 6), 16);
    const dist = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
    if (dist < bestDist)
    {
      bestDist = dist;
      bestId = entry.id;
    }
  }
  return bestId;
}
