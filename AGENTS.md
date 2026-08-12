# TaskFlow Agent Guidance

This is the portable task-start entry point for Codex-style agents and other contributors.

The canonical project policy is [CONVENTIONS.md](CONVENTIONS.md), especially its [SDD Workflow for Agents](CONVENTIONS.md#sdd-workflow-for-agents) section. This file is an index and checklist; it must not become a second policy source.

## Before starting work

1. Identify the applicable [PRD](specs/) and verify that it is `Status: Active`.
2. Read the matching [technical plan](tech-plans/) and verify that it is `Status: Active` or `Implemented`.
3. Follow the sequence **PRD → tech plan → implementation → validation**.
4. Inspect the current code and existing tests before choosing file paths or interfaces.
5. Use test-first work: write or update a failing test, make the smallest change, then refactor after green.
6. Keep the change focused, reviewable, and limited to one intent.

Useful implementation and validation artifacts live under [tests/](tests/) and the application code under [src/](src/).

## Stop and confirm

- Do not implement a `Draft` PRD or technical plan. Ask for review and explicit approval first.
- Do not silently expand scope or change requirements; update the governing artifact before changing behavior.
- Repository-changing workflows require explicit contributor intent. Review [workflows/sync-repo.md](workflows/sync-repo.md) before invoking repository sync.
- Run the relevant tests and cross-check the implementation against every acceptance criterion before delivery.

## Supported guidance surfaces

- Codex-style agents: this file, then [CONVENTIONS.md](CONVENTIONS.md).
- Codex skill adapter: [.agents/skills/](.agents/skills/), including the explicit `$sync-repo` workflow.
- Cursor: [.cursor/rules/](.cursor/rules/) and [.cursor/skills/](.cursor/skills/), backed by the same canonical guide.
- Other assistants: read this file and [CONVENTIONS.md](CONVENTIONS.md) manually; automatic loading is not formally supported in v1.

If your assistant does not automatically load `AGENTS.md`, read `AGENTS.md` and `CONVENTIONS.md` manually before beginning work.
