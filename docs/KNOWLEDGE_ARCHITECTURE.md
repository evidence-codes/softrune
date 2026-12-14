# Knowledge architecture

How Softrune stores engineering knowledge, how skills use it, and how it changes over time. For provenance classes and evidence labels, see [`knowledge-provenance.md`](knowledge-provenance.md).

## 1. Design goals

1. **One fact, one place.** Each principle or procedure lives in one entry. Skills reference entries; they do not restate them.
2. **Loaded on demand.** Knowledge is never always-loaded. A skill pulls in only the entries its current step needs, which keeps the host's context small.
3. **Traceable.** Every entry carries its sources, an evidence label and the date it was last reviewed.
4. **Plain text and reviewable.** Markdown with YAML frontmatter, version-controlled, readable without tools.
5. **Independent of any host.** Entries never mention a specific agent's mechanics. Host specifics belong in adapters and in the capability matrix.

## 2. Layout

```
knowledge/
  README.md                       index and how to contribute
  VERSION                         knowledge base semantic version
  CHANGELOG.md                    knowledge changes, separate from runtime changes
  principles/                     cross-cutting rules (evidence before done, proportionate process)
  product-discovery/
  requirements/
  prompt-engineering/
  context-engineering/
  architecture/
  design/
  implementation/
  testing/
  debugging/
  security/
  delivery/                       planning, batch size, review, release, approvals
  decision-frameworks/            rubrics: complexity tiers, independence test, ADR triggers
```

Directories are created only when they contain at least one entry. The remaining categories in the product brief (frontend, backend, database and API design, accessibility, performance, deployment, documentation, maintenance, collaboration) get directories when their first entry is written. Until then, the relevant material is in [`research/`](research/).

## 3. Entry format

One file per entry, named `<category>/<slug>.md`. The entry ID is `<category>/<slug>`.

```markdown
---
id: delivery/small-batches
title: Work in small, independently integrable batches
category: delivery
version: 0.1.0
status: candidate            # candidate | accepted | deprecated
reviewed_at: 2026-12-14
provenance: [established-principle, independently-validated, personal-practice]
evidence: empirically-supported
consensus: agree             # agree | mostly-agree | contested | single-source
applies_to:
  tiers: [T1, T2, T3]
  project_types: [any]
preconditions: ["The project can be built and checked in increments"]
sources:
  - id: dora-small-batches
    url: https://dora.dev/capabilities/working-in-small-batches/
    grade: E
  - id: personal-P4
    ref: docs/research/personal-workflow-analysis.md#p4
replaces: null
replaced_by: null
---

## Statement
One sentence a reviewer could check.

## Why
The problem it addresses and the evidence, in brief.

## Procedure
Numbered steps an agent can follow.

## Exceptions
When not to apply it.

## Trade-offs
What it costs.

## Disagreements
Required when `consensus` is `mostly-agree` or `contested`.

## Validation
How to tell the entry was applied: observable outputs or checks.

## Expected outputs
Artifacts or records produced.

## History
- 0.1.0 (2026-12-14): candidate created from Softrune research.
```

**Required fields:** `id`, `title`, `category`, `version`, `status`, `reviewed_at`, `provenance`, `evidence`, `consensus`, `sources`, `applies_to`, and the Statement, Why, Procedure and Validation sections.

**Optional fields:** `preconditions`, `replaces`, `replaced_by`, and the Exceptions, Trade-offs, Disagreements and Expected outputs sections. Exceptions and Trade-offs are strongly encouraged.

**Size:** an entry's body stays under 150 lines. Longer material is split into several entries, or moved to a referenced file in `knowledge/<category>/references/`.

These rules are enforced by a schema check in CI. The check is planned for the implementation phase; until then, rely on review.

## 4. Kinds of knowledge

| Kind | What it is | Example | Used by |
|---|---|---|---|
| **Principle** | A cross-cutting rule with rationale | `principles/evidence-before-done` | Every workflow, as gate definitions |
| **Procedure** | Steps to perform a practice | `debugging/reproduce-observe-hypothesise` | One skill |
| **Decision framework** | A rubric or test that produces a choice | `decision-frameworks/complexity-tiers` | The orchestrator, classifier and planner |
| **Checklist** | Items to verify, linked to a standard | `security/asvs-checklist-l1` (planned) | Review and verify skills |
| **Template** | The shape of an artifact | `templates/adr.md` | Artifact-writing skills |

Templates live in the top-level `templates/` folder, not in `knowledge/`, because they are copied into user projects. Each template records the knowledge entry it implements.

## 5. How skills use knowledge

1. A skill's frontmatter lists the entries it applies, as `knowledge_refs`.
2. At build time, the adapter build resolves those references and places the entries next to the skill: as `references/*.md` for hosts that support skill reference folders (all four do), or inlined where needed. A skill never depends on reading the Softrune repository at run time.
3. The skill body says *when* to read each reference, for example "before writing acceptance criteria, read `references/verifiable-requirements.md`". This is the progressive disclosure that all four hosts document.
4. When an entry changes, the build flags every skill that references it for re-review (§7).

## 6. Retrieval budget

| Layer | Loaded when | Budget |
|---|---|---|
| Skill name and description | Always, by the host | ≤ 1 line of description, well under host truncation limits (Claude Code truncates at 1,536 characters) |
| Skill body | When the skill is invoked | ≤ 300 lines. Host guidance is ≤ 500 |
| Knowledge references | When the step that needs them runs | ≤ 3 entries per step, each ≤ 150 lines |
| Project instructions (`AGENTS.md`) | Always | Soft budget of 150 lines (see [`ARCHITECTURE.md`](ARCHITECTURE.md) D-2) |

The budgets are hypotheses to be tested by evaluation ([`EVALUATION_STRATEGY.md`](EVALUATION_STRATEGY.md) H3).

## 7. Versioning and life cycle

- **Knowledge base version.** `knowledge/VERSION` follows semantic versioning, separately from the runtime:
  - **major:** an accepted entry is removed, or its statement is inverted;
  - **minor:** an entry is added or materially amended;
  - **patch:** wording, sources or review dates change.
- **Entry version.** Each entry has its own `version`, bumped on any substantive change, with a line added to `History`.
- **Status flow:**
  - `candidate` → `accepted` requires a maintainer review that checks the sources and the label;
  - `accepted` → `deprecated` requires a reason and, where one exists, `replaced_by`;
  - deprecated entries stay readable for at least one major version.
- **Review cadence:**
  - entries citing `official-agent-capability` are re-checked at each adapter release;
  - entries graded `experimental` are re-checked every 6 months;
  - all others are re-checked every 12 months.
  - An entry whose `reviewed_at` is overdue is reported by the build, and its skills show a staleness warning to maintainers, not to end users.
- **Compatibility.** Skills declare the minimum knowledge version they need, for example `knowledge: ">=0.1 <1.0"`.

## 8. Contribution pipeline

```
observation (project lesson, research finding, user report)
   → candidate entry (with sources and provenance)
   → review (source check, label check, conflict check against existing entries)
   → accepted | rejected (reason recorded) | experimental
   → used by skills
   → periodic re-review → amended | deprecated
```

**Rules:**
- Lessons learned locally in a user's project stay local unless the user chooses to contribute them. Softrune never uploads them. This follows Loom's model, where house rules live in a per-machine ledger.
- A contribution derived from private material must be generalised. Private conversations are never quoted, as in [`research/personal-workflow-analysis.md`](research/personal-workflow-analysis.md) §1.

## 9. Open questions

1. Should entries be machine-checked against their sources (link liveness, date drift) in CI? The proposal is to check link liveness weekly, and to use manual review for semantic drift.
2. Should a team or organisation layer be able to override base entries? The proposal is overlays (`team/…` entries that declare `overrides: <id>`), deferred to after v0.1.
3. Does the 150-line limit for entries hurt usefulness? To be measured.
