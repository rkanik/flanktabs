#!/bin/bash
#
# Upload and publish an existing Chrome Web Store item.
#
# The Chrome Web Store API cannot create a new item. Upload the first
# Flanktabs listing in the Developer Dashboard, then use this script
# for later versions.
#
# Usage:
#   ./tools/publish-cws.sh              # build, upload, submit for review
#   ./tools/publish-cws.sh --upload-only
#   ./tools/publish-cws.sh --publish-only
#   ./tools/publish-cws.sh --status
#   ./tools/publish-cws.sh --staged     # publish after review only when you click Publish
#
# Secrets: tools/cws.env (see tools/cws.env.example)

set -euo pipefail

cd "$(dirname "$0")/.."

ENV_FILE="tools/cws.env"
MODE="all"
STAGED=false

# Parse flags. Unknown args fail so a typo does not publish by accident.
while [ $# -gt 0 ]; do
    case "$1" in
        --upload-only) MODE="upload" ;;
        --publish-only) MODE="publish" ;;
        --status) MODE="status" ;;
        --staged) STAGED=true ;;
        --help|-h)
            sed -n '2,18p' "$0"
            exit 0
            ;;
        *)
            echo "Unknown argument: $1"
            exit 1
            ;;
    esac
    shift
done

if [ ! -f "$ENV_FILE" ]; then
    echo "Missing $ENV_FILE. Copy tools/cws.env.example and fill in the values."
    exit 1
fi

# shellcheck disable=SC1090
set -a
source "$ENV_FILE"
set +a

require_var()
{
    local name="$1"
    if [ -z "${!name:-}" ]; then
        echo "Missing $name in $ENV_FILE"
        exit 1
    fi
}

require_var CWS_CLIENT_ID
require_var CWS_CLIENT_SECRET
require_var CWS_REFRESH_TOKEN
require_var CWS_PUBLISHER_ID
require_var CWS_EXTENSION_ID

json_field()
{
    local json="$1"
    local field="$2"
    python -c 'import json,sys; data=json.loads(sys.argv[1]); value=data.get(sys.argv[2], ""); print("" if value is None else value)' "$json" "$field"
}

refresh_access_token()
{
    local response
    response=$(curl -sS "https://oauth2.googleapis.com/token" \
        -d "client_id=${CWS_CLIENT_ID}" \
        -d "client_secret=${CWS_CLIENT_SECRET}" \
        -d "refresh_token=${CWS_REFRESH_TOKEN}" \
        -d "grant_type=refresh_token")

    ACCESS_TOKEN=$(json_field "$response" "access_token")
    if [ -z "$ACCESS_TOKEN" ]; then
        echo "Failed to refresh Chrome Web Store access token."
        echo "$response"
        exit 1
    fi
}

item_path()
{
    echo "publishers/${CWS_PUBLISHER_ID}/items/${CWS_EXTENSION_ID}"
}

fetch_status()
{
    curl -sS -H "Authorization: Bearer ${ACCESS_TOKEN}" \
        "https://chromewebstore.googleapis.com/v2/$(item_path):fetchStatus"
}

wait_for_upload()
{
    local attempt
    local status
    local state

    # Poll because a large zip can stay IN_PROGRESS after the upload POST returns.
    for attempt in $(seq 1 30); do
        status=$(fetch_status)
        state=$(json_field "$status" "lastAsyncUploadState")
        echo "Upload state: ${state:-unknown} (attempt ${attempt})"
        if [ "$state" = "SUCCEEDED" ]; then
            return 0
        fi
        if [ "$state" = "FAILED" ]; then
            echo "$status"
            echo "Chrome Web Store upload failed."
            exit 1
        fi
        sleep 2
    done

    echo "Timed out waiting for Chrome Web Store upload."
    exit 1
}

upload_package()
{
    local version
    local zipfile
    local response
    local state

    version=$(grep '"version"' public/manifest.json | sed 's/.*: "\([^"]*\)".*/\1/')
    zipfile="releases/flanktabs-${version}.zip"

    ./tools/build-release.sh

    if [ ! -f "$zipfile" ]; then
        echo "Missing $zipfile"
        exit 1
    fi

    echo "Uploading ${zipfile}..."
    response=$(curl -sS -X POST \
        -H "Authorization: Bearer ${ACCESS_TOKEN}" \
        -T "$zipfile" \
        "https://chromewebstore.googleapis.com/upload/v2/$(item_path):upload")

    echo "$response"
    state=$(json_field "$response" "uploadState")

    if [ "$state" = "SUCCEEDED" ]; then
        echo "Upload succeeded."
        return 0
    fi

    if [ "$state" = "IN_PROGRESS" ]; then
        wait_for_upload
        return 0
    fi

    echo "Upload did not succeed."
    exit 1
}

publish_item()
{
    local publish_type="DEFAULT_PUBLISH"
    local response

    if [ "$STAGED" = true ]; then
        publish_type="STAGED_PUBLISH"
    fi

    echo "Submitting for review (${publish_type})..."
    response=$(curl -sS -X POST \
        -H "Authorization: Bearer ${ACCESS_TOKEN}" \
        -H "Content-Type: application/json" \
        -d "{\"publishType\":\"${publish_type}\"}" \
        "https://chromewebstore.googleapis.com/v2/$(item_path):publish")

    echo "$response"
}

refresh_access_token

case "$MODE" in
    status)
        fetch_status
        echo ""
        ;;
    upload)
        upload_package
        ;;
    publish)
        publish_item
        ;;
    all)
        upload_package
        publish_item
        echo ""
        echo "Review status:"
        fetch_status
        echo ""
        echo "After the item is live, tag the release with ./tools/create-release-tag.sh --push"
        ;;
esac
