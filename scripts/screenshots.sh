#!/bin/sh
# Takes the README's and the website's pictures again, on a Mac: scripts/screenshots.sh PROGRAM [OUT]
# ONLY="git find" takes just those.
# The project, its history, the person in it and the home folder are made up here, so nothing of
# whoever runs this is in them. Needs git, clangd and cc.
set -eu
program=$(cd "$(dirname "$1")" && pwd)/$(basename "$1"); out=${2:-docs/images}; mkdir -p "$out"; out=$(cd "$out" && pwd)
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
export HOME="$t/me" ZDOTDIR="$t/me" SHELL=/bin/zsh GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL="$t/me/.gitconfig"
mkdir -p "$HOME" "$t/words/src" "$t/words/.vscode"
printf '[user]\n\tname = Robin\n\temail = robin@example.com\n[init]\n\tdefaultBranch = main\n[core]\n\tpager = cat\n' > "$HOME/.gitconfig"
printf "PROMPT='words %%%% '\nunsetopt PROMPT_SP\n" > "$HOME/.zshrc"
w="$t/words"; cd "$w"
commit() { git add -A; GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -qm "$2"; }
git init -q
cat > README.md <<'X'
# Words

Counts **words** in a text.

- `src/main.rs` in Rust
- `src/count.c` in C

| Text | Words |
|---|---|
| red code red blood | 4 |
X
cat > src/main.rs <<'X'
use std::collections::HashMap;

/// Counts how often each word appears.
fn count(text: &str) -> HashMap<&str, usize> {
    let mut seen = HashMap::new();
    for word in text.split_whitespace() {
        *seen.entry(word).or_insert(0) += 1;
    }
    seen
}

fn main() {
    let text = "red code red blood";
    for (word, n) in count(text) {
        println!("{word}: {n}");
    }
}
X
commit '2026-12-28T10:00:00' 'Count words in Rust'
cat > src/count.c <<'X'
#include <stdio.h>

/* How many words there are in s. */
static int count_words(const char *s) {
    int n = 0;
    for (int in_word = 0; *s; s++) {
        int letter = *s != 32;
        n += letter && !in_word;
        in_word = letter;
    }
    return n;
}

int main(void) {
    const char *text = "red code red blood";
    printf("%d\n", count_words(text));
    return 0;
}
X
commit '2026-12-29T10:00:00' 'Count them in C too'
cat > .vscode/tasks.json <<'X'
{
  "version": "2.0.0",
  "tasks": [
    { "label": "build", "type": "shell", "command": "cc -Wall -c src/count.c -o /dev/null", "group": { "kind": "build", "isDefault": true }, "problemMatcher": "$gcc" }
  ]
}
X
commit '2026-12-30T10:00:00' 'Add a build task'
git checkout -qb longest
n=0
# shot NAME SIZE SETTINGS SETTLE KEYS FILE...
shot() {
    [ -z "${ONLY:-}" ] || case " $ONLY " in *" $1 "*) ;; *) return 0 ;; esac
    name=$1 size=$2 more=$3 settle=$4 keys=$5; shift 5; n=$((n + 1)); h="$t/h$n"; mkdir -p "$h"
    printf '{ "security.workspace.trust.enabled": false, "workbench.startupEditor": "none", "workbench.secondarySideBar.defaultVisibility": "hidden"%s }' "$more" > "$h/settings.json"
    CODERED_HOME="$h" "$program" --shot "$out/$name.png" --size "$size" --settle "$settle" --keys "$keys" "$@"
    echo "$name"
}
clangd=', "codered.languageServers": { "c": ["clangd", "--log=error"] }'
shot palette 1100x700 '' 500 'cmd+shift+p =line' "$w" src/main.rs
shot editor 1100x700 '' 500 '' "$w" src/main.rs
shot find 1100x700 '' 500 'alt+cmd+f =word enter' "$w" src/main.rs
shot split 1100x700 '' 500 'cmd+\ cmd+1 shift+cmd+[' "$w" src/main.rs src/count.c
shot preview 1100x700 '' 500 'cmd+k v' "$w" README.md
shot welcome 1100x700 ', "workbench.startupEditor": "welcomePage"' 500 ''
sed -i '' 's/count_words(text)/count_words(txt)/' src/count.c
shot servers 1100x700 "$clangd" 4000 'cmd+down up up up cmd+right left left left left left left cmd+k cmd+i' "$w" src/count.c
shot tasks 1300x720 '' 4000 'shift+cmd+b' "$w" src/count.c
sed -i '' 's/return n;/return total;/; s/int letter = \*s != 32;/char *letter = *s != 32;/' src/count.c
shot problems 1100x640 "$clangd" 4000 'shift+cmd+m' "$w" src/count.c
git checkout -q src/count.c
python3 - <<'X'
p='src/main.rs'; s=open(p).read()
s=s.replace('''    for (word, n) in count(text) {
        println!("{word}: {n}");
    }''','''    let mut all: Vec<_> = count(text).into_iter().collect();
    all.sort_by(|a, b| b.1.cmp(&a.1));
    for (word, n) in all {
        println!("{n} {word}");
    }''')
open(p,'w').write(s)
p='README.md'; s=open(p).read().replace('in a text.','in a text, most used first.'); open(p,'w').write(s)
X
echo 'target/' > .gitignore; git add README.md
shot git 1300x640 '' 3000 'cmd+shift+p =openchanges enter ctrl+shift+g' "$w" src/main.rs
shot terminal 1300x720 '' 3000 'ctrl+` =git space =status space =-sb enter =git space =log space =--oneline enter' "$w" src/main.rs
