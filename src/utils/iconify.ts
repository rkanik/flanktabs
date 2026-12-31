// Local Lucide icon catalog. Picker and space icons used to load each glyph
// from the Iconify CDN; that API rate-limits bursts of SVG requests, so the
// extension now reads the same Lucide set from lucide-react.

import dynamicIconImports from 'lucide-react/dynamicIconImports';
import { iconNames } from 'lucide-react/dynamic';

type IconNode = [elementName: string, attrs: Record<string, string>][];
type LucideIconLoader = () => Promise<{ __iconNode: IconNode }>;

const DEFAULT_ICON_COLOR = '#6b7280';

// Escape a value before it goes into an SVG attribute
function escapeXml(value: string): string
{
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

// Turn a Lucide icon node into a standalone SVG string
function iconNodeToSvg(iconNode: IconNode, color: string): string
{
  const children: string[] = [];

  // Each node is one SVG primitive (path, circle, line, ...)
  for (const [tag, attrs] of iconNode)
  {
    const parts: string[] = [];
    for (const [key, value] of Object.entries(attrs))
    {
      // React key is not an SVG attribute
      if (key === 'key')
      {
        continue;
      }
      parts.push(`${key}="${escapeXml(value)}"`);
    }
    children.push(`<${tag} ${parts.join(' ')} />`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${escapeXml(color)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${children.join('')}</svg>`;
}

/** Lucide names and icon-node loading for the picker, space bar, and pin favicons. */
export class LucideIconCatalog
{
  private readonly loaders: Record<string, LucideIconLoader>;
  private readonly pickerNames: string[];
  private readonly nodeCache = new Map<string, IconNode>();

  constructor()
  {
    this.loaders = dynamicIconImports as Record<string, LucideIconLoader>;
    this.pickerNames = [...iconNames].sort();
  }

  /** Sorted kebab-case names shown in the icon picker, including Lucide aliases. */
  names(): readonly string[]
  {
    return this.pickerNames;
  }

  /** True when lucide-react can render this stored name. */
  has(name: string): boolean
  {
    return name in this.loaders;
  }

  /** Load the Lucide drawing commands for one icon name. */
  async iconNode(name: string): Promise<IconNode | undefined>
  {
    const cached = this.nodeCache.get(name);
    if (cached)
    {
      return cached;
    }

    const loader = this.loaders[name];
    if (!loader)
    {
      return undefined;
    }

    try
    {
      const loaded = await loader();
      this.nodeCache.set(name, loaded.__iconNode);
      return loaded.__iconNode;
    }
    catch (error)
    {
      console.warn(`Failed to load icon "${name}":`, error);
      return undefined;
    }
  }

  /** Build a recoloured SVG data URL for a pinned-site favicon. */
  async toDataUrl(name: string, color: string = DEFAULT_ICON_COLOR): Promise<string | undefined>
  {
    const iconNode = await this.iconNode(name);
    if (!iconNode)
    {
      return undefined;
    }

    const svg = iconNodeToSvg(iconNode, color);
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
}

export const lucideIconCatalog = new LucideIconCatalog();

// Result type for icon fetching
export interface IconFetchResult
{
  icons: string[];
  error: string | null;
}

// Fetch icon SVG from the local Lucide set and convert to data URL with color
export async function iconToDataUrl(
  iconName: string,
  color: string = DEFAULT_ICON_COLOR
): Promise<string | undefined>
{
  return lucideIconCatalog.toDataUrl(iconName, color);
}

// Shared icon cache for multiple components
let cachedResult: IconFetchResult | null = null;

export async function getIconNames(): Promise<IconFetchResult>
{
  if (cachedResult)
  {
    return cachedResult;
  }

  cachedResult = { icons: [...lucideIconCatalog.names()], error: null };
  return cachedResult;
}
