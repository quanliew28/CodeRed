#!/bin/sh
# Publishes the version in app/package.blood on GitHub, unless it has been already. Run by CI on
# `main` once the builds have passed: scripts/publish.sh COMMIT DIST. Needs `gh` and GH_TOKEN.
# DRY=1 only says what it would do.
set -eu
commit=$1 dist=$2
version=$(sed -n 's/^ *version: "\(.*\)".*/\1/p' app/package.blood | head -1)
echo "$version" | grep -Eqx '[0-9]+\.[0-9]+\.[0-9]+' || { echo "No version in app/package.blood"; exit 1; }
# The program and the Mac's bundle have to say the same.
grep -qF "\"CodeRed $version\\n\"" app/src/main.blood || { echo "app/src/main.blood has another version than $version"; exit 1; }
grep -qF "<key>CFBundleShortVersionString</key><string>$version</string>" scripts/Info.plist || { echo "scripts/Info.plist has another version than $version"; exit 1; }
tag="v$version"
# A list that can't be had is an error, and not the same as one without this version.
known=$(gh release list --limit 200 --json tagName,isDraft -q '.[]|[.tagName,.isDraft]|@tsv')
state=$(printf '%s\n' "$known" | awk -v t="$tag" '$1 == t { print $2; exit }')
if [ "$state" = false ]; then echo "$tag is out already"; exit 0; fi
if [ "$state" = true ]; then echo "$tag is a draft already; publish or delete it by hand"; exit 1; fi
for f in CodeRed-macos-arm64.zip codered-linux-x64.tar.gz codered-linux-arm64.tar.gz; do
    [ -s "$dist/$f" ] || { echo "$f is missing"; exit 1; }
done
(cd "$dist" && sha256sum CodeRed-macos-arm64.zip codered-linux-x64.tar.gz codered-linux-arm64.tar.gz > SHA256SUMS.txt && cat SHA256SUMS.txt)
set -- --target "$commit" --title "CodeRed $version"
# Everything before 1.0.0 is a preview.
case "$version" in 0.*) set -- "$@" --prerelease ;; esac
if [ -f "docs/releases/$tag.md" ]; then set -- "$@" --notes-file "docs/releases/$tag.md"; else set -- "$@" --generate-notes; fi
if [ -n "${DRY:-}" ]; then echo "would run: gh release create $tag $*"; exit 0; fi
gh release create "$tag" "$@" "$dist/CodeRed-macos-arm64.zip" "$dist/codered-linux-x64.tar.gz" "$dist/codered-linux-arm64.tar.gz" "$dist/SHA256SUMS.txt"
