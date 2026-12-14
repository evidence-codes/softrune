# Loom integration

[Loom](https://github.com/evidence-codes/loom) is an independent design workflow for sites built with AI. Softrune does not reimplement design: it detects design work, hands it to Loom when Loom is available, and carries Loom's results into implementation and review.

**Inspected:** Loom 0.5.1 plus unreleased changes up to commit `64f095d` (2026-12-14), read-only. Nothing in Loom was modified.

## 1. What Loom provides today

| Area | What exists | Where |
|---|---|---|
| **Workflow** | A 10-stage design process: safety scan → know the project (adopt or init) → house rules → direction (impeccable proposes distinct directions; the user picks one) → build to the direction contract → self-check → independent finish review (fresh agent, two fix rounds by default) → document (`DESIGN.md`, `.impeccable/design.json`) → learn → hand off (report page) | `skills/workflow/SKILL.md` |
| **Adopt** | Reads an existing project as text without running it. Covers stack, routes, components, colour and font tokens, near-duplicate colours, dead CSS, broken Tailwind v4 configs, and worm markers. Optionally measures the rendered site. Writes `.design/adopt/adopt.md` with interview questions, then `PRODUCT.md` and `DESIGN.md` | `loom adopt`, `skills/adopt` |
| **Capture** | Review-grade screenshots: true device widths, stitched full pages, reduced-motion stills, pinned scenes, and validity checks (blank regions, broken images, failed fonts, console and HTTP errors, overflow). **Exit code 2 means the capture is not trustworthy.** `--json` prints a manifest | `loom capture`, `skills/capture` |
| **Preview** | Detects the stack, scans for safety, starts the site on a free port, waits until it really loads, and optionally captures. Never installs without `--install`. Exit code 3 means the safety scan stopped it | `loom preview` |
| **Learn** | A per-machine ledger (`~/.loom/ledger.jsonl`) compiled into `~/.loom/house-rules.md`. A lesson seen twice becomes standing; a lesson seen once is provisional. Mechanical lessons carry checks. **`loom learn check` exits 4 when it finds hits** | `loom learn`, `skills/learn` |
| **Report** | A single shareable page of screenshots, fixes and the review verdict | `loom report` |
| **Bench** | A blind design bake-off across Codex and Claude, with and without Loom. Isolated empty homes, blind pairwise votes, Bradley–Terry ranking | `loom bench` |
| **Agents** | Claude Code plugin. Skills `loom-workflow`, `loom-adopt`, `loom-capture` and `loom-learn` for Cursor (`~/.cursor/skills`), Codex (`~/.codex/skills`) and Antigravity (`~/.gemini/config/skills`), or per project with `--project` | `install.sh`, `loom agents install` |
| **Dependency** | impeccable (Apache-2.0), installed at a pinned, reviewed commit with `loom setup`. It supplies direction, craft rules, the finish reviewer and the documenter | `loom setup` |

**Gaps relevant to Softrune:**
- Loom has no machine-readable "design hand-off" file for implementation tasks. Its outputs are human documents (`DESIGN.md`, `review.md`) and tokens (`design.json`).
- Its preview and capture are web-focused. Flutter is detected but not previewed.
- impeccable ships no reviewer agent for Antigravity, so Loom's finish review there is a disclosed non-independent pass.

## 2. Boundary of responsibility

| Concern | Owner |
|---|---|
| Deciding that design work is needed, and how much | **Softrune** |
| Product facts, requirements and acceptance criteria that design must satisfy | **Softrune** (brief and requirements), handed to Loom |
| Design direction, craft, design system, design documentation | **Loom and impeccable** |
| Visual capture, validity and design review | **Loom** |
| Implementation tasks that realise the design | **Softrune** (plan), built under Loom's contract during Loom's Build stage when Loom runs end to end |
| Functional and accessibility verification beyond Loom's checks | **Softrune** |
| Learning design lessons | **Loom** (ledger). Softrune never writes to Loom's ledger directly; it suggests `loom learn add` to the user |

## 3. When Softrune calls for design work

The Design stage (see [`WORKFLOW_MODEL.md`](WORKFLOW_MODEL.md) §3) activates when any of these hold:

- the request involves a new user-facing surface, or a redesign;
- the change alters layout, visual hierarchy, brand or design tokens;
- requirements include UX acceptance criteria;
- an existing UI shows design-system drift.

Pure logic changes behind an existing UI do not trigger it. Copy-only changes trigger a capture-only visual check, not a design round.

## 4. Integration contract (proposed)

This contract uses only interfaces Loom already has: its skills, its CLI commands and their exit codes, and the files it writes. The one proposed addition is clearly marked.

### 4.1 Detection

```
1. command -v loom           → present?
2. loom doctor               → exit 0 = ready; otherwise record which checks failed
3. host has loom skills?     → Claude Code: loom plugin; others: loom-* skill folders (from `loom agents`)
```

Result, recorded in `.softrune/state.json → integrations.loom`:
- `{available, version, skills_installed, impeccable_installed, house_rules_count}`;
- for a run, `mode: "full" | "capture-only" | "unavailable"`.

### 4.2 Inputs Softrune prepares

Softrune writes `.softrune/handoff/design-request.md` and points Loom's workflow at it. The file contains:

| Section | Source |
|---|---|
| Goal and surfaces in scope (routes and screens) | Brief and requirements |
| Users, roles and key journeys | Requirements |
| UX acceptance criteria, by requirement ID | Requirements |
| Constraints: brand assets, stack, existing design system, accessibility target | Brief, architecture |
| Non-goals | Brief |
| Existing design docs (`PRODUCT.md`, `DESIGN.md`) if present | Repository |

Loom's adopt stage already asks for product facts and writes `PRODUCT.md`. When `PRODUCT.md` is absent, Softrune creates it from the brief in the format Loom's adopt skill produces, so Loom's interview has less to ask.

### 4.3 Invocation

| Situation | Call |
|---|---|
| Full design round (new surface, redesign) | The host's Loom workflow skill (`/loom:workflow` or `loom-workflow`), started with the request file as context |
| Existing project, design audit only | `loom adopt <dir> [--url …]` |
| Visual verification of an implementation task | `loom preview <dir> --capture`, or `loom capture <url> --json --motion both` |
| Mechanical design checks | `loom learn check <dir>` |

### 4.4 Outputs Softrune consumes

| Loom output | Softrune use |
|---|---|
| Chosen direction and contract (impeccable surface brief) | Referenced by UI tasks in `tasks.md` as the acceptance reference |
| `DESIGN.md`, `.impeccable/design.json` (tokens) | Recorded in `state.json → artifacts.design`. Tasks reference tokens rather than raw values |
| `.design/review.md` (finish review verdict) | Review record for the visual review gate. The verdict maps to the gate: `ship` = pass; `fix` or `rebuild` = fail; `recapture` = not run |
| `loom capture` exit code and manifest | Evidence record: exit 0 = valid; exit 2 = invalid capture (the gate is *not run*, never pass) |
| `loom learn check` exit code | Exit 0 = pass; exit 4 = hits to fix |
| `loom preview` exit code 3 | Safety stop. Softrune halts the task and surfaces the scan result to the user |
| `.design/report/index.html` | Linked in the delivery summary |

### 4.5 Proposed addition to Loom (needs agreement)

A machine-readable summary at the end of a Loom workflow run, `.design/handoff.json`:

```json
{
  "loom": "0.6.0",
  "surfaces": ["/", "/pricing"],
  "direction": { "name": "…", "contract": ".impeccable/…" },
  "design_md": "DESIGN.md",
  "tokens": ".impeccable/design.json",
  "review": { "verdict": "ship|fix|rebuild|recapture", "independent": true, "path": ".design/review.md", "open_items": [] },
  "captures": [{ "path": ".impeccable/review/…", "valid": true }]
}
```

This lets Softrune consume results without parsing prose. It is a request to Loom, not a dependency. Until it exists, Softrune reads the files in §4.4 directly.

### 4.6 Visual review loop during implementation

For each UI task:
1. Implement it.
2. Run `loom preview --capture`, or `loom capture` on the running URL.
3. If the capture is invalid (exit 2), fix the environment and recapture. Never review an invalid capture.
4. Compare against the direction contract and `DESIGN.md`.
5. Run `loom learn check`.
6. Record the evidence.

At milestone end, run Loom's independent finish review. The research shows agents often skip visual references (44.5% of runs in VISTA 2026), so the comparison step is a required gate with recorded evidence, not a suggestion.

## 5. When Loom is unavailable

Softrune offers to install Loom, and installs it only with consent, using Loom's own installer. If the user declines, Softrune runs a reduced design path:

1. Record existing design tokens and components (a read-only scan).
2. Write a short direction note: purpose, audience, three principles, type and colour choices.
3. Implement against it.
4. Take screenshots at 1440 and 390 widths with whatever browser tool the host has, or ask the user to check.
5. Run an accessibility and contrast checklist.

The delivery summary says: "Design path: reduced (Loom not installed). No independent design review was performed."

## 6. Safety alignment

Both tools scan before running unfamiliar projects:
- Loom scans for worm markers in configs and `node_modules`.
- Softrune's own pre-execution checks follow [`AUTONOMY_AND_SAFETY.md`](AUTONOMY_AND_SAFETY.md).

When Loom is present, Softrune relies on Loom's scan for the preview path rather than duplicating it, and records Loom's result.

## 7. Open questions for the Loom owner

1. Accept `.design/handoff.json` (§4.5)? Which version?
2. Should Loom's workflow accept a `--request <file>` (or an equivalent skill argument) so a run can start from Softrune's design request without an interview?
3. Should Softrune bundle Loom, or keep it as an optional, separately installed tool? The proposal is separate and optional, matching Loom's independence.
4. Mobile (Flutter or Expo) preview and capture: on Loom's roadmap, or out of scope?


---

## 8. Responsibility and contract clarification (2026-12-14)

[ARCHITECTURE_REVIEW.md](ARCHITECTURE_REVIEW.md) is normative.

- **Softrune owns:** deciding whether design work is needed, product facts and requirements, UX acceptance criteria, workflow selection, implementation task planning, functional verification, and final delivery.
- **Loom owns:** design direction, visual craft, design-system decisions, design documentation, capture validity, and visual/finish review.
- **The coding agent owns execution:** implementing against the accepted Loom design contract under the task plan and acceptance criteria.

When Loom is active, Softrune must not create a competing visual direction or duplicate Loom's design workflow. Softrune may verify functional behavior, accessibility requirements not covered by Loom, and integration with the wider product.

The proposed .design/handoff.json in §4.5 remains a proposal requiring agreement from the Loom project. It is not a current interface or runtime dependency. Until accepted, use documented files and CLI/skill outputs in §4.4 and disclose parsing limits.
