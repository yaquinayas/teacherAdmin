#!/bin/sh
set -eu

: "${VITE_ACTIVITY_API_BASE_URL:?VITE_ACTIVITY_API_BASE_URL is required}"
: "${VITE_AUTH_API_BASE_URL:?VITE_AUTH_API_BASE_URL is required}"

config=$(jq -cn \
    --arg activity "$VITE_ACTIVITY_API_BASE_URL" \
    --arg auth "$VITE_AUTH_API_BASE_URL" \
    --arg permissions "${VITE_ADMIN_PERMISSION_IDS:-activitytracking.admin}" \
    '{VITE_ACTIVITY_API_BASE_URL: $activity, VITE_AUTH_API_BASE_URL: $auth, VITE_ADMIN_PERMISSION_IDS: $permissions}')

printf 'window.__APP_CONFIG__ = %s;\n' "$config" > /usr/share/nginx/html/runtime-config.js
