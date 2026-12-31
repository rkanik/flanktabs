# Tools

## update-version.sh

- Updates version in `package.json` and `manifest.json`. Version format: `{major}.{minor}.{build_number}` where build_number is the git commit count of source-code-only commits. 

## build-release.sh

Runs a one-shot production build (`npm run build:release`) and packages `dist/` as a zip for Chrome Web Store submission. Output goes to `releases/`. Uses `zip` when available, otherwise Python.

## publish-cws.sh

Uploads a new zip to an existing Chrome Web Store item and submits it for review. The API cannot create the first listing. Copy `tools/cws.env.example` to `tools/cws.env` and fill in the OAuth values first.

```bash
./tools/publish-cws.sh              # build, upload, submit for review
./tools/publish-cws.sh --status
./tools/publish-cws.sh --upload-only
./tools/publish-cws.sh --staged     # hold publishing until you click Publish after review
```

## create-release-tag.sh

Creates a local git tag with format `release-{version}` from `package.json`.

## start-test-chrome.sh

Launches Chrome with a fresh test profile. Useful for testing the extension in isolation.

## extract-arc-icons.py

Extracts individual icon images from the Arc Browser icon picker screenshot. Used for the Arc icon picker feature (029).

## prepare-release-instructions.md

Step-by-step instructions for Claude to follow when preparing a release — version bump, changelog generation, link updates, and verification.
