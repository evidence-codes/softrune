# Autonomy and safety

How Softrune decides what an agent may do without asking, what needs approval, and how it protects the user's data, machine and production systems.

## 1. Principles

1. **The host's permission system comes first.** Softrune configures and complements Claude Code permission rules, Cursor run modes, Codex sandbox and approval policy, and Antigravity presets. It never weakens them.
2. **Instructions are not a safety boundary.** Rules that must always hold are enforced by hooks or host deny rules where possible. The vendors say this explicitly, and injection research shows rules files themselves can be weaponised.
3. **Ask where it matters, not everywhere.** Users approve about 93% of permission prompts (Anthropic, 2026). Interrupting on every step trains people to click yes. Softrune reserves interruptions for consequential actions and keeps routine reversible work flowing. This answers personal pattern P10.
4. **An approval is scoped.** "Deploy" approves one deploy. A standing permission must be stated as a policy, recorded and visible.
5. **Never claim what was not done.** No check is reported as passed unless it ran and passed (see [`WORKFLOW_MODEL.md`](WORKFLOW_MODEL.md) §6).

## 2. Risk levels

| Level | Actions | Default handling |
|---|---|---|
| **Low** | Reading files; analysing code; running read-only commands (`git status`, `ls`, tests, type-check, lint, build); drafting docs; creating files under `docs/`, `.softrune/` and `tasks.md`; read-only subagents; web research with generic queries | Proceed. No approval in any mode |
| **Moderate** | Editing application code; adding, removing or upgrading dependencies; changing project config (CI, bundler, tsconfig, env templates); creating branches or worktrees; local commits; starting local dev servers; running database migrations on a **local or dev** database | Guided: confirm the plan once per task, then proceed within it. Balanced and expert: proceed within the approved plan; ask when going outside it |
| **High** | Deleting files or data outside the task's scope; destructive git (force push, `reset --hard` on shared branches, history rewrite, branch deletion); pushing to a remote; opening or merging PRs; publishing packages or releases; deploying to any shared or production environment; changing production infrastructure, DNS or billing; production database operations; creating, rotating or exposing credentials, keys or access; sending messages or emails to people; installing global software or system packages; disabling security controls (hooks, sandbox, permission modes) | Always ask, with a description of the action, its target, its blast radius and its rollback. Record the approval. Pre-authorisation only through explicit project policy (§5) |

**Classification of an unknown action:** if Softrune cannot classify a command, it treats it as high risk.

## 3. Command guard

Where the host supports a pre-tool hook, Softrune installs a guard that matches high-risk patterns and forces an approval prompt, or blocks the command when the policy is `never`. The initial pattern set, to be refined in implementation:

- `git push --force*`, `git push -f`, `git reset --hard`, `git clean -fd*`, `git branch -D`, `git filter-*`, `git rebase` on a non-task branch
- `rm -rf` outside the workspace or temp directories, and recursive deletes of top-level project directories
- `npm publish`, `pnpm publish`, `cargo publish`, `gh release create`, `docker push`
- Deploy commands: `vercel --prod`, `netlify deploy --prod`, `fly deploy`, `kubectl apply|delete` against non-local contexts, `terraform apply|destroy`, `ssh`/`scp`/`rsync` to remote hosts
- Database: `DROP`, `TRUNCATE`, `DELETE` without `WHERE`, and migration commands with production URLs
- Credential paths: reading or writing `~/.ssh`, `.env*` with production values, cloud credential files, keychains
- `curl … | sh`, `sudo`, global installs (`npm i -g`, `brew install`)

**Hook failure behaviour by host:**
- Cursor hooks fail open on error, and `failClosed` is available.
- Antigravity user hooks fail open.
- Codex hooks need trust review.

The guard is therefore a strong layer, not a guarantee. Softrune also asks in conversation before any high-risk action, so the protection does not depend on the hook alone.

## 4. Supply chain and untrusted code

The owner's machine was hit by a JavaScript worm that spread through project config files (personal pattern P15). The research also documents hallucinated packages and rules-file injection. Softrune therefore:

1. **Inspects before executing unfamiliar repositories.**
   - Check config files (`*.config.*`, `*.cjs`, `*.mjs`, package scripts) for oversized lines, obfuscation and known loader markers before running installs, builds, tests or dev servers.
   - Uses Loom's scan when Loom is present.
   - Installs with lifecycle scripts disabled where the stack allows it. Some configs still execute, so this is not a complete defence.
2. **Verifies dependencies before installing them.**
   - Checks the package exists in the registry.
   - Checks it is maintained, by recent release and download activity.
   - Checks the name is not a near-miss of a popular package.
   - Pins the version in the lockfile.
   - New dependencies need moderate-risk approval in guided mode.
3. **Treats fetched content as untrusted.** Web pages, issue text and third-party files may contain instructions; Softrune's skills tell the agent to treat them as data. Following the lethal-trifecta model, a session that has read untrusted content does not perform outward-facing actions without approval.
4. **Treats its own skills as attack surface.**
   - Softrune's skills and hooks are code: reviewed, signed releases where the host supports it (Codex verifies signed plugin archives), and minimal always-loaded content.
   - Softrune installs no always-apply rules.

## 5. Project policy

`.softrune/policy.yaml` (optional; shown to the user on creation):

```yaml
mode: guided            # guided | balanced | expert
preauthorised:          # high-risk actions allowed without asking, within scope
  - git:push branch=softrune/*        # push task branches
never:                  # blocked even if asked mid-session; change by editing this file
  - git:push --force
  - deploy:production
deploy:
  staging: ask
  production: ask
```

**Rules:**
- Policy changes are themselves high-risk actions. The agent can propose a change but cannot apply it without approval.
- An expert who deploys often (like the owner, pattern P12) can pre-authorise staging deploys. Production stays `ask` unless the user explicitly sets it otherwise. Softrune warns once when that happens.

## 6. Data and privacy

- **Local first.** Softrune has no hosted service. Human-readable project artifacts stay in the repository. Runtime-owned evidence and approval authority must live outside agent-writable workspace state when a host can enforce that separation. Until then, local records are diagnostic only. Nothing is uploaded by Softrune itself; the host agent's own data handling is governed by the host.
- **No telemetry.** Evaluation uses opt-in local logs only.
- **Secrets.**
  - Never written to `docs/`, `tasks.md`, `state.json`, verification records or delivery summaries.
  - Verification records store command summaries, with values matching common secret patterns redacted.
  - When a user pastes something that looks like a credential, Softrune suggests moving it to an environment variable or secret store and does not repeat it back. This answers pattern P17.
- **Evidence storage.** Large outputs in `.softrune/evidence/` are git-ignored by default, because logs often contain tokens and personal data. Summaries and references may be committed, but project-local evidence files are not tamper-resistant and cannot satisfy authoritative gates. See [HOST_TRUST_BOUNDARY.md](HOST_TRUST_BOUNDARY.md).
- **Research hygiene.** Web research uses generic queries and never includes the user's code, customer names or private data.

## 7. Production safety specifics

Before any production deploy approval, the agent presents:
1. what changes (commits, migrations);
2. the verification evidence;
3. the rollback plan;
4. what to monitor afterwards.

If no rollback exists, for example an irreversible migration, the agent says so prominently.

For S1 incidents (see [`WORKFLOW_MODEL.md`](WORKFLOW_MODEL.md) §2.2), Softrune prefers the smallest safe mitigation (rollback, feature flag) over a forward fix, and asks before either.

## 8. Mode and autonomy matrix

| | Guided | Balanced | Expert |
|---|---|---|---|
| Low risk | Proceed | Proceed | Proceed |
| Moderate risk | Confirm the task plan, then proceed | Proceed within the approved plan | Proceed within the approved plan |
| High risk | Ask, with explanation | Ask | Ask, unless pre-authorised in policy |
| Unknown command | Ask | Ask | Ask |
| Recommended host setting | Claude Code default or auto mode with ask rules; Cursor Allowlist; Codex `on-request` + `workspace-write`; Antigravity Request Review | Same, or the host's classifier mode | The user's choice. Softrune warns about bypass modes (`bypassPermissions`, Run Everything, `danger-full-access`, Turbo) |

## 9. Open questions

1. Should the command guard ship enabled by default on every host, or only in guided mode? The proposal is enabled everywhere, because experts can pre-authorise.
2. How to detect "production" reliably across stacks: by environment variable names, remote URLs, or branch-to-environment mapping in policy? The proposal is explicit mapping in `policy.yaml`, with heuristics as a fallback that always asks.
3. Should Softrune ever recommend the host's classifier-gated auto modes to beginners? Published miss rates (17% on overeager actions) argue for caution; to be decided after evaluation.


---

## 10. Safety model amendments (2026-12-14)

[ARCHITECTURE_REVIEW.md](ARCHITECTURE_REVIEW.md) is normative where it conflicts with earlier proposals.

### 10.1 Host permissions are the primary boundary

Hooks and runtime checks are defense-in-depth, not a security boundary. They must never weaken the host sandbox, deny rules, approval policy, or permission mode. Softrune cannot grant capabilities the host has not granted.

### 10.2 Fail-open behavior must be visible

A missing/disabled hook, non-zero exit, timeout, invalid response, or unsupported event may mean the host continues without Softrune's check. Adapter reports distinguish host-enforced, runtime-enforced, advisory-only, and unavailable/unverified controls. Never describe an advisory or fail-open hook as a guaranteed block.

Antigravity documentation explicitly says user/workspace hook execution failures are logged and ignored; a safety hook must return a valid deny decision with successful process exit, and execution failures still fail open. See [Antigravity hook behavior](https://antigravity.google/docs/hooks/).

### 10.3 Verification commands are not arbitrary workflow authority

The runtime executes only checks selected from trusted project configuration or explicitly approved by the user. Workflow definitions and agent-generated text cannot silently introduce arbitrary shell commands. Execution remains under existing host permissions and sandboxing.

Runner-generated evidence is tied to task/run identity and source state. Agent-written records do not satisfy evidence gates. Redact command arguments/output before persistence; raw evidence remains local and ignored by default.

### 10.4 Risk floors cannot be downgraded

Complexity and risk are independent. Modes change explanation and autonomy cadence, not mandatory controls. Production operations, destructive migrations, credentials, payment flows, and personal-data access retain required approval/review controls even when the code change is small.
