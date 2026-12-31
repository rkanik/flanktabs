export type LayoutDensity = 'compact' | 'relaxed';

export interface LayoutTokens
{
  BASE_PADDING_LEFT: number;
  INDENT_STEP: number;
  CHEVRON_WIDTH: number;
  ICON_WIDTH: number;
  GAP: number;
  /** Tailwind height class for tree rows. */
  ROW_HEIGHT_CLASS: 'h-7' | 'h-8';
  /** Outer list padding class. */
  LIST_PADDING_CLASS: 'p-2' | 'p-3';
}

export const LAYOUT_BY_DENSITY: Record<LayoutDensity, LayoutTokens> = {
  compact: {
    BASE_PADDING_LEFT: 8,
    INDENT_STEP: 16,
    CHEVRON_WIDTH: 26,
    ICON_WIDTH: 20,
    GAP: 6,
    ROW_HEIGHT_CLASS: 'h-7',
    LIST_PADDING_CLASS: 'p-2',
  },
  relaxed: {
    BASE_PADDING_LEFT: 12,
    INDENT_STEP: 18,
    CHEVRON_WIDTH: 28,
    ICON_WIDTH: 22,
    GAP: 8,
    ROW_HEIGHT_CLASS: 'h-8',
    LIST_PADDING_CLASS: 'p-3',
  },
};

/** Default compact tokens (backward-compatible alias). */
export const LAYOUT = LAYOUT_BY_DENSITY.compact;

export const getIndentPadding = (
  depth: number,
  density: LayoutDensity = 'compact'
): number =>
{
  const layout = LAYOUT_BY_DENSITY[density];
  return layout.BASE_PADDING_LEFT + depth * layout.INDENT_STEP;
};

export const getIndentStyle = (
  depth: number,
  density: LayoutDensity = 'compact'
): React.CSSProperties => ({
  paddingLeft: `${getIndentPadding(depth, density)}px`,
});
