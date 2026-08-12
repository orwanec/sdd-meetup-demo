---
name: sync-repo
description: Safely synchronize this Git repository with origin by fetching and pruning, updating the selected base branch, and cleaning local branches whose upstream was deleted. Use only when the contributor explicitly asks to sync, pull latest changes, update the repo, or clean stale branches.
---

# Sync Repository

Use this skill only for an explicit repository-sync request. Do not invoke it from ambient context, merely because a new task is starting, or because stale branches are visible.

Follow the canonical policy in [`CONVENTIONS.md`](../../../CONVENTIONS.md): respect approval gates, use test-first validation for behavior changes, and keep this repository operation focused and reviewable.

## Workflow

1. Read the shared contract at [`workflows/sync-repo.md`](../../../workflows/sync-repo.md).
2. Verify the worktree is clean and that `origin` exists before changing branches.
3. Run the executable implementation from the repository root:

   ```bash
   bash .cursor/skills/sync-repo/scripts/sync-repo.sh
   ```

4. Use `--dry-run` to preview gone-upstream branch cleanup, or `--base master` when the base branch is `master`.
5. Stop on dirty state, missing remote/base branch, failed fetch/pull, or any request requiring force deletion. Never use `git branch -D` as part of this workflow.
6. Report the current branch, sync result, commits pulled, deleted branches, skipped branches and reasons, and remaining local branches.

The shared workflow contract is authoritative for intent and safety. The shell script is the executable implementation; this Codex skill is only its invocation adapter.
