#!/bin/sh
# Builds what runs extensions into OUT: scripts/exthost.sh OUT. Needs git, Bun and the network.
# VS Code's source is fetched by its commit, which also proves it's the right one.
set -eu
commit=2b340e82846db589c2575b1aee8aa9edb49c1479
mkdir -p "$1" && out=$(cd "$1" && pwd); cd "$(dirname "$0")/.."
tree=${CODERED_EXTHOST_TREE:-build/exthost-tree}; mkdir -p "$tree" && tree=$(cd "$tree" && pwd)
if [ "$(git -C "$tree" rev-parse -q --verify HEAD 2>/dev/null)" != "$commit" ] || [ "$(git -C "$tree" rev-parse --show-toplevel)" != "$(cd "$tree" && pwd -P)" ]; then
    git -C "$tree" init -q; git -C "$tree" sparse-checkout set --no-cone '/src/vs/' '/src/typings/' '/LICENSE.txt' '!/src/vs/**/test/'
    git -C "$tree" fetch -q --depth 1 --filter=blob:none https://github.com/microsoft/vscode.git "$commit"
    git -C "$tree" -c advice.detachedHead=false checkout -q FETCH_HEAD
fi
mkdir -p "$tree/src/vs/codered"; cp exthost/src/*.ts "$tree/src/vs/codered/"
cp exthost/package.json exthost/bun.lock "$tree/"
(cd "$tree" && bun install --frozen-lockfile --silent)
rm -rf "$out"/*.js "$out"/*.txt "$out"/*.ttf "$out/rg"
bun exthost/build.ts "$tree" "$out"
