---
created: 2026-12-06
after-version: 1.0.344
status: completed
---

# Modern Sidebar Look (Active-Tab Tint + Glass + Relaxed Density)

## Purpose

Page colour matching (feature 036) supersedes favicon-only tint for the shell colour. This doc still covers glass-on-menus, layout density, and the settings keys.

### Target persona

Users who want a stylish, minimal sidebar that reacts to the current tab, while keeping dense Arc-like layout as the default.

## Behaviour

### Active-tab tint (Settings → Appearance)

- When enabled and no solid sidebar background is resolved (global or per-space hex), the shell soft-tints from the active tab favicon.
- Colour comes from Chrome’s `_favicon` cache (`getFaviconUrl`), sampled on a small canvas. Prefer a vibrant hue bucket when the icon has colour; near-grey icons use a soft average / slate wash.
- Stronger `color-mix` wash; toolbar / pinned / space bar glass uses the same `--shell-base` / `--tab-tint` so chrome does not paint a separate grey slab.
- Transition on colour change (~0.35s).
- No usable favicon (chrome://, default globe, load fail) → clear tint, fall back to neutral.
- When a solid hex background is resolved, tint is skipped (solid wins); `--shell-base` is set to that hex so glass still matches.

Storage: `sidebar-active-tab-tint` (boolean, default `true`).

### Glass chrome

- Toolbar, Space bar, and floating menus use a light frosted material (`backdrop-filter` + translucent fill + thin inner stroke).
- No Liquid Glass SVG lens (out of scope).
- Always on when this feature ships (no separate toggle).

### Layout density (Settings → Appearance)

- `compact` (default): current spacing (`h-7` rows, existing `LAYOUT` tokens).
- `relaxed`: taller rows (`h-8`), larger indent/padding/gaps.

Storage: `sidebar-layout-density` (`'compact' | 'relaxed'`, default `'compact'`).

## Out of scope

- Full Opentune token / type system
- Liquid Glass displacement lens
- Mesh / multi-cell artwork backdrop
- New fonts
- Tint blending on top of user solid hex backgrounds

## Files

- `src/utils/faviconColor.ts`
- `src/hooks/useActiveTabTint.ts`
- `src/utils/indent.ts` — density layouts
- `src/contexts/LayoutDensityContext.tsx`
- `src/index.css` — glass + tint transition helpers
- `src/App.tsx`, `SettingsDialog.tsx`, `TreeRow.tsx`, `Toolbar.tsx`, `SpaceBar.tsx`, `menu/MenuBase.tsx`
- `docs/state-reference.md`
