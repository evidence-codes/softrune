# Softrune

**Engineering discipline, built into your AI coding agent.**

> **Status: early runtime prototype, December 2026.** Softrune is not yet ready for general use. This repository contains its product specification, research, architecture, runtime contracts, and the first state-engine prototype with focused tests. No agent adapter has been validated yet. "Softrune" is a working name; trademark and domain clearance are pending.

## What it is

Softrune is a set of engineering workflows, skills and knowledge that runs inside the coding agent you already use: Claude Code, Cursor, OpenAI Codex or Google Antigravity.

You describe what you want to build in plain language. Softrune helps the agent work out how to build it properly. It:
- asks the questions that matter;
- writes down requirements and decisions;
- plans small, verifiable steps;
- runs real checks;
- reviews against the requirements;
- delivers with the evidence and the known limitations.

The amount of process scales with the job. A landing page gets a short checklist. A healthcare platform gets requirements, architecture decisions, a security review and staged delivery.

Softrune is **not** another coding agent, IDE, prompt library or hosted service. It adds no server. Project state stays in your repository as plain files.

## Design in one page

- **Proportionate process.** Work is classified into tiers T0–T3 by complexity and risk, and the tier decides which stages and gates run. See [docs/WORKFLOW_MODEL.md](docs/WORKFLOW_MODEL.md).
- **Evidence before "done".** A check counts as passed only if it ran and its result was recorded. Where the agent supports hooks, this is enforced by the harness, not just requested. See [docs/WORKFLOW_MODEL.md §6](docs/WORKFLOW_MODEL.md).
- **Open formats, native packaging.** The core is Agent Skills (`SKILL.md`) plus `AGENTS.md`, which all four agents read. Adapters package it as each agent's plugin, with its hooks and subagents. See [docs/AGENT_COMPATIBILITY.md](docs/AGENT_COMPATIBILITY.md) and [docs/agent-capability-matrix.md](docs/agent-capability-matrix.md).
- **Traceable knowledge.** Every recommendation cites its sources and an evidence label. Personal habits are not presented as universal rules. See [docs/knowledge-provenance.md](docs/knowledge-provenance.md).
- **Ask before consequential actions.** Routine work flows. Deploys, pushes, deletions and credential changes need explicit, scoped approval. See [docs/AUTONOMY_AND_SAFETY.md](docs/AUTONOMY_AND_SAFETY.md).
- **Design through Loom.** UI work is delegated to [Loom](https://github.com/evidence-codes/loom) when it is installed, and gets a disclosed, reduced path when it isn't. See [docs/LOOM_INTEGRATION.md](docs/LOOM_INTEGRATION.md).

## Documents

| Document | What it covers |
|---|---|
| [PRODUCT_SPEC](docs/PRODUCT_SPEC.md) | Problem, users, principles, scope, journeys, experience modes, success measures |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Layers, key decisions, domain model, state, adapters, gates, install and update, open decisions |
| [RUNTIME_CONTRACTS](docs/RUNTIME_CONTRACTS.md) | Runtime responsibilities, record ownership, lifecycle/state transitions, verification, approvals, CLI and migration contracts |
| [HOST_TRUST_BOUNDARY](docs/HOST_TRUST_BOUNDARY.md) | Threat model, host trust zones, protected evidence requirements, adapter conformance and release criteria |\n| [HOST_TRUST_BOUNDARY](docs/HOST_TRUST_BOUNDARY.md) | Threat model, host trust zones, protected evidence requirements, adapter conformance and release criteria |\n| [Runtime prototype](runtime/README.md) | Initial local state engine, record store, test instructions and known limitations |
| [KNOWLEDGE_ARCHITECTURE](docs/KNOWLEDGE_ARCHITECTURE.md) | Knowledge entry format, retrieval, versioning, contribution |
| [WORKFLOW_MODEL](docs/WORKFLOW_MODEL.md) | Classification rubric, stages by tier, gates, branching, resumption, parallel work |
| [AGENT_COMPATIBILITY](docs/AGENT_COMPATIBILITY.md) | Per-agent packaging, capability detection, fallbacks, conformance |
| [agent-capability-matrix](docs/agent-capability-matrix.md) | What each agent officially supports, with sources (checked 2026-12-14) |
| [LOOM_INTEGRATION](docs/LOOM_INTEGRATION.md) | Loom's capabilities and the proposed integration contract |
| [AUTONOMY_AND_SAFETY](docs/AUTONOMY_AND_SAFETY.md) | Risk levels, command guard, supply chain, privacy, policy |
| [EVALUATION_STRATEGY](docs/EVALUATION_STRATEGY.md) | Scenarios, arms, measures, hypotheses, harness |
| [RESEARCH_METHODOLOGY](docs/RESEARCH_METHODOLOGY.md) | How the four research sources were gathered and graded |
| [knowledge-provenance](docs/knowledge-provenance.md) | Provenance classes, evidence labels, provenance of each entry |
| [research/](docs/research/) | Personal workflow analysis, the senior engineering synthesis, the source index and detailed findings |
| [knowledge/](knowledge/) | The first 17 candidate knowledge entries |

## Repository layout

```
docs/        product, architecture and research documents
knowledge/   versioned engineering knowledge entries (candidates)
```

Planned for the implementation phase, and deliberately not created as empty folders:
- `workflows/`, `skills/` and `templates/`: the agent-independent core;
- `adapters/`: Claude Code, Cursor, Codex and Antigravity packaging;
- `integrations/loom/`;
- `evaluations/` and `tests/`.

## Privacy

Part of the research analysed one developer's private coding-agent history. That analysis ran entirely on the owner's machine. Only aggregate counts and generalised patterns appear here: no conversations, names, paths or credentials. See [docs/research/personal-workflow-analysis.md §1](docs/research/personal-workflow-analysis.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Security reports: [SECURITY.md](SECURITY.md).

## Licence

MIT © 2026 Evidence Adejuwon.
