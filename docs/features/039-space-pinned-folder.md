---
created: 2026-12-31
after-version: 1.0.352
status: completed
---

# Space Pinned folder

## Purpose

Store each named Space's pinned sites as Chrome bookmarks in a `Pinned` folder inside that Space's bookmark folder. Show those bookmarks in the top pin bar. Hide the `Pinned` folder from the Space tree.

Pinned URLs then survive extension uninstall and Chrome bookmark sync. The All Space keeps the existing global `pinnedSites` list, because All has no Space folder.

## Behaviour

- Named Space: ensure a child folder titled `Pinned` under the Space bookmark folder.
- Pin bar for that Space lists direct URL children of `Pinned`, in folder order.
- Nested folders inside `Pinned` stay hidden and are not shown as pin icons.
- The Space bookmark tree hides the `Pinned` folder.
- Pin a tab: create a bookmark copy in `Pinned`.
- Pin a bookmark: copy that bookmark into `Pinned`. Original stays in the Space tree.
- Unpin: delete the `Pinned` copy. Undo recreates that copy. Original tree bookmark stays.
- Reorder pins: move bookmarks inside `Pinned`.
- Custom icon, colour, and emoji stay in `chrome.storage.local` keyed by bookmark id. Favicon can be fetched again.
- All Space, and Spaces turned off: pin bar still uses the global `pinnedSites` list.
- First run after this change: if a named Space is active, copy existing `pinnedSites` into that Space's `Pinned` folder, then clear the global list. If All is active, leave global pins on All until the user later opens a named Space.

## Out of scope

- Arc import mapping
- Nested pin folders
- Storing custom icons inside bookmark titles or URLs

## Files

- `src/utils/spacePinnedFolder.ts`
- `src/hooks/useActivePinnedSites.ts`
- `src/actions/unpinSpaceBookmarkAction.ts`
- `src/components/PinnedBar.tsx`
- `src/components/BookmarkTree.tsx`
- `src/App.tsx`
