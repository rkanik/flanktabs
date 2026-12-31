---
created: 2026-12-31
after-version: 1.0.351
status: completed
---

# Shadcn sidebar restyle, space palette, drop page tint

## Purpose

Give the side panel a darker rounded look (search pill, pin tiles, space dock), move chrome onto shadcn primitives, stop matching the active page colour, and let each Space pick a sidebar background from a palette on the space menu.

### Target persona

Users who want a calmer sidebar that they colour per Space, without page-tint jumps.

## Behaviour

### Layout

- Top row: always-on pill search (`Search tabs and bookmarks`) and a gear button.
- History, audio tabs, show-active-tab, and live-tab filter live in the gear menu. Keyboard shortcuts stay.
- Pins render as rounded square tiles.
- Tree rows: hover fill, active row with a left teal bar.
- Space bar is a rounded dock. `All` is a label. Active space uses a rounded square.

### Background

- Default shell is charcoal (`#0d1117`) with light text.
- Space menu (`...` or right-click) shows a swatch palette. Click applies at once.
- Palette includes near-black neutrals (Black, Ink, Charcoal, Graphite, Midnight) and two dark shades per hue (Deep 950, then the previous 900/800).
- Named Spaces store `bgColor`. All stores `sidebar-all-bg-color`.
- Default swatch clears the stored colour.
- Missing colour uses the charcoal default.
- `dark` on `<html>` follows the resolved hex luminance so text stays readable.
- Settings Appearance and Edit Space no longer pick a global or follow-global background.

### Removed

- Page / favicon tint (`sidebar-active-tab-tint`)
- Global `sidebar-bg-color` and `followGlobalBg`
- Content script, `scripting`, and host permissions used only to read page colour

### Migration

On first load after this change:

1. Keep a Space `bgColor` when it was a valid override (`followGlobalBg === false`).
2. Else copy a valid old global hex onto that Space.
3. Copy the same global hex onto All if All has no colour yet.
4. Delete `followGlobalBg`, `sidebar-bg-color`, and `sidebar-active-tab-tint`.

## Out of scope

- Custom hex field on the space menu
- Space Navigator visual rewrite
- Changing Space icon colour from the space menu

## Files

- `src/components/ui/*`, `src/lib/utils.ts`, `components.json`
- `src/index.css`, `tailwind.config.js`, `vite.config.ts`, `tsconfig.json`
- `src/App.tsx`, `Toolbar.tsx`, `TreeRow.tsx`, `PinnedBar.tsx`, `PinnedIcon.tsx`, `SpaceBar.tsx`, `SpaceIcon.tsx`, `SectionHeader.tsx`
- `src/components/Dialog.tsx`, `QuickDismissDialog.tsx`, `SettingsDialog.tsx`, `menu/*`
- `src/components/SpaceContextMenuContent.tsx`, `SpaceBgPalette.tsx`, `GearMenuActions.tsx`
- `src/utils/sidebarBackground.ts`, `src/utils/spaceMessages.ts`, `src/contexts/SpacesContext.tsx`
- `src/background.ts`, `public/manifest.json`
- `docs/state-reference.md`, `docs/chrome-web-store-info.md`
