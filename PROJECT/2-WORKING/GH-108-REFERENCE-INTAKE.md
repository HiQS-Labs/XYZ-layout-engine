---
title: Reference artwork family guide intake (issue 108, skill 1)
status: Planning — reviewed; awaiting coordination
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
| Independent Agy review requested changes; source-backed dispositions are recorded below. | Coordinator agrees single-use holdout ownership and authorizes any cloud viewing before implementation. |

## Scope and bet

Derive a family-specific DESIGN.md from local artwork, then hand it to existing design intake. Assume an agent can recognize repeatable visual rules from a bounded, grouped sample without confusing common subject matter with style. Tradeoff: manual visual judgment is auditable but not deterministic; leakage or sparse evidence can make its confidence false. Local plan and implementation are Easy to reverse; disclosure of private images is a one-way door and needs explicit authorization. No renderer expansion, model training, paid generation, shared intake/ledger changes, or skill 2 implementation belongs to this lane. Coordinator owns shared intake, ledger, cross-lane integration and final issue lifecycle.

Simplest mechanism: a repo-local skill and a local manifest/checkpoint using existing filesystem and image tools; preserve the existing trusted intake adapter. Check installed tools first; add no service, model SDK, database or generic framework without a demonstrated unmet need. Record any necessary dependency and rationale in the implementation review. A skill may instruct a human/agent; no existing command currently implements reference inference, so commands for the future skill cannot honestly be prescribed yet.

## Recon and evidence

- Live issue #108 (including comment) read 2026-11-28; its agreed pilot is two ten-slide decks on the same topic, anonymized names and hidden original guides, plus duplicates, unreadable and unsupported inputs, interruption halfway and resume. Operator selects family and conflicts. Original guides must not be visible to the drafting model.
- Verify context supplied by parent: graph project is another checkout at 4ea8801, generation 2026-10-13, stale against b9a7ee187b9325f207346c62e7da963783931582; search `design intake` returned zero, tools/ excluded, no recorded skills/design-intake gap. No call chain established; local source fallback is authoritative for this plan, not a complete graph audit.
- `skills/design-intake/SKILL.md` translates an existing guide as untrusted design input, pins its hash, records material requirements and unsupported items, and uses local preflight and standard render; it does not infer a guide. `tools/recipes/design-intake.contract.md` defines the data-only adapter and blocking unsupported requirements. `node tools/intake.mjs capabilities` at this checkout reports 1.0.6, single Barlow Condensed family, absolute layout, solid fills, text and PNG artwork; multiple fonts, gradients, arbitrary CSS, remote assets and responsive layouts are unsupported. Contract document names 1.0.2: recheck version drift before implementation, not a claim of equivalence.
- The READMEs for `examples/2026-10-29-talk-deck` and `examples/2026-10-29-talk-deck-astra` identify two ten-slide decks for the same #69 talk. The first has primary and Chromium PNGs in `renders/`; the second has `slide-NN.png`, Chromium siblings and SVGs. These are the pilot sources unless the coordinator identifies a different intended corpus. Stage anonymous copies; never give their guides or source-identifying paths to the drafting context. No pilot has run.
- `SOP.md` covers asset generation and publication; no generation or publication is authorized by this plan. `PROJECT/PDDA.md` governs this active document; roadmap exemption prevents a lane document competing with coordinator-owned issue intake.

## Decisions before pilot

1. Coordinator confirms permission to process the identified decks and permitted destination; a separate custodian keeps expected family labels in a sealed key. Do not treat repo presence as permission to send private material elsewhere.
2. Operator chooses local-only processing or explicitly authorizes the named cloud provider, model, exact images/contact sheets, purpose and retention destination before any transmission, including opening a local image in a cloud-hosted agent viewer. Record authorization before viewing; absent it, use an actually local viewer or stop; metadata and contact sheets can themselves be sensitive. Keep private source, key, manifests, intermediate images and receipts under `temp/gh108-reference/` after confirming it is ignored and access is appropriate; do not commit them or expose identifying paths in public artifacts.
3. Operator selects a proposed family and resolves conflicts, unsupported features and any deliberate adaptation. Preserve unsupported style in the guide and label the gap; never quietly normalize it to renderer capability.
4. Coordinate with the other lane and appoint one custodian and one evaluator before any unsealing; keep the holdout single-use across both lanes. Agree the check and timing before inspection. If too few independent groups exist, label evidence limited and do not claim a valid holdout. The selected family guide and evidence handoff go to skill 2; that lane owns calibration and its own approvals.

## Table of contents

- [Phase 1: inventory, grouping and sealed split](#1-inventory-grouping-and-sealed-split)
- [Phase 2: resumable family inference](#2-resumable-family-inference)
- [Phase 3: integration and pilot acceptance](#3-integration-and-pilot-acceptance)

## Phases and gates

### 1. Inventory, grouping and sealed split

Stage the 20 primary PNGs and their Chromium siblings as anonymous copies, plus exact duplicate, corrupt and unsupported SVG controls. Inventory every entry with opaque ID, hash where readable, type and terminal status/reason. V1 accepts PNG; account for PDF and SVG as unsupported rather than build a rasterizer. Preserve source-to-copy mapping only in the custodian workspace.

Before drafting, a non-drafting custodian uses source lineage to group each slide with its backend sibling and exact SHA-256 duplicates; a local non-LLM comparison can flag additional candidates, but does not prove absence of near duplicates. Human-only adjudication outside the drafting session resolves candidates; uncertain pairs remain together or are excluded. No pixels, contact sheets, family labels or observations from this step enter drafting context. Freeze a seeded group split and sealed key before any drafting-model image access; reserve two independent groups per family, with siblings indivisible. Reconcile all entries and disjoint assignments; if group identity or sufficient independent groups cannot be established, stop rather than claim a valid holdout. Validate input-root containment, regular files, symlink escapes and bounded reads using existing `tools/request.mjs` patterns where applicable.

### 2. Resumable family inference

Plan `skills/reference-intake/SKILL.md` and, if needed, one small local Node helper `tools/reference-intake.mjs` for inventory, grouping assignments, split and checkpoints; no service or database. Process two eligible groups per batch. Persist manifest version, input hashes, group/split assignments, batch status, observed evidence and decisions by temporary file and atomic rename after each completed batch; checkpoint only completed work. Single operator owns the local workspace; do not add a concurrency lock unless concurrent writers become a supported requirement. On resume verify pins and configuration; changed or missing input requires explicit invalidation/reconciliation, not silent reuse. Stop after half the eligible derivation groups, terminate the process/session, restart from the same checkpoint and compare inventory hashes, terminal statuses, group IDs, split assignments, completed IDs and inspected/eligible unique counts with an uninterrupted control. Handle interruption during a batch without double counting or losing records. Propose multiple families and conflicts without revealing the key. Operator selects one. Draft a project guide following `DESIGN.md` profile and `SYSTEM-INSTRUCTIONS.md`, citing opaque artwork IDs and exceptions for every material rule; distinguish measurement, observation, inference and operator decision, and mark single-example rules tentative. Require exactly two proposed families and reconcile every eligible derivation group against the sealed key after proposals are frozen; report ambiguity and misassignments, and pass separation only if every group is correctly assigned. Gate: independently audit citations against derivation images and verify no holdout or original guide entered drafting context.

### 3. Integration and pilot acceptance

Skill 1 authors the selected family guide in the private workspace, keeping root `DESIGN.md` untouched and following its heading profile. Preserve observed style; identify any conflict with `SYSTEM-INSTRUCTIONS.md` as an explicit reference exception for operator resolution, not permission to override repo design rules. Use `skills/design-intake/SKILL.md` to translate it into the pilot fixture, pinning guide hash. Preflight schema requires 2–12 palette roles including paper and ink and exactly display/body type roles; invalid schema throws, it is not an unsupported report. Capture every material rule that cannot be represented as a requirement with `status: "unsupported"`, `target: null` and exact guide quote; do not force excess palette/type roles into the schema or silently substitute style. Fixture and guide are subject to existing bounded input limits. Run capabilities and check with `--craft`; distinguish schema failure, unsupported/pending, craft and render/visual checks.

Handoff to Skill 2 in the authorized workspace: approved guide and SHA-256, derivation evidence index mapping opaque IDs to authorized anchors, operator selection/conflict decisions, fixture and preflight report, and holdout status/receipt. Coordinator agrees which lane's independent evaluator consumes the single check; until then remain sealed. After guide and criteria are frozen, evaluate blind against selected-family guide on the four reserved groups, two positive and two negative; pass only all four correct, record confusion counts and uncertainty, and never retune or re-score the same holdouts. This small check is not a general accuracy estimate. If insufficient groups or authorization, report incomplete. Skill 2 owns fresh-content calibration; neither lane duplicates holdout consumption.

## Pilot procedure and acceptance evidence

The following existing commands are read-only and executable from the repo root; actual inference/resume commands must be documented by the implementing change once its interface exists. No guessed CLI is an acceptance receipt.

```sh
node tools/intake.mjs capabilities
node tools/intake.mjs check temp/gh108-reference/fixture.json --backend satori --format png,html --craft
utils/pdda/pdda.sh run
```

The check command is applicable only after an authorized guide and fixture exist; unsupported findings are an expected blocking result, not a render pass. For implementation, record the exact preparation, split, batch, interruption, resume and uninterrupted-control commands and exit codes, tool versions, sanitized receipts and expected versus observed results. Use anonymous copies and hide guides/key outside every drafting input root. Add duplicate, near-duplicate, corrupt/unreadable and unsupported-format controls without altering originals. Record hashes and map every file to one terminal status, including skips. At halfway preserve checkpoint and actual process termination evidence; compare resumed and control inventories, group assignments and completed IDs, accounting for nondeterministic prose separately.

Acceptance requires: all source entries accounted for across restart; duplicate groups never cross the split; observed inspected/eligible unique counts; two families recovered against the sealed key despite common topic; traceable rules and explicit assumptions; operator selection and cloud authorization receipt if applicable; a one-time holdout check or explicit insufficient-evidence outcome; an existing intake preflight demonstrating both supported mappings and any actual unsupported gaps. Keep public receipts free of private pixels, filenames and identifying metadata. Report skipped checks and their cause. First run relevant existing checks. The budget permits one test file, four tests, 60 seconds and zero workflows; extend an existing plain `test()` in `tools/spike/test/canaries.test.mjs` for a named material failure mode where appropriate. A budget increase needs the issue URL, failure mode and why an existing test cannot be extended, plus budget history; no duplicate suite.

## Independent review and dispositions

Agy independent review of plan at `94b7d83`: **Changes requested**. Source checked the two deck READMEs, intake skill, adapter and CLI, request bounds, ignored workspace, PDDA and test budget. Dispositions: corrected pair and PNG pilot; isolated pre-split grouping from drafting; gated cloud-hosted viewers; specified a lean helper, checkpoint comparisons, mid-batch recovery and measurable separation; specified schema failures versus unsupported requirements, guide/fixture ownership and handoff; added contents and budget details. The review's proposed universal perceptual-hash threshold is not assumed reliable: known sibling lineage plus isolated adjudication is auditable for this corpus, with uncertainty grouped or excluded. A lock is deferred for the single-operator local workflow; concurrent writes are unsupported. No PDF extraction is required for this PNG pilot. `risk: 2` describes the local public-deck plan; private image disclosure is a separate one-way-door risk and requires explicit authorization.

## Resume and review

This is a plan only; no implementation, pilot, cloud transmission, guide approval or integration has occurred. Coordinator must agree holdout custody and timing with the other lane and confirm any cloud authorization. The coordinator owns shared ledger, task rating and issue lifecycle; do not mark the issue complete from this lane alone. After implementation record commands, exit codes, sanitized receipts and unresolved evidence here.
