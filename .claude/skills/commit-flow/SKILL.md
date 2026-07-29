---
name: commit-flow
description: Use when the user asks to commit changes and open a pull request in the DE-course repo — e.g. "commit → push → PR", "закомить і запуш", "відкрий PR", "зроби мерж". Creates a branch, commits, pushes, and opens (or merges) a GitHub PR following this repo's conventions.
---

# Commit → Push → PR flow (DE-course)

Repo: `D:\work\Design Engineering\git\DE-course` (GitHub: `timgelmedov/DE-course`)

## Steps

1. `git status` — check what changed. Only stage files that belong to the current task; don't sweep up unrelated in-progress files left by other work.
2. Create a new branch off `main` with a short kebab-case name describing the change (e.g. `add-solar-calculator`, `fix-button-review-findings`). If already mid-task on a feature branch, reuse it instead of branching again.
3. `git add <specific files>` — never `git add -A` or `git add .`.
4. `git commit -m "<concise message, why not what>"`.
5. `gh` (GitHub CLI) is not on PATH by default in this environment — prefix any `gh` command with:
   `export PATH="$PATH:/c/Program Files/GitHub CLI"`
6. `git push -u origin <branch>`
7. `gh pr create --base main --head <branch> --title "..." --body "..."` — short body describing what changed and why, in the language the user is working in.
8. Only merge (`gh pr merge <branch> --merge --delete-branch`) if the user explicitly asked for a merge, not just a PR.
9. After merging, switch local back to `main` and `git pull origin main` so the working copy stays in sync for the next task.

## Gotchas hit in this repo

- If uncommitted changes exist on the wrong branch, don't discard them: `git stash push -- <files>`, switch branches, then `git stash pop`.
- One feature = one branch = one PR. Don't mix unrelated changes into the same commit/PR.
