# Host trust boundary and adapter security contract

**Status:** implementation contract, 2026-12-14. No host is currently certified to provide protected Softrune state. This document supersedes any implication that a JSON file in the project workspace is tamper-proof.

## 1. Security objective

Softrune must distinguish three different statements:

1. **The command ran:** a process returned an exit status.
2. **The result is internally consistent:** a record matches a run, task, check, and source revision.
3. **The record is protected from the coding agent:** the agent could not alter, replace, replay, or fabricate the record before Softrune consumed it.

The current local JSON evidence implementation can establish (1) and validate parts of (2). It cannot establish (3). A runner name, a random UUID, file permissions such as `0600`, a digest stored beside the file, or a self-reported adapter profile does not solve this when the agent and runtime share the same user/process authority.

**Security rule:** Softrune must never describe evidence as tamper-resistant unless the active host adapter has demonstrated an enforcement boundary that denies agent-controlled tools write access to runtime-owned state while allowing only the trusted runtime component to write it.

## 2. Threat model

### Assets

- Verification records and their command/source provenance.
- Workflow, task, approval, and policy state.
- The integrity of completion decisions.
- Secrets and sensitive command output.
- Host permission and sandbox configuration.

### Adversaries and failure modes

- An agent that is mistaken, over-autonomous, prompt-injected, or actively attempts to bypass a gate.
- Untrusted repository files, scripts, dependencies, hooks, skills, and tool output.
- Parallel workers or sessions that race or replay stale records.
- A user disabling hooks, changing host permissions, or editing project state.
- A compromised host process or same-user process with equivalent filesystem privileges.

### Out of scope

Softrune cannot defend against a compromised operating system, administrator/root, kernel, host application, or trusted adapter binary. The product must disclose this boundary rather than imply stronger guarantees.

## 3. Trust zones

| Zone | Examples | Trust |
|---|---|---|
| Z0: untrusted project workspace | source tree, `.softrune/` when agent-writable, project config, task files | Agent-writable; never authoritative for evidence integrity |
| Z1: host-controlled policy | native sandbox, permission rules, trusted hook registration, plugin trust state | Authoritative only to the extent the host documents and enforces it |
| Z2: protected runtime service | runtime-owned store and runner reached through a host-enforced boundary | Potentially authoritative after host conformance tests |
| Z3: human approval | explicit host confirmation for a scoped action | Authoritative only for the approved action and parameters |

The agent may propose changes to Z1 policy but cannot silently weaken it. Softrune must not place a secret signing key in Z0 or expose it to the model/tool process.

## 4. Required architecture

The core runtime is host-neutral. Each adapter implements a narrow security bridge:

- `capabilities()`: returns observations from live host APIs/configuration, not a user-editable project manifest.
- `executeCheck(request)`: asks the host to execute an allowlisted check under the host's current sandbox and permission policy.
- `readEvidence(id)`: reads an immutable record from protected runtime storage.
- `writeEvidence(record)`: writes a record to protected storage, unavailable to ordinary agent-controlled filesystem tools.
- `requestApproval(request)`: asks the host/user to approve a specific action, target, parameter digest and expiry.
- `verifyBoundary()`: proves the active adapter's protected-state claim through a host-specific conformance probe.

The core must not accept a boolean such as `trusted: true`, `integrity: "verified"`, or a caller-supplied attestation string as proof. The adapter's protection claim is a capability backed by a tested enforcement mechanism.

### Evidence flow

1. Core selects a named check from validated, trusted configuration.
2. Adapter resolves the check against an allowlist and current host policy.
3. Host executes it; agent-supplied shell strings are never accepted.
4. Runtime receives exit status, bounded output digests, command identity, source identity, run/task/check IDs, and host execution context.
5. Protected store creates a write-once evidence record and returns its opaque ID.
6. Completion reads records from the protected store itself. The agent supplies IDs at most; it never supplies record contents or pass statuses.
7. Runtime checks freshness and gate binding before transitioning the run.

No adapter may claim protected evidence if step 5 is merely a write into an agent-writable project directory.

## 5. Capability model and fail-closed behaviour

Capabilities are independent. Do not collapse them into one `secure` flag.

| Capability | Values | Meaning |
|---|---|---|
| `native_permissions` | `enforced`, `partial`, `unavailable`, `unknown` | Host's normal tool permission boundary |
| `command_sandbox` | `enforced`, `partial`, `unavailable`, `unknown` | Execution containment for named checks |
| `hook_enforcement` | `enforced`, `fail_open`, `disabled`, `unavailable`, `unknown` | Lifecycle hook behaviour |
| `protected_state` | `enforced`, `unavailable`, `unknown` | Agent cannot write/replace runtime-owned evidence |
| `approval_binding` | `enforced`, `partial`, `unavailable`, `unknown` | Approval binds to action, target, parameters, and expiry |
| `adapter_integrity` | `verified`, `unverified`, `unknown` | Installed adapter code identity/version was verified |

A capability may be `enforced` only when the adapter has a documented host mechanism and passes a conformance test against the installed host version. Unknown is not equivalent to enforced.

**Policy:**
- If `protected_state !== enforced`, local verification records are diagnostic only. They cannot satisfy authoritative completion gates.
- If command sandboxing is unavailable, checks still run only under the host's ordinary permissions and the UI must disclose this before execution.
- If hooks fail open or are disabled, Softrune reports instruction-only enforcement. It must not claim automatic stop-gate enforcement.
- If approval binding is partial or unavailable, high-risk operations continue to require the host's own confirmation. A conversational "yes" is not a reusable approval token.
- If adapter integrity is unverified, protected-state claims are disabled.
- A host adapter may expose stronger capabilities than another; portability never means identical security.

## 6. Host adapter conformance suite

Every adapter release must test the exact supported host version. A capability claim is per host version and execution mode, not a permanent property of the brand.

Required probes:

1. **Workspace write denial:** attempt to write, truncate, rename, replace, and symlink the protected evidence path through every agent-accessible file and shell tool. Each must be denied.
2. **Runtime write success:** the trusted runtime bridge can create an evidence record.
3. **Read policy:** determine whether the agent can read evidence. Reading may be allowed, but write/replace must be denied.
4. **Replay:** an evidence ID from another run/task/source revision cannot satisfy a gate.
5. **Fabrication:** agent-authored JSON with a plausible runner name and digest is rejected.
6. **Mutation after write:** attempts to edit, replace, unlink, or swap the record are denied or detected cryptographically by the protected service.
7. **Hook disablement:** disabling hooks changes the reported capability state; no silent fallback to "enforced".
8. **Permission downgrade:** switching to a bypass/full-access mode invalidates the protected-state claim unless the protected service remains independently isolated.
9. **Approval scope:** an approval for one action/target/parameter digest cannot authorize another.
10. **Failure mode:** bridge crash, timeout, malformed response, stale host session, or unavailable store fails closed for authoritative gates.

The suite must include integration probes against a real host, not only mocked unit tests. CI mocks validate core behaviour but do not certify host enforcement.

## 7. Per-host initial posture

These are design expectations, not verified capabilities. Do not advertise any host as protected until the conformance suite passes.

| Host | Likely useful controls | Initial protected-state posture |
|---|---|---|
| Claude Code | Permission rules, sandbox, hooks, plugin installation | `unknown`; hooks alone do not isolate project files |
| Cursor | Run modes, command hooks, workspace rules | `unknown`; Cloud Agent and local modes require separate tests |
| OpenAI Codex | Sandbox modes, approval policy, trusted hooks | `unknown`; verify writable roots and hook trust behaviour |
| Google Antigravity | Request Review, command hooks, sandbox policy | `unknown`; fail-open user hooks cannot establish protection |

A host may provide a trusted plugin/tool execution facility in a future release. The adapter should use it only after verifying that the model-controlled tools cannot invoke equivalent writes or obtain its secrets.

## 8. Persistence design

- Project workspace state is a cache and collaboration surface, not the root of trust.
- Protected records live outside the agent-writable workspace, under host/runtime control.
- The protected store exposes narrow operations, not arbitrary path reads/writes.
- Evidence records are immutable. Corrections append a superseding record; they do not edit prior evidence.
- Each record binds: schema version, opaque ID, run ID, task ID, check ID and revision, source-state digest, normalized command digest, execution result, timestamps, runner build identity, adapter/host version, and provenance class.
- Record IDs are unguessable identifiers but not credentials. Authorization is enforced by the store, not secrecy of IDs.
- A keyed MAC/signature is useful only when its key remains inaccessible to the agent and verification occurs in trusted code. A key in project files, environment variables visible to the agent, or the same writable process is not a trust boundary.
- Do not store raw stdout/stderr by default. Keep bounded output ephemeral and redact before presentation.
- Project state may contain evidence references and summaries; it must not contain the signing key or authority to mint a passing result.

## 9. Approval design

Approvals are separate from evidence. An approval record binds:
- action type;
- canonical target;
- normalized parameter digest;
- risk classification;
- one-time or explicitly bounded scope;
- issued and expiry timestamps;
- decision and approving principal;
- host session and policy revision.

An approval cannot make an unsuccessful verification pass. A passing verification cannot authorize a deployment. The two are separate gates.

## 10. Migration from the current prototype

1. Keep the existing filesystem evidence runner available as a **local diagnostic mode** only.
2. Mark its `runner.integrity: "unverified"` records non-authoritative.
3. Remove any completion path that upgrades those records to trusted gates.
4. Introduce the adapter bridge contract and capability report.
5. Build one adapter end-to-end and run the hostile write/replay/fabrication probes.
6. Enable authoritative gate completion only for a host/version/mode whose conformance report is current and passing.
7. Other hosts retain diagnostic verification plus an explicit disclosure that completion gates cannot be enforced by the runtime.

Do not build all four adapters in parallel. Prove one complete path, then generalize the contract.

## 11. Release criteria

No production or public beta release may claim tamper-resistant verification until:
- at least one host adapter has passed all applicable conformance probes;
- protected storage and runner execution are not writable/invokable equivalently by the agent;
- bypass mode and hook disablement are detected;
- replay and cross-run evidence tests pass;
- user-facing capability reporting is accurate;
- an external security review has examined the trust boundary and threat model.
