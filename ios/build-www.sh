#!/usr/bin/env bash
# Copies only the app's own files into ios/www (the folder Capacitor bundles into the iPhone app).
# The website repo has many non-app folders (guides, marketing, tests, server...) that must NOT ship inside the app.
set -e
cd "$(dirname "$0")"
rm -rf www && mkdir -p www
cp ../index.html ../manifest.webmanifest ../privacy.html ../terms.html www/
cp -R ../css ../js ../icons www/
# sw.js is left out on purpose: the app's files are inside the app, so no offline cache is needed there.
echo "ios/www ready: $(find www -type f | wc -l) files"
