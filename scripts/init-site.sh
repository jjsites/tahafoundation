#!/usr/bin/env bash
# Run once after copying this template for a new site.
# Adds .claude/ and todo.md to .gitignore and untracks them from git,
# so the template carries them but downstream sites don't commit them.

set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -d .git ]; then
  echo "error: not a git repo (run \`git init\` first)" >&2
  exit 1
fi

touch .gitignore

add_ignore() {
  local pattern="$1"
  if ! grep -Fxq "$pattern" .gitignore; then
    echo "$pattern" >> .gitignore
    echo "added '$pattern' to .gitignore"
  else
    echo "'$pattern' already in .gitignore"
  fi
}

add_ignore ".claude/"
add_ignore "todo.md"
add_ignore "scripts/init-site.sh"

untrack() {
  local path="$1"
  if git ls-files --error-unmatch "$path" >/dev/null 2>&1; then
    git rm -r --cached --quiet "$path"
    echo "untracked '$path'"
  else
    echo "'$path' not tracked, skipping"
  fi
}

untrack ".claude"
untrack "todo.md"
untrack "scripts/init-site.sh"

echo
echo "done. review with 'git status' and commit when ready."
