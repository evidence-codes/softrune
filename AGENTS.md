# Softrune repository: agent instructions

This repository holds Softrune's product research, architecture and knowledge base. It is documentation-first: as of December 2026 there is no runtime code.

## Ground rules

- **Do not start implementing** the runtime, adapters, installers or production skills unless the user explicitly asks. The architecture is awaiting review.
- **Every factual claim needs a source.** Vendor capabilities must cite official documentation, with the date checked. Update `docs/agent-capability-matrix.md` when an agent capability changes.
- **Knowledge entries** follow `docs/KNOWLEDGE_ARCHITECTURE.md` §3 (frontmatter plus the required sections). Label evidence honestly (`docs/knowledge-provenance.md`).
- **Privacy:** never add content from private conversations, session archives, client projects, personal paths or credentials. The personal workflow analysis is aggregate-only by design.
- **Keep documents distinct.** Each `docs/` file has one purpose (see the README table). Link rather than duplicate.
- **When a decision changes,** update `docs/ARCHITECTURE.md` (the decision and §12 open questions), and every document that depends on it.

## Checks before committing

- Links between documents resolve (relative paths).
- No personal paths or names: `grep -rn "/Users/" docs knowledge` should return nothing.
