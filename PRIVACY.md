# Privacy Policy for Flanktabs

## Data Collection

This extension does not collect, transmit, or sell personal data to the developer or any third party.

## Data the extension handles on your device

Flanktabs reads Chrome bookmarks, tab groups, and open tabs so it can display and manage them in the side panel.

It stores the following locally with Chrome storage APIs:

- Space definitions (name, icon, colour, linked bookmark folder)
- Pin metadata and, for the All Space, pinned site URLs and titles
- Sidebar colours, layout, and other settings
- Cached favicons as image data
- Session state such as the active Space, tab history, and folder expand state

Named Space pins are stored as bookmarks in a hidden Pinned folder inside that Space's bookmark folder. If you turn on Chrome sync, Chrome may sync those bookmarks. That sync is controlled by Chrome, not by Flanktabs.

This data stays on your device except for any sync you enable in Chrome.

## External requests

To show site icons, the extension may request favicons through Chrome. Those requests go to the relevant site or Chrome's favicon service. No Flanktabs account or developer server receives your bookmarks or tabs.

Import and export use files you choose on your computer. Arc import reads a `StorableSidebar.json` file you select. Those files are not uploaded by the extension.

## Changes

Updates to this policy will be posted in this repository.

## Contact

Open an issue at https://github.com/rkanik/flanktabs/issues
