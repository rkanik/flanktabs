---
created: 2026-12-06
after-version: 1.0.344
status: completed
---

# Page-matched sidebar colour

## Purpose

Drive the sidebar shell from the active page’s own colour, and flip foreground (text, icons, dividers, action hovers) so it stays readable. Favicon sampling alone paints the wrong colour when the icon and the page disagree.

### Target persona

Users who want the main sidebar to follow the site they are looking at, including theme changes inside that site.

## Behaviour

### Colour source (priority)

1. `meta[name="theme-color"]` whose `media` query matches (if any)
2. Computed `body` background, then `html` background (skip transparent)
3. Favicon sample when the page cannot be read (`chrome://`, inject failure, no solid colour)

The shell uses that colour directly (not a weak mix). Toolbar, pinned bar, and space bar stay the same solid colour. Menus and dialogs keep frosted glass.

### Live updates

A content script watches theme-color, `class`, and inline style on `html` / `body`, and the OS colour scheme. Changes are debounced and sent to the background, which caches them per tab and tells the side panel. Tab activate and load-complete also probe once via `chrome.scripting.executeScript` if the content script has not reported yet.

### Foreground

Tailwind `darkMode` is `class`. The side panel sets `dark` on `<html>` from the shell colour’s luminance (or the OS scheme when there is no page colour and no solid hex). Space Navigator follows the OS scheme only.

Selected and active rows use `--tab-accent` (a lightened or deepened form of the page colour) when tint is on. Otherwise they stay the default blue.

### Solid background

A global or per-space hex still wins. Tint is off. The `dark` class follows that hex so text stays readable. Glass chrome still uses the same hex.

### Permissions

- `scripting`
- `host_permissions`: `http://*/*`, `https://*/*`
- Content script `themeColorBridge.js` on http(s), `document_idle` (bundled as one script)

Host access is used only to read theme-color and the page background for sidebar tinting. No page content is stored or sent off the device.

Storage key stays `sidebar-active-tab-tint` (default on).

## Out of scope

- Screenshot / pixel sampling of the viewport
- Liquid Glass lens
- Rewriting every hardcoded blue outside the selected/active row
- Blending tint on top of a user solid hex

## Files

- `src/content/readPageTheme.ts`
- `src/content/themeColorBridge.ts`
- `src/utils/shellTheme.ts`
- `src/hooks/useActiveTabTint.ts`
- `src/background.ts`, `src/utils/spaceMessages.ts`
- `src/App.tsx`, `src/index.css`, `src/navigator.tsx`
- `src/components/TreeRow.tsx`, `Toolbar.tsx`, `PinnedBar.tsx`, `SpaceBar.tsx`, `Dialog.tsx`
- `public/manifest.json`, `vite.config.ts`, `tailwind.config.js`
