# Repository Sync Workflow Contract

This tool-neutral contract defines the intent and safety rules for synchronizing a TaskFlow worktree. [CONVENTIONS.md](../CONVENTIONS.md) remains the canonical project policy; this file is the shared workflow source for supported adapters.

## Purpose

Fetch and prune remote references, update the selected base branch, safely clean up local branches whose upstream was deleted, and report the resulting repository state.

## Invocation

Run this workflow only after an explicit contributor request or invocation. A new task, ambient context, or the presence of stale branches must not trigger it automatically.

## Preconditions

- The current directory is a Git worktree.
- The `origin` remote exists.
- The working tree is clean before switching branches or pulling.
- The selected base branch exists locally and on `origin`.

## Ordered steps

1. Run `git fetch --prune origin`.
2. Select `main` by default, or use an explicitly selected base such as `master`.
3. Switch to the selected base and pull its latest changes from `origin`.
4. Inspect local branches for upstreams marked `[gone]`.
5. Delete only gone-upstream branches that are not the current branch, `main`, or `master`, using safe deletion: `git branch -d <branch>`.
6. Report the final repository state.

## Stop conditions

Stop before changing branches if the worktree is dirty, `origin` or the selected base is missing, fetch or pull fails, or a cleanup request would require force deletion. Never use `git branch -D` as part of this workflow; a contributor must separately and explicitly request any force deletion.

## Safety rules

- Never delete `main`, `master`, or the current branch.
- Never force-delete an unmerged branch.
- A failed safe deletion is reported and skipped for manual review.
- Do not stash, commit, discard, or resolve conflicts automatically when a stop condition occurs.

## Postconditions and reporting

Report the current branch, whether it matches the selected `origin` base, commits pulled, deleted branches, skipped branches and reasons, and remaining local branches.

## Implementation reference

The current executable implementation is [.cursor/skills/sync-repo/scripts/sync-repo.sh](../.cursor/skills/sync-repo/scripts/sync-repo.sh). The Cursor skill is an invocation adapter and must preserve this contract rather than define a divergent workflow.
