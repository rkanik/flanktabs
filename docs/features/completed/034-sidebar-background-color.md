---
created: 2026-11-18
after-version: 1.0.344
status: completed
---

# Sidebar Background Color (Global + Per-Space)

## Purpose

Let users pick an exact sidebar background colour globally, with an optional per-space override. Chrome does not expose profile/theme colours to extensions, so a colour picker is used instead.

### Target persona

Users who want a custom sidebar background that can differ per Space.

## Behaviour

### Global (Settings → Appearance)

- Colour picker for sidebar background
- Reset clears to default neutral (`bg-white` / `dark:bg-gray-900`)
- Storage: `sidebar-bg-color` (hex string, empty = default)

### Per Space (Edit Space)

- Checkbox **Follow global background colour** (default on) — disables the picker
- When unchecked, colour picker sets this Space’s override hex
- Unchecking seeds the picker from the global colour (or a dark fallback)

Fields on `Space`:
- `followGlobalBg?: boolean` — missing/true = follow global
- `bgColor?: string` — hex when not following

### Resolve order (`resolveSidebarBgColor`)

1. Active space is not All and `followGlobalBg === false` and `bgColor` is valid hex → use it
2. Else if global `sidebar-bg-color` is valid hex → use it
3. Else → default Tailwind neutral

## Out of scope

- Reading Chrome profile / theme / frame colours (no Chromium API)
- Intensity / tint blending from Space icon colour (removed)

## Files

- `src/components/SidebarBgColorControl.tsx`
- `src/utils/spaceMessages.ts` — `followGlobalBg`, `bgColor`, `SIDEBAR_BG_COLOR_KEY`
- `src/utils/groupColors.ts` — `resolveSidebarBgColor`
- `src/App.tsx`, `SettingsDialog.tsx`, `SpaceEditDialog.tsx`, `SpaceDialogs.tsx`
- `docs/state-reference.md`
