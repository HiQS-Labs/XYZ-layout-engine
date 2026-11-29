---
title: Reference artwork family guide intake (issue 108, skill 1)
status: Planning — awaiting pilot inputs and plan review
created: 2026-11-28
updated: 2026-11-28
owner: Design lane
goal: Derive one evidence-traced family guide from a resumable, privacy-preserving artwork intake.
gh_issue: 108
source: https://github.com/HiQS-Labs/XYZ-layout-engine/issues/108
doc_type: feature
effort: 4
complexity: 4
risk: 2
phases: 3
roadmap_exempt: true
---

## Status

| What was just completed | What's next |
|---|---|
| Issue and local intake recon completed at b9a7ee1; pilot inputs are not confirmed. | Coordinator reviews this lane plan and resolves the two-deck source and privacy decisions before implementation. |

## Scope and bet

Derive a family-specific DESIGN.md from local artwork, then hand it to existing design intake. Assume an agent can recognize repeatable visual rules from a bounded, grouped sample without confusing common subject matter with style. Tradeoff: manual visual judgment is auditable but not deterministic; leakage or sparse evidence can make its confidence false. Local plan and implementation are Easy to reverse; disclosure of private images is a one-way door and needs explicit authorization. No renderer expansion, model training, paid generation, shared intake/ledger changes, or skill 2 implementation belongs to this lane. Coordinator owns shared intake, ledger, cross-lane integration and final issue lifecycle.

Simplest mechanism: a repo-local skill and a local manifest/checkpoint using existing filesystem and image tools; preserve the existing trusted intake adapter. Check installed tools first; add no service, model SDK, database or generic framework without a demonstrated unmet need. Record any necessary dependency and rationale in the implementation review. A skill may instruct a human/agent; no existing command currently implements reference inference, so commands for the future skill cannot honestly be prescribed yet.

## Recon and evidence

- Live issue #108 (including comment) read 2026-11-28; its agreed pilot is two ten-slide decks on the same topic, anonymized names and hidden original guides, plus duplicates, unreadable and unsupported inputs, interruption halfway and resume. Operator selects family and conflicts. Original guides must not be visible to the drafting model.
- Verify context supplied by parent: graph project is another checkout at 4ea8801, generation 2026-10-13, stale against b9a7ee187b9325f207346c62e7da963783931582; search `design intake` returned zero, tools/ excluded, no recorded skills/design-intake gap. No call chain established; local source fallback is authoritative for this plan, not a complete graph audit.
- `skills/design-intake/SKILL.md` translates an existing guide as untrusted design input, pins its hash, records material requirements and unsupported items, and uses local preflight and standard render; it does not infer a guide. `tools/recipes/design-intake.contract.md` defines the data-only adapter and blocking unsupported requirements. `node tools/intake.mjs capabilities` at this checkout reports 1.0.6, single Barlow Condensed family, absolute layout, solid fills, text and PNG artwork; multiple fonts, gradients, arbitrary CSS, remote assets and responsive layouts are unsupported. Contract document names 1.0.2: recheck version drift before implementation, not a claim of equivalence.
- `examples/2026-10-29-talk-deck/README.md` describes ten slides on image rerolling and the engine; `examples/2026-11-23-beyond-the-prompt/README.md` describes ten slides on interface promises and analogy. Both PDFs exist locally, but same-topic equivalence is **not established**; do not silently substitute them for the agreed pair. `examples/2026-11-20-layout-engine-deck/README.md` describes fifteen slides and two theme exports, so these are not the specified pair. `pdfinfo` unavailable; slide counts here are README claims, not independently measured PDF page counts. Locate and verify the intended two source decks with the coordinator/operator. No pilot has run.
- `SOP.md` covers asset generation and publication; no generation or publication is authorized by this plan. `PROJECT/PDDA.md` governs this active document; roadmap exemption prevents a lane document competing with coordinator-owned issue intake.

## Decisions before pilot

1. Operator/coordinator identifies the exact two same-topic decks and confirms ownership/permission to process, expected family labels kept in a sealed answer key, and permitted destination. Do not treat repo presence as permission to send private material elsewhere.
2. Operator chooses local-only processing or explicitly authorizes the named cloud provider, model, exact images/contact sheets, purpose and retention destination before any transmission. Without authorization, stay local or stop; metadata and contact sheets can themselves be sensitive. Keep private source, key, manifests, intermediate images and receipts under an authorized ignored location; do not commit them or expose identifying paths in public artifacts.
3. Operator selects a proposed family and resolves conflicts, unsupported features and any deliberate adaptation. Preserve unsupported style in the guide and label the gap; never quietly normalize it to renderer capability.
4. Agree holdout group count and recognition criterion before inspection. If too few independent groups exist, label evidence limited and do not claim a valid holdout. The selected family guide and evidence handoff go to skill 2; that lane owns calibration and its own approvals.

## Phases and gates

### 1. Inventory, grouping and sealed split

Inventory every file within the authorized input root, including unreadable and unsupported entries, with stable opaque ID, content hash where readable, type, status and explicit reason. Define whether a PDF page is a reference unit and retain source-to-page lineage; do not confuse file count with artwork count. Exact hash groups and visually reviewed near-duplicate groups must remain indivisible across splits; document uncertainty and operator adjudication. Freeze a seeded group split and sealed key before any drafting-model pixel access. Keep holdout pixels and original guides inaccessible to drafting context, prompts, retrieval and contact sheets. Record eligible unique derivation groups and inspected count with explicit denominator; skipped/unreadable items are accounted for separately. Gate: reconcile source inventory, split disjointness and exclusion receipts before drafting.

### 2. Resumable family inference

Process derivation groups in bounded batches. Persist manifest version, input hashes, group/split assignments, batch status, observed evidence and decisions atomically after each batch; checkpoint only completed work. On resume verify pins and configuration; changed or missing input requires explicit invalidation/reconciliation, not silent reuse. Stop after half the eligible derivation groups, terminate the process/session, restart from the same checkpoint and compare final accounting with an uninterrupted control. Handle interruption during a batch without double counting or losing records. Propose multiple families and conflicts without revealing the key. Operator selects one. Draft a project guide following `DESIGN.md` profile and `SYSTEM-INSTRUCTIONS.md`, citing opaque artwork IDs and exceptions for every material rule; distinguish measurement, observation, inference and operator decision, and mark single-example rules tentative. Gate: independently audit citations against derivation images and verify no holdout or original guide entered drafting context.

### 3. Integration and pilot acceptance

Pass the selected guide and its pinned hash to `skills/design-intake/SKILL.md`; enumerate all material requirements in the fixture and use the existing capabilities/check route. Show unsupported requirements with their real meaning and a concrete gap, not a substituted aesthetic. Preserve guide, lineage, decisions and handoff in the authorized location. Separately reveal sealed holdouts once after guide selection for a family-recognition check against the predeclared criterion; record successes, failures and limits, not an accuracy claim from one example. Coordinator combines results with skill 2's fresh-content calibration and REVIEW publication; this lane does not edit its files. Gate: operator reviews family selection, guide, unresolved gaps and handoff; report incomplete if any required evidence or authorization is missing.

## Pilot procedure and acceptance evidence

The following existing commands are read-only and executable from the repo root; actual inference/resume commands must be documented by the implementing change once its interface exists. No guessed CLI is an acceptance receipt.

```sh
node tools/intake.mjs capabilities
shasum -a 256 examples/2026-10-29-talk-deck/deck.pdf examples/2026-11-23-beyond-the-prompt/renders/riso/deck.pdf
node tools/intake.mjs check temp/gh108-reference/fixture.json --backend satori --format png,html
utils/pdda/pdda.sh run
```

The hash command identifies candidate files only; it neither approves them nor proves the agreed pair. The check command is applicable only after an authorized guide and fixture exist; unsupported findings are an expected blocking result, not a render pass. For implementation, record the exact preparation, split, batch, interruption, resume and uninterrupted-control commands and exit codes, tool versions, sanitized receipts and expected versus observed results. Use anonymous copies and hide guides/key outside every drafting input root. Add duplicate, near-duplicate, corrupt/unreadable and unsupported-format controls without altering originals. Record hashes and map every file to one terminal status, including skips. At halfway preserve checkpoint and actual process termination evidence; compare resumed and control inventories, group assignments and completed IDs, accounting for nondeterministic prose separately.

Acceptance requires: all source entries accounted for across restart; duplicate groups never cross the split; observed inspected/eligible unique counts; two families recovered against the sealed key despite common topic; traceable rules and explicit assumptions; operator selection and cloud authorization receipt if applicable; a one-time holdout check or explicit insufficient-evidence outcome; an existing intake preflight demonstrating both supported mappings and any actual unsupported gaps. Keep public receipts free of private pixels, filenames and identifying metadata. Report skipped checks and their cause. Test additions must name a material failure mode (especially split leakage or crash recovery), demonstrate why existing checks miss it, and comply with `test-budget.json`; first run relevant existing checks.

## Resume and review

This is a plan only; no implementation, pilot, cloud transmission, guide approval or integration has occurred. Next: coordinator verifies the intended deck pair and permissions, reviews plan, and arranges independent plan QA under the applicable start-task workflow. Record reviewer verdict and disposition here before execution. The requested start-task workflow also calls for task rating and ledger pickup; coordinator owns those shared records, so no rating or pickup is invented in this lane. After implementation, update this status with exact evidence and remaining blockers; do not mark issue complete from this lane alone.
