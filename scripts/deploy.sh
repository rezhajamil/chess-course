#!/bin/sh
# Publishes the built app to the gh-pages branch, which GitHub Pages serves.
# Run from the project folder:  npm run deploy
set -e
npm run build
node scripts/check-offline.mjs
remote=$(git remote get-url origin)
# This repo's identity (a private GitHub address), not the global one.
name=$(git config user.name)
email=$(git config user.email)
rm -rf dist/.git
git -C dist init -q -b gh-pages
git -C dist add -A
git -C dist -c user.name="$name" -c user.email="$email" commit -qm "Deploy $(git rev-parse --short HEAD)"
git -C dist push -f "$remote" gh-pages
rm -rf dist/.git
