#!/bin/sh
set -eu
cd "$(git rev-parse --show-toplevel)"
repo=Aks-Dmv/notgta67
src=$(git rev-parse HEAD)
clean(){
  test "$src" = "$(git rev-parse HEAD)" && test -z "$(git status --porcelain)" || {
    echo "Use a clean, committed checkout" >&2
    exit 1
  }
}
clean
git fetch origin main gh-pages
test "$src" = "$(git rev-parse origin/main)"
parent=$(git rev-parse origin/gh-pages)
npm run gate
clean
tree=$(node e2e/tree.mjs)
commit=$(git commit-tree "$tree" -p "$parent" -m "Release $src")
git push origin "$commit:refs/heads/candidate-$commit"
gh api "repos/$repo/statuses/$commit" -f state=success -f context=game/acceptance \
  -f description="Local lint, build, unit and browser checks passed for $src" --silent
test "$src" = "$(git ls-remote origin refs/heads/main | cut -f1)"
git push origin "$commit:refs/heads/gh-pages"
git push origin --delete "candidate-$commit"
echo "Pages commit $commit. Run npm run verify after publishing."
