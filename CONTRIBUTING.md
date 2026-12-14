# Contributing

Softrune is in its research and architecture phase. The most useful contributions right now are:

1. **Corrections to the research.** A source misread, a capability that changed, a dead link. Please cite the source in your issue or PR.
2. **Disagreements.** Evidence that contradicts a knowledge entry or a design decision. Disagreement is recorded, not hidden (see [docs/knowledge-provenance.md](docs/knowledge-provenance.md) §3).
3. **Knowledge candidates.** New entries in the format defined in [docs/KNOWLEDGE_ARCHITECTURE.md](docs/KNOWLEDGE_ARCHITECTURE.md) §3, with sources and an honest evidence label.

## Rules

- **Sources over opinions.** Every factual claim needs a source a reviewer can open. Vendor marketing and social-media prompt collections are not sources.
- **Label your evidence.** Use the provenance classes and evidence labels in [docs/knowledge-provenance.md](docs/knowledge-provenance.md). Do not upgrade a practitioner tip to "empirically supported".
- **No private material.** Do not contribute content copied from private conversations, client projects or session logs. Generalise the pattern and cite public sources.
- **Keep host specifics in adapters.** Knowledge entries must not depend on one agent's mechanics.
- **Small PRs.** One entry or one document change per PR where possible.

## Commits

Use clear, imperative commit messages that explain *why*. Conventional Commits are welcome but not required.

## Code of conduct

Be respectful and specific. Critique ideas and evidence, not people.
