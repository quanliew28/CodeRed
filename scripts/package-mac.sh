#!/bin/sh
# Makes the .zip and the .dmg of build/CodeRed.app, which `scripts/dev app` built: scripts/package-mac.sh OUT
set -eu
mkdir -p "$1" && out=$(cd "$1" && pwd); cd "$(dirname "$0")/.."
app=build/CodeRed.app
mkdir -p "$app/Contents/Resources"
cp LICENSE THIRD_PARTY_NOTICES.md UNICODE-LICENSE.txt "$app/Contents/Resources/"
codesign --force --sign - "$app"
ditto -c -k --keepParent "$app" "$out/CodeRed-macos-arm64.zip"
# A window with the app and the Applications folder to drag it to.
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
ditto "$app" "$work/CodeRed.app"; ln -s /Applications "$work/Applications"
# The system sometimes says it's busy, and isn't a moment later.
for n in 1 2 3 4 5; do
    hdiutil create -quiet -volname CodeRed -srcfolder "$work" -fs HFS+ -format UDZO -ov "$out/CodeRed-macos-arm64.dmg" && break
    [ "$n" = 5 ] && exit 1
    sleep 5
done
hdiutil verify -quiet "$out/CodeRed-macos-arm64.dmg"
