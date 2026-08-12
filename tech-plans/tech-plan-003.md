# Technical Plan 003: Cross-Agent Development Guidance

**Version:** 1.0  
**Date Created:** 2026-08-12  
**Status:** Implemented (2026-08-12)
**Tech Stack:** Markdown guidance, Cursor rule/skill adapters, shell workflow, Jest static validation  
**Implementation of:** [prd-003.md](../specs/prd-003.md) (Cross-Agent Development Guidance)  
**Builds on:** [CONVENTIONS.md](../CONVENTIONS.md), [tech-plan-001.md](tech-plan-001.md), and [tech-plan-002.md](tech-plan-002.md)

---

## 1. Overview / Executive Summary

This plan makes TaskFlow's existing development conventions available through a portable contributor entry point while preserving the current Cursor experience. The implementation is documentation and repository-automation work only; it does not change the TaskFlow runtime, database, API, or user-facing product behavior.

The design uses one policy source and thin environment adapters:

```text
CONVENTIONS.md                         canonical policy
      │
      ├── AGENTS.md                     portable Codex-style entry point
      ├── .cursor/rules/*.mdc           Cursor always-on adapters
      └── workflows/sync-repo.md        tool-neutral workflow contract
              │
              └── .cursor/skills/...    Cursor invocation adapter
```

The first release formally supports the two environments already represented in this repository:

1. **Codex-style agents** — discover guidance from root `AGENTS.md`.
2. **Cursor** — discover guidance from `.cursor/rules/` and `.cursor/skills/`.

Other assistants can use the canonical files manually, but automatic loading for additional tools is not part of this release.

---

## 2. Implementation of

| Document | Role |
|----------|------|
| [specs/prd-003.md](../specs/prd-003.md) | Product requirements, migration boundaries, and acceptance criteria |
| [CONVENTIONS.md](../CONVENTIONS.md) | Canonical project conventions and SDD workflow |
| [.cursor/rules/sdd-workflow.mdc](../.cursor/rules/sdd-workflow.mdc) | Existing Cursor SDD phase gate |
| [.cursor/rules/test-first.mdc](../.cursor/rules/test-first.mdc) | Existing Cursor test-first guidance |
| [.cursor/rules/small-prs.mdc](../.cursor/rules/small-prs.mdc) | Existing Cursor focused-change guidance |
| [.cursor/skills/sync-repo/SKILL.md](../.cursor/skills/sync-repo/SKILL.md) | Existing explicitly invoked repository-sync workflow |

### 2.1 Requirement traceability

| PRD area | Technical response |
|----------|-------------------|
| §7.1 Guidance availability | Add root `AGENTS.md`; link all adapters to `CONVENTIONS.md` and expose a start-of-task checklist |
| §7.2 Guidance consistency | Treat `CONVENTIONS.md` as policy source; keep adapters concise; add static parity tests |
| §7.3 Repeatable workflows | Add tool-neutral `workflows/sync-repo.md`; retain explicit invocation and stop conditions |
| §7.4 Migration compatibility | Keep existing Cursor rules and skill usable until the new entry point is validated; document fallback paths |
| §7.5 Maintainability | Add ownership/source-of-truth rules and tests that detect missing references or drift |

---

## 3. Technical Stack and Design Decisions

| Concern | Decision | Rationale |
|---------|----------|-----------|
| Canonical policy | `CONVENTIONS.md` | It already declares the agent-agnostic SDD workflow and contains the complete rules |
| Portable entry point | Root `AGENTS.md` | A neutral, repository-level instruction file can point agents to the canonical policy without copying the full document |
| Cursor compatibility | Preserve `.cursor/rules/` and `.cursor/skills/` | Existing contributors must not lose automatic rules or explicit workflow invocation during migration |
| Workflow contract | `workflows/sync-repo.md` | Makes purpose, invocation, preconditions, stop conditions, and postconditions discoverable independently of Cursor |
| Validation | Jest + Node `fs`/`path` checks | Fits the existing test stack and validates repository guidance without adding dependencies |
| Runtime impact | None | The feature is contributor guidance; no `src/`, views, database, or application route changes are expected |

No new npm dependencies, environment variables, build steps, or deployment services are required.

---

## 4. Guidance Architecture

### 4.1 Source-of-truth rules

`CONVENTIONS.md` remains authoritative for:

- SDD phase order and approval gates
- anti-drift and cross-check rules
- test-first expectations
- small, reviewable change expectations
- file naming and document lifecycle
- repository safety principles

`AGENTS.md` and Cursor files must not redefine those policies. They may contain only:

- a link to the canonical section or document;
- a short “before you work” checklist;
- environment-specific loading or invocation instructions;
- explicit safety reminders required for correct tool behavior.

If an adapter needs a rule that is not in `CONVENTIONS.md`, update the canonical guide first, then update the adapter in the same change.

### 4.2 Codex-style entry point

Add `AGENTS.md` at the repository root with:

- canonical source link to `CONVENTIONS.md`;
- links to `specs/`, `tech-plans/`, `tests/`, and `workflows/`;
- start-of-task checklist: identify PRD, verify status, read the matching plan, inspect current code, and use tests first;
- stop conditions: do not implement a Draft PRD/tech plan, do not silently change scope, and do not run repository-changing workflows without explicit intent;
- fallback instruction for assistants that do not automatically load `AGENTS.md`: read `AGENTS.md` and `CONVENTIONS.md` manually before work.

The file should be short enough to be loaded at task start and should point to the full sections rather than copy `CONVENTIONS.md`.

### 4.3 Cursor adapters

Keep the existing three always-on rule files and `sync-repo` skill available. Update their headers/body only as needed to make their relationship explicit:

- `sdd-workflow.mdc` points to `AGENTS.md` and the canonical SDD section, while retaining the implementation gate;
- `test-first.mdc` and `small-prs.mdc` point to the canonical sections and retain their concise enforcement behavior;
- `.cursor/skills/sync-repo/SKILL.md` points to `workflows/sync-repo.md` for the shared contract and retains Cursor-only slash-command metadata.

The adapters must continue to behave as they do today during the transition. Do not remove or rename existing Cursor paths in this release.

### 4.4 Supported-environment matrix

| Environment | Automatic entry point | Shared policy source | Workflow entry point | Migration fallback |
|-------------|-----------------------|----------------------|----------------------|--------------------|
| Codex-style agent | `AGENTS.md` | `CONVENTIONS.md` | `workflows/sync-repo.md` | Read both files manually |
| Cursor | `.cursor/rules/` | `CONVENTIONS.md` | `.cursor/skills/sync-repo/` | Read `AGENTS.md` and `CONVENTIONS.md` manually |
| Other assistants | Not formally supported in v1 | `CONVENTIONS.md` | `workflows/sync-repo.md` | Manual use; add a future adapter after validation |

---

## 5. Repeatable Workflow Contract

Add `workflows/sync-repo.md` as the tool-neutral description of the existing sync workflow. It must specify:

1. **Purpose:** fetch/prune remote refs, update the base branch, and safely clean up local branches whose upstream was deleted.
2. **Invocation:** explicit contributor request only; ambient context or a new task must not invoke it automatically.
3. **Preconditions:** repository is a Git worktree, `origin` exists, and the working tree is clean before branch switching or pulling.
4. **Ordered steps:** fetch/prune, switch to `main` (or an explicitly selected base), pull, delete only gone-upstream branches with safe deletion, and report final state.
5. **Stop conditions:** dirty worktree, missing remote/base branch, failed fetch/pull, or any request that would require force deletion.
6. **Safety rules:** never delete `main`, `master`, or the current branch; use `git branch -d`; never use `git branch -D` unless separately and explicitly requested.
7. **Postconditions/reporting:** current branch, sync state, commits pulled, deleted branches, skipped branches, and remaining branches are reported.
8. **Implementation reference:** link to `.cursor/skills/sync-repo/scripts/sync-repo.sh` as the current executable implementation.

The existing script already implements the key safety checks. The implementation phase should verify it against this contract and make only minimal corrections if a mismatch is found.

---

## 6. Repository Changes

### 6.1 Files to add

| File | Purpose |
|------|---------|
| `AGENTS.md` | Portable task-start guidance and canonical-source index |
| `workflows/sync-repo.md` | Tool-neutral contract for the existing repository-sync workflow |
| `tests/integration/guidance.test.js` | Static validation of discoverability, source links, parity, and workflow safety markers |

### 6.2 Files to modify

| File | Change |
|------|--------|
| `CONVENTIONS.md` | Add or clarify the canonical-source policy, supported adapter list, workflow index, and migration/fallback instructions |
| `.cursor/rules/sdd-workflow.mdc` | Add explicit link to the portable entry point/canonical policy; preserve phase gates |
| `.cursor/rules/test-first.mdc` | Add explicit canonical link; preserve red-green expectations |
| `.cursor/rules/small-prs.mdc` | Add explicit canonical link; preserve focused-change expectations |
| `.cursor/skills/sync-repo/SKILL.md` | Reference `workflows/sync-repo.md`; preserve `disable-model-invocation: true` and current invocation behavior |
| `README.md` | Add a short contributor-guidance section linking to `AGENTS.md`, `CONVENTIONS.md`, and the workflow index |
| `SETUP.md` | Add the same fallback path to the development workflow section, if needed for discoverability from setup documentation |

### 6.3 Files explicitly not changed

- `src/**`, `views/**`, `public/**`, and `scripts/seed.js`
- database schema and files under `data/`
- `API.md`, except if a purely navigational link is required; no runtime API contract changes
- package manifests and lockfile
- unrelated IDE settings or editor configuration

---

## 7. Artifact Contracts

### 7.1 `AGENTS.md`

Required content markers:

- canonical link to `CONVENTIONS.md`;
- links to the PRD and tech-plan directories;
- “PRD → tech plan → implementation → validation” sequence;
- test-first and focused-change expectations;
- explicit-intent rule for repository-changing workflows;
- stop/approval conditions for Draft artifacts;
- manual fallback instruction.

### 7.2 Adapter files

Every supported adapter must:

- identify `CONVENTIONS.md` as canonical;
- point to the portable entry point or shared workflow contract;
- preserve the adapter’s environment-specific loading/invocation behavior;
- avoid introducing a contradictory rule or an independent copy of the full policy.

### 7.3 Workflow contract

`workflows/sync-repo.md` is the source of truth for the workflow’s intent and safety behavior. The shell script is the executable implementation; the Cursor skill is the Cursor invocation adapter. A future adapter must reference the same contract rather than fork it.

---

## 8. Implementation Plan

### Milestone 1 — Establish canonical links and portable entry point

1. Add `AGENTS.md` with the concise task-start checklist and stop conditions.
2. Add a workflow index and canonical-source section to `CONVENTIONS.md`.
3. Add the tool-neutral `workflows/sync-repo.md` contract.
4. Add README/setup navigation links.

**Validation:** a contributor can find the canonical guide and workflow from the repository root without knowing Cursor-specific paths.

### Milestone 2 — Align existing Cursor presentations

1. Add explicit canonical-source links to the three Cursor rules.
2. Point the Cursor sync skill at the shared workflow contract.
3. Compare the effective Cursor rules with the portable checklist for equivalent meaning.
4. Preserve existing Cursor filenames, invocation behavior, and migration compatibility.

**Validation:** existing Cursor users retain the current SDD gate, test-first behavior, small-PR guidance, and explicit sync invocation.

### Milestone 3 — Add drift and safety validation

1. Add `tests/integration/guidance.test.js` using `fs`/`path`.
2. Assert all required guidance files exist and link to the canonical source.
3. Assert the supported adapters contain the required policy concepts.
4. Assert the workflow contract and Cursor skill contain explicit invocation and stop/safety markers.
5. Run the complete test suite and perform fresh-task checks in Cursor and Codex-style sessions.

**Validation:** guidance changes fail review/tests when a required adapter disappears, loses the canonical link, or weakens workflow safety markers.

### Suggested change slicing

Keep the work reviewable as three focused changes matching the milestones above. Do not combine this migration with runtime feature work, broad documentation cleanup, or unrelated IDE configuration.

---

## 9. Testing and Validation Strategy

### 9.1 Automated static tests

`tests/integration/guidance.test.js` should cover:

| Test | Expected result |
|------|-----------------|
| Canonical guide exists | `CONVENTIONS.md` is present and contains the canonical SDD section |
| Portable entry point exists | `AGENTS.md` links to `CONVENTIONS.md` and the expected directories |
| Supported adapters are traceable | Cursor rules and skill reference the canonical guide or shared contract |
| Core concepts are preserved | All supported presentations mention approval gates, test-first work, focused changes, and validation |
| Workflow is intentional | Shared contract and Cursor skill state explicit invocation/no ambient execution |
| Workflow is safe | Contract and executable implementation include clean-tree, safe-delete, protected-branch, and report requirements |
| Runtime scope is unchanged | Guidance tests do not require or modify application/database state |

Use stable semantic markers and links rather than asserting exact prose, so minor wording improvements do not create unnecessary test churn.

### 9.2 Manual acceptance matrix

| PRD criterion | Manual check |
|---------------|--------------|
| Canonical source identifiable | From repository root, follow `AGENTS.md` to `CONVENTIONS.md` |
| Beginning-of-task access | Start a fresh Codex-style task and a fresh Cursor task; confirm the entry point is available before code work |
| SDD sequence understood | Confirm both environments direct the contributor to approved PRD → approved tech plan → implementation → validation |
| Test-first/focused-change guidance | Confirm both environments expose those expectations and their canonical references |
| Workflow discoverable and intentional | Find `workflows/sync-repo.md`; verify it is not auto-invoked in a task that merely mentions repository state |
| Safety conditions visible | Verify dirty-tree and safe-branch stop conditions appear before running the workflow |
| Migration compatibility | Existing Cursor rules and `/sync-repo` continue to work with the same explicit invocation semantics |
| Equivalent meaning | Compare the checklist/concept matrix; no adapter contradicts `CONVENTIONS.md` |
| Reviewable updates | Change canonical guide and adapter references in one focused change; inspect the diff |
| Safe retirement | Do not delete current Cursor guidance until the previous checks pass; record retirement in a later plan/change |

### 9.3 Completion commands

```bash
npm test
git diff --check
git status --short
```

No application server or database migration is required for this feature.

---

## 10. Security and Repository Safety

- Do not place credentials, tokens, local paths, or environment-specific secrets in `AGENTS.md` or workflow documentation.
- Do not make the sync workflow model-invocable or automatic.
- Preserve the existing dirty-worktree stop before checkout/pull.
- Preserve safe branch deletion (`-d`) and protected-branch checks.
- Treat guidance files as executable policy: changes require review, tests, and a clear diff.
- Do not run `sync-repo` as part of this migration; documenting or testing it must not alter remotes, branches, or working-tree state.

---

## 11. Performance and Scalability

This feature has no runtime performance impact. Guidance files are small repository artifacts, and static tests read only the files under test. The design scales to additional assistants by adding a thin adapter and parity test entry rather than copying the canonical guide.

---

## 12. Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| `AGENTS.md` becomes a second policy source | High | Keep it concise, require canonical links, and test for source references |
| Cursor rules drift from the portable checklist | High | Maintain a supported-adapter matrix and semantic parity tests |
| Workflow is invoked unintentionally | High | Preserve explicit invocation metadata and document it in the shared contract |
| Existing Cursor users lose guidance during migration | High | Add the portable entry point first; retain existing rules until fresh-task validation passes |
| Tests overfit wording | Medium | Test concepts and links, not exact paragraphs |
| Scope expands to unsupported assistants | Medium | Limit v1 to Codex-style and Cursor surfaces; track new adapters as follow-up work |

---

## 13. Assumptions and Constraints

### Assumptions

- The PRD is approved and moved from `Draft` to `Active` before implementation begins.
- `CONVENTIONS.md` remains the canonical source for project conventions.
- Cursor-specific files continue to be supported during the transition.
- The current `sync-repo` script is the intended executable workflow and can be validated without running it against the remote.
- A Codex-style root `AGENTS.md` entry point is available to the target agent environment.

### Constraints

- This plan must not change TaskFlow runtime behavior.
- No guidance adapter may contradict the canonical conventions.
- No repository-changing workflow may run automatically.
- The plan is Draft until technical review and explicit approval; implementation must happen in a later session after the PRD and plan are Active.

---

## 14. Approval and Sign-Off

| Role | Name | Date | Status |
|------|------|------|--------|
| Technical Lead | TBD | TBD | Pending |
| Maintainer | TBD | TBD | Pending |

---

## 15. Document History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-08-12 | Initial Draft for cross-agent development guidance migration |
| 1.1 | 2026-08-12 | Implemented portable guidance, Cursor adapters, workflow contract, and static validation |
