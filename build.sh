#!/bin/bash
set -e
cd "$(dirname "$0")"
node icons/build.mjs
ICONS=$(sha256sum custom_components/navstudio/frontend/icons.zip | cut -c1-10)
npx esbuild src/main.js --bundle --minify --format=iife --target=es2022 --legal-comments=inline "--define:ICONS_V=\"$ICONS\"" --outfile=custom_components/navstudio/frontend/navstudio.js
