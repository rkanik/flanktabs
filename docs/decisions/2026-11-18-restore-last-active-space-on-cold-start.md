# Restore Last Active Space on Cold Start

**Date:** 2026-11-18

## Problem

Active space lives in `chrome.storage.session` (`spaceWindowState_{windowId}`), so browser close/restart always resets the sidebar to "All". Users expect the last selected space to come back after restart.

A prior feature restored last space for **every new window** and was removed (`2026-01-28-remove-restore-last-active-space.md`) because Chrome's dummy tab on window create got moved into that space's group, leaving orphaned groups.

## Decision

Persist `lastActiveSpaceId` in `chrome.storage.local` on every space switch.

On `SpaceWindowStateManager.load()`, restore that id into open windows **only when session storage has no `spaceWindowState_*` keys** (true cold start after browser restart).

Mid-session new windows keep defaulting to "All" via `getState()` — the 2026-01-28 fix stays.

## Changes

- Dual-write `lastActiveSpaceId` in `saveState()`
- Cold-start seed in `load()` for currently open windows
- Docs: `docs/state-reference.md`

## Trade-offs

**Gaining:**
- Last selected space returns after browser restart

**Keeping:**
- New windows during a session still start in "All" (no orphaned-group regression)
