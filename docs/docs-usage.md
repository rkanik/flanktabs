# How the Docs Files Are Used

## changelog.ts (`src/data/changelog.ts`)

Shows users what changed after an extension upgrade, displayed inside the extension itself.

- **Data**: `CHANGELOG` is a `Record<string, string[]>` mapping version numbers to lists of user-facing feature descriptions. Versions with only bug fixes are simply omitted - no entry means no dialog for that upgrade.
- **Runtime**: On launch, `getWhatsNewSince(lastSeenVersion)` collects all feature items from versions newer than the user's last seen version. `WhatsNewDialog` (`src/components/WhatsNewDialog.tsx`) renders them as a flat bullet list. Shown automatically on first open after an upgrade with new features, and available from the config menu's "What's New" item.
- **To add entries**: When releasing a version with notable features, add a new key to `CHANGELOG` with the new version number and a list of short feature strings.
