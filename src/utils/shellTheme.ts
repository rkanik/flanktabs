/** Parse #rrggbb into 0-255 channels. */
function hexToRgb(color: string): [number, number, number] | null
{
  const hex = color.trim().match(/^#([0-9a-f]{6})$/i);
  if (!hex) return null;
  const h = hex[1]!;
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function parseRgb(color: string): [number, number, number] | null
{
  const hex = hexToRgb(color);
  if (hex) return hex;

  const rgb = color.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (!rgb) return null;
  return [parseFloat(rgb[1]!), parseFloat(rgb[2]!), parseFloat(rgb[3]!)];
}

function srgbChannelToLinear(channel: number): number
{
  const s = channel / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

/** WCAG relative luminance and contrast for shell text on a chosen background. */
export class CssColorContrast
{
  static relativeLuminance(color: string): number
  {
    const rgb = parseRgb(color);
    if (!rgb) return 0;
    const [r, g, b] = rgb;
    return (
      0.2126 * srgbChannelToLinear(r) +
      0.7152 * srgbChannelToLinear(g) +
      0.0722 * srgbChannelToLinear(b)
    );
  }

  static contrastRatio(foreground: string, background: string): number
  {
    const l1 = this.relativeLuminance(foreground);
    const l2 = this.relativeLuminance(background);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  /** True when light text beats dark text on this background. */
  static prefersLightForeground(background: string): boolean
  {
    const vsWhite = this.contrastRatio('#ffffff', background);
    const vsBlack = this.contrastRatio('#000000', background);
    return vsWhite >= vsBlack;
  }

  /** Mix `color` toward white or black until it reaches `minRatio` against `background`. */
  static ensureContrast(color: string, background: string, minRatio: number): string
  {
    const rgb = parseRgb(color);
    if (!rgb) return color;
    if (this.contrastRatio(color, background) >= minRatio) return color;

    const towardWhite = this.prefersLightForeground(background);
    let [r, g, b] = rgb;
    // Step toward white or black until the accent is readable on the shell
    for (let step = 0; step < 8; step++)
    {
      r = towardWhite ? r + (255 - r) * 0.25 : r * 0.75;
      g = towardWhite ? g + (255 - g) * 0.25 : g * 0.75;
      b = towardWhite ? b + (255 - b) * 0.25 : b * 0.75;
      const next = rgbToHex(r, g, b);
      if (this.contrastRatio(next, background) >= minRatio) return next;
    }
    return towardWhite ? '#ffffff' : '#000000';
  }
}

function rgbToHex(r: number, g: number, b: number): string
{
  const toByte = (n: number) => Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

/** Whether a CSS colour should use light foreground (dark surface). */
export function isDarkCssColor(color: string): boolean
{
  const hsl = color.match(/hsl\(\s*[\d.]+\s+[\d.]+%\s+([\d.]+)%/i);
  if (hsl && !parseRgb(color)) return parseFloat(hsl[1]!) < 55;
  return CssColorContrast.prefersLightForeground(color);
}

export function prefersOsDark(): boolean
{
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/** Drive Tailwind `dark` class and shell vars on the document (covers portaled menus). */
export function applyDocumentTheme(options: {
  dark: boolean;
  shellBase: string;
  accent?: string;
  tinted: boolean;
}): void
{
  const root = document.documentElement;
  root.classList.toggle('dark', options.dark);
  root.style.setProperty('--shell-base', options.shellBase);
  if (options.accent) root.style.setProperty('--tab-accent', options.accent);
  else root.style.setProperty('--tab-accent', '#2dd4bf');
  delete root.dataset.tint;
}
