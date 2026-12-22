#!/bin/bash
cd "$(dirname "$0")" && npx esbuild src/main.js --bundle --minify --format=iife --target=es2022 --legal-comments=inline --outfile=custom_components/navstudio/frontend/navstudio.js
