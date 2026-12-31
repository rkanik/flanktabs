---
created: 2026-12-31
after-version: 1.0.351
status: completed
---

# Hide the space root folder row

## Purpose

A Space title already names the bookmark folder that backs the Space. Showing that same folder as the first tree row repeats the name and adds an extra indent.

## Behaviour

- With a named Space active, the bookmark tree starts at the Space folder's children.
- The All Space still shows the full bookmark tree.
- New Folder, New Bookmark, Expand All, Sort by Name, Sort by Date, Open All Tabs, and Open All Tabs in New Window live on the Space `...` / right-click menu.
- Drop a bookmark, tab, URL, or tab group onto the empty list area or the Space title to add it into the Space folder.
- Dropping onto a visible child row still uses the usual before / into / after positions.
- An empty Space shows "No bookmarks in this space" in that drop area.

## Files

- `src/components/BookmarkTree.tsx`
- `src/components/SpaceContextMenuContent.tsx`
- `src/components/SpaceIcon.tsx`
- `src/components/SpaceRootDropSurface.tsx`
- `src/contexts/SpaceRootActionsContext.tsx`
- `src/contexts/UnifiedDndContext.tsx`
- `src/types/dragDrop.ts`
- `src/App.tsx`
