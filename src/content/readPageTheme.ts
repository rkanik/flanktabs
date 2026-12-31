/**
 * Read the page's own colour. Fully self-contained so
 * chrome.scripting.executeScript can serialize this function.
 * Priority: matching theme-color meta, then body background, then html.
 */
export function readPageTheme(): { background: string; accent: string; dark: boolean } | null
{
  function clamp(n: number): number
  {
    return Math.max(0, Math.min(255, Math.round(n)));
  }

  function toHex(r: number, g: number, b: number): string
  {
    const byte = (n: number) => clamp(n).toString(16).padStart(2, '0');
    return `#${byte(r)}${byte(g)}${byte(b)}`;
  }

  function luminance(r: number, g: number, b: number): number
  {
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  }

  function parseColor(input: string | null | undefined): { r: number; g: number; b: number } | null
  {
    if (!input) return null;
    const s = String(input).trim().toLowerCase();
    if (!s || s === 'transparent' || s === 'inherit' || s === 'initial' || s === 'unset')
    {
      return null;
    }

    let match = s.match(/^#([0-9a-f]{3})$/i);
    if (match)
    {
      const h = match[1]!;
      return {
        r: parseInt(h[0]! + h[0]!, 16),
        g: parseInt(h[1]! + h[1]!, 16),
        b: parseInt(h[2]! + h[2]!, 16),
      };
    }

    match = s.match(/^#([0-9a-f]{6})$/i);
    if (match)
    {
      const h = match[1]!;
      return {
        r: parseInt(h.slice(0, 2), 16),
        g: parseInt(h.slice(2, 4), 16),
        b: parseInt(h.slice(4, 6), 16),
      };
    }

    match = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/);
    if (match)
    {
      const alpha = match[4] === undefined ? 1 : parseFloat(match[4]);
      if (alpha < 0.5) return null;
      return { r: parseFloat(match[1]!), g: parseFloat(match[2]!), b: parseFloat(match[3]!) };
    }

    return null;
  }

  // Lighten dark colours and deepen light ones so the selection wash stays visible
  function accent(r: number, g: number, b: number): string
  {
    if (luminance(r, g, b) < 0.55)
    {
      return toHex(r + (255 - r) * 0.45, g + (255 - g) * 0.45, b + (255 - b) * 0.45);
    }
    return toHex(r * 0.55, g * 0.55, b * 0.55);
  }

  function pack(rgb: { r: number; g: number; b: number })
  {
    return {
      background: toHex(rgb.r, rgb.g, rgb.b),
      accent: accent(rgb.r, rgb.g, rgb.b),
      dark: luminance(rgb.r, rgb.g, rgb.b) < 0.55,
    };
  }

  // Prefer a theme-color whose media query matches (dark vs light)
  const metas = document.querySelectorAll('meta[name="theme-color"]');
  for (const meta of metas)
  {
    const media = meta.getAttribute('media');
    if (media && !window.matchMedia(media).matches) continue;
    const parsed = parseColor(meta.getAttribute('content'));
    if (parsed) return pack(parsed);
  }

  const bodyBg = document.body
    ? parseColor(getComputedStyle(document.body).backgroundColor)
    : null;
  if (bodyBg) return pack(bodyBg);

  const htmlBg = parseColor(getComputedStyle(document.documentElement).backgroundColor);
  if (htmlBg) return pack(htmlBg);

  return null;
}

export type PageTheme = NonNullable<ReturnType<typeof readPageTheme>>;
