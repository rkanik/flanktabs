# Chrome Web Store listing

Paste these fields into the Developer Dashboard. Character counts are for the current copy.

## Product details

**Name** (manifest, 9/75)

Flanktabs

**Short description** (manifest `description`, 64/132)

Pins, live bookmarks, tabs, and Spaces in one Chrome side panel.

**Category**

Productivity

**Language**

English

**Homepage URL**

https://github.com/rkanik/flanktabs

**Support URL**

https://github.com/rkanik/flanktabs/issues

**Privacy policy URL**

https://github.com/rkanik/flanktabs/blob/main/PRIVACY.md

**Mature content**

Off

## Detailed description

```
Flanktabs puts pinned sites, bookmarks, and tabs in Chrome’s side panel. You can open, organize, and switch work without leaving the current page.

Open the panel from the toolbar icon, or press Ctrl+Shift+E (Command+Shift+E on Mac).

Pins sit in a row at the top. Bookmarks stay in a tree. Open tabs stay in a list you can drag, group, and close. Search filters by title or URL, or show only live tabs or tabs playing audio.

Bookmarks can act as live tabs. Click a bookmark to open it. Click again to jump back to that tab. Close the tab freely; the bookmark stays in the sidebar.

Spaces split browsing by context. A Space links a bookmark folder to a Chrome tab group. Switch from the space bar, or open Space Navigator with Ctrl+Shift+S (Command+Shift+S on Mac). Each Space can use its own sidebar colour.

How to start
1. Install Flanktabs and open the side panel.
2. Pin a few sites you use every day.
3. Create a Space for one project or topic, then switch with the space bar.

What Flanktabs does not do
It does not read page content, inject scripts into websites, or send your bookmarks and tabs to a developer server. Settings stay in Chrome storage on your device. Named Space pins are stored in a hidden Pinned folder inside that Space’s bookmark folder, so they follow Chrome bookmark sync if you use it.

Also included
- Tab history by recent use: Ctrl+Shift+, and Ctrl+Shift+. (Command on Mac)
- Native Chrome tab groups: rename, recolor, reorder, save as a bookmark folder
- Drag and drop for pins, bookmarks, tabs, and groups
- URL drift: a pin or bookmark shows when its live tab has left the saved URL
- JSON export and import, plus import from Arc’s StorableSidebar.json
- Light and dark themes that follow the system

Free and open source.
GitHub: https://github.com/rkanik/flanktabs
Changelog: https://github.com/rkanik/flanktabs/blob/main/docs/changelog.md
```

## Key Features

- Live bookmarks - Bookmarks act as live tabs. Click to open, click again to jump back. Close tabs freely; bookmarks stay in the sidebar.

- Spaces - Isolated workspaces linking bookmark folders to tab groups. Switch from the space bar or Space Navigator (Ctrl+Shift+S). Each Space can use its own sidebar colour.

- Named Space pins - Pins for a named Space are stored in a hidden Pinned folder inside that Space's bookmark folder, so they sync with Chrome bookmarks.

- URL drift - A pin or bookmark shows when its live tab has left the saved URL. Jump back or replace the saved URL from the menu.

- Unified sidebar - Pinned favorites, bookmarks, and tabs in one vertical panel.

- Tab history - Navigate by usage order. Keyboard shortcuts: Ctrl+Shift+, and Ctrl+Shift+.

- Tab groups - Full support for Chrome's native tab groups. Drag, rename, recolor, save as bookmark folders.

- Drag and drop - Reorder pins, bookmarks, tabs, and groups. Drop tabs into folders to save them.

- Search and filter - Filter by text, live tabs, or audio. Save frequent searches. Export and import as JSON.

- Arc import - Migrate from Arc by importing pinned sites, spaces, and bookmarks from Arc's `StorableSidebar.json`.

## What's new (1.0.0)

Use this only if the dashboard asks for release notes on first publish.

```
First Flanktabs listing.
Side panel with pins, bookmarks, tabs, and Spaces.
Per-space colours, live bookmarks, tab history, and Arc import.
```

## Graphic assets

Store icon: `public/icon.png` (128x128).

Screenshot: `docs/store/screenshot-dark-light.png` (1280x800 PNG) - combined dark and light side panels with sample data.

## Privacy practices

**Single purpose**

```
Flanktabs shows pinned sites, bookmarks, and tabs in Chrome’s side panel so the user can open, organize, and switch browsing contexts in the current window.
```

**Permission justifications**

`sidePanel`

```
Required to show the Flanktabs sidebar. The toolbar action and Ctrl+Shift+E open this side panel. The panel is the product UI.
```

`bookmarks`

```
Reads the Chrome bookmarks tree to display folders and bookmarks in the sidebar. Writes bookmarks when the user creates, edits, moves, or deletes items, saves tabs as a folder, or stores named Space pins in a hidden Pinned folder. Data stays in Chrome bookmarks.
```

`tabs`

```
Lists, activates, creates, closes, and reorders tabs in the current window so the sidebar can show and control open tabs. Tab titles and URLs are used only to display and manage those tabs. They are not sent to a developer server.
```

`tabGroups`

```
Displays Chrome tab groups in the sidebar and lets the user rename, recolor, reorder, and close them. Each Space maps to a tab group with the same name so switching Spaces filters the tab list.
```

`storage`

```
Saves Spaces, pin metadata, sidebar colours, and settings in chrome.storage on the device so they persist across restarts and sync across windows. No remote server is used.
```

`favicon`

```
Shows site icons for pins, bookmarks, and tabs using Chrome’s favicon API. Icons may be cached locally for display in the sidebar.
```

**Data use**

Leave collected-data boxes unchecked if the dashboard means data sent off the device. Flanktabs handles bookmarks, tabs, pins, and settings locally. Favicon requests go to sites for icons only.

Certify all three Limited Use statements:

- Does not sell user data
- Does not use or transfer user data for unrelated purposes
- Does not use or transfer user data for creditworthiness or lending

## Permissions

The extension uses `sidePanel`, `bookmarks`, `tabs`, `tabGroups`, `storage`, and `favicon`. It does not request host access to page content.
