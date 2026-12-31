/** Whether a CSS colour should use light foreground (dark surface). */
export function isDarkCssColor(color: string): boolean
{
  const hex = color.trim().match(/^#([0-9a-f]{6})$/i);
  if (hex)
  {
    const h = hex[1]!;
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.55;
  }

  const rgb = color.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (rgb)
  {
    const r = parseFloat(rgb[1]!);
    const g = parseFloat(rgb[2]!);
    const b = parseFloat(rgb[3]!);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.55;
  }

  const hsl = color.match(/hsl\(\s*[\d.]+\s+[\d.]+%\s+([\d.]+)%/i);
  if (hsl) return parseFloat(hsl[1]!) < 55;

  return false;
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
  else root.style.removeProperty('--tab-accent');
  if (options.tinted) root.dataset.tint = 'on';
  else delete root.dataset.tint;
}
