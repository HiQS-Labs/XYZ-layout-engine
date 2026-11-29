---
title: Reference artwork family guide intake (issue 108, skill 1)
status: Handoff approved — pilot limitations open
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
| Choice B guide approved; holdout evaluated before approval and blind clustering failed. | Hand off the approved guide and documented limitations; issue remains open. |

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

1. The pilot decks are public repository assets. Record their `public-pilot` classification and the provider/model and destination used for multimodal execution; this does not grant permission for private inputs. Implementation and local checks do not wait for pilot provider selection.
2. For private artwork, default deny transmission, including cloud-hosted agent image viewers and contact sheets, until the operator explicitly authorizes the provider, model, exact material, purpose and retention destination and a receipt is recorded. If cloud use is declined, use a configured local multimodal model or a human-led local inference workflow that records observations; a local image viewer alone is not a model. Otherwise stop the pilot cleanly. Keep sensitive artifacts out of commits and public receipts.
3. Operator selects a proposed family and resolves conflicts, unsupported features and deliberate adaptation. Preserve unsupported style in the guide and label the gap.
4. Assign the sealed holdouts for downstream Skill 2 single use, pending coordinator custody and timing coordination. This does not block Skill 1 implementation or sealed handoff; no lane unseals until custody is agreed. If independence is inadequate, label evidence limited and do not claim a valid holdout.

## Table of contents

- [Phase 1: inventory, grouping and sealed split](#1-inventory-grouping-and-sealed-split)
- [Phase 2: resumable family inference](#2-resumable-family-inference)
- [Phase 3: integration and pilot acceptance](#3-integration-and-pilot-acceptance)

## Phases and gates

### 1. Inventory, grouping and sealed split

Stage the 20 primary PNGs and their Chromium siblings as anonymous copies, plus exact duplicate, corrupt and unsupported SVG controls. Inventory every entry with opaque ID, hash where readable, type and terminal status/reason. V1 accepts PNG; account for PDF and SVG as unsupported rather than build a rasterizer. Preserve source-to-copy mapping only in the custodian workspace.

Before drafting, a non-drafting custodian uses source lineage to group each slide with its backend sibling and exact SHA-256 duplicates; a local non-LLM comparison can flag additional candidates, but does not prove absence of near duplicates. Human-only adjudication outside the drafting session resolves candidates; uncertain pairs remain together or are excluded. No pixels, contact sheets, family labels or observations from this step enter drafting context. Freeze a seeded group split and sealed key before any drafting-model image access; reserve two independent groups per family, with siblings indivisible. Reconcile all entries and disjoint assignments; if group identity or sufficient independent groups cannot be established, stop rather than claim a valid holdout. Validate input-root containment, regular files, symlink escapes and bounded reads using existing `tools/request.mjs` patterns where applicable. Validate bounded PNG readability for 8-bit RGB and RGBA; Chromium siblings are RGB and `tools/spike/assets.mjs` inspectPng accepts only RGBA, so do not use it as the reference validator. Reject corrupt or unsupported encodings with a reason; use an existing suitable decoder if available, otherwise minimal validation sufficient to establish readability, not a new general PNG framework.

Physically separate custodian storage (originals, holdout pixels, source map, full split and key) from a drafting root containing only anonymous derivation copies, controls and a holdout-free checkpoint. Run drafting in a fresh isolated environment with filesystem access restricted to the drafting root and only necessary instructions/tools: no repository checkout, original guides, custodian root, prior context, source paths, network retrieval of originals, or ambient credentials. Directory names or prompt instructions alone are not confinement. Before use, verify denied access to custodian and original paths and absence of mounts, symlink escapes and access-capable tools; record the isolation mechanism and negative probes. If enforcement cannot be demonstrated, stop the blind pilot. Custodian alone retains the full reconciliation. Public sources are still withheld to preserve blindness.

### 2. Resumable family inference

Implement `skills/reference-intake/SKILL.md` and one small local Node helper `tools/reference-intake.mjs` for deterministic inventory, bounded paths, grouping/split records and atomic checkpoints; no service, database or concurrent-writer lock. The custodian performs the split; only derivation records enter the drafting checkpoint. Process two derivation groups per batch, seeded and interleaved by custodian so both sides of the interruption contain both families without revealing labels. Persist input pins, completed batch IDs, observations and decisions by temporary file and atomic rename; resume validates pins/configuration and skips completed batches. Changed inputs require explicit reconciliation. A mid-batch crash discards uncommitted partial work and replays the batch idempotently; demonstrate this with a targeted existing canary and no double counting.

Count unique files by distinct content hash among readable eligible PNGs, not paths; duplicate copies are accounted for but count once. Count visual groups separately, with backend siblings and duplicates indivisible. The full pilot has 40 distinct-hash PNGs in 20 groups; four groups are reserved, leaving 16 derivation groups and, for this corpus, 32 distinct eligible derivation files. Report inspected unique files / eligible unique files within the derivation root and groups completed / eligible groups separately; a file counts inspected only when actually inspected, not merely grouped. Chromium siblings are the known near-duplicate controls; exact duplicate, corrupt and SVG controls have explicit terminal statuses. Custodian reconciles full counts without exposing holdout IDs or counts to drafting.

Interrupt after half the derivation groups, terminate and resume from checkpoint, and compare accounting with an uninterrupted control. Record actual inspection events to prove completed batches are not revisited, and show observations from both sides survive into final assignments and guide citations. Do not demand identical nondeterministic prose. The drafting prompt asks for evidence-based candidate families and conflicts without a family count or key. Freeze proposals before custodian scoring: exactly two families and 100% derivation-group assignment agreement are pilot evaluator assertions, not hints. Report ambiguity and errors. Operator selects one; draft the guide using the design profile and system rules, citing opaque IDs and exceptions for material rules, distinguishing measurement, observation, inference and decision; single-example rules are tentative. Independently audit citations and isolation evidence.

### 3. Integration and pilot acceptance

Skill 1 authors the selected family guide in the private workspace, keeping root `DESIGN.md` untouched and following its heading profile. Preserve observed style; identify any conflict with `SYSTEM-INSTRUCTIONS.md` as an explicit reference exception for operator resolution, not permission to override repo design rules. Use `skills/design-intake/SKILL.md` to translate it into the pilot fixture, pinning guide hash. Preflight schema requires 2–12 palette roles including paper and ink and exactly display/body type roles; invalid schema throws, it is not an unsupported report. Capture every material rule that cannot be represented as a requirement with `status: "unsupported"`, `target: null` and exact guide quote; do not force excess palette/type roles into the schema or silently substitute style. Fixture and guide are subject to existing bounded input limits. Run capabilities and check with `--craft`; distinguish schema failure, unsupported/pending, craft and render/visual checks.

Handoff to Skill 2: approved guide and SHA-256, authorized derivation evidence index, decisions, fixture and preflight report, plus a sealed receipt with pinned holdout inventory and disjointness and zero-access evidence. `sealed-handoff` means staged and verified, not evaluated; downstream custody and timing remain pending coordination. Skill 1 can complete its lane with this status. Overall pilot acceptance remains pending until the single-use evaluation is performed. If a coordinator explicitly reassigns consumption to this lane before unsealing, record `evaluated` and the result instead.

After guide and criteria are frozen, an independent evaluator in a fresh session receives only the selected guide and one anonymous representative per reserved group in randomized order, without key, source names or labels. Record one selected-family yes/no/abstain per group before custodian reveals the key. Two positives and two negatives must all be correct; abstentions and uncertainty are recorded and count as non-pass. Record confusion counts and a single-use receipt; never retune or rescore these holdouts. This is not a general accuracy estimate. Insufficient groups or authorization means incomplete evaluation. Skill 2 owns fresh-content calibration.

## Pilot procedure and acceptance evidence

The following existing commands are read-only and executable from the repo root; actual inference/resume commands must be documented by the implementing change once its interface exists. No guessed CLI is an acceptance receipt.

```sh
node tools/intake.mjs capabilities
node tools/intake.mjs check temp/gh108-reference/fixture.json --backend satori --format png,html --craft
utils/pdda/pdda.sh run
```

The check command is applicable only after an authorized guide and fixture exist; unsupported findings are an expected blocking result, not a render pass. For implementation, record the exact preparation, split, batch, interruption, resume and uninterrupted-control commands and exit codes, tool versions, sanitized receipts and expected versus observed results. Use the enforced isolated drafting environment described above. Add duplicate, near-duplicate, corrupt/unreadable and unsupported-format controls without altering originals. Record hashes and map every file to one terminal status, including skips. At halfway preserve checkpoint and actual process termination evidence; compare resumed and control inventories, group assignments and completed IDs, accounting for nondeterministic prose separately.

Acceptance requires: all source entries accounted for across restart; duplicate groups never cross the split; observed inspected/eligible unique counts; two families recovered against the sealed key despite common topic; traceable rules and explicit assumptions; operator selection and cloud authorization receipt if applicable; a verified sealed-handoff receipt for lane completion, with the one-time holdout check pending for overall pilot acceptance; an existing intake preflight demonstrating both supported mappings and any actual unsupported gaps. Keep public receipts free of private pixels, filenames and identifying metadata. Report skipped checks and their cause. First run relevant existing checks. The budget permits one test file, four tests, 60 seconds and zero workflows; extend an existing plain `test()` in `tools/spike/test/canaries.test.mjs` for a named material failure mode where appropriate. A budget increase needs the issue URL, failure mode and why an existing test cannot be extended, plus budget history; no duplicate suite.

## Independent review and dispositions

Agy independent review of plan at `94b7d83`: **Changes requested**. Source checked the two deck READMEs, intake skill, adapter and CLI, request bounds, ignored workspace, PDDA and test budget. Dispositions: corrected pair and PNG pilot; isolated pre-split grouping from drafting; gated cloud-hosted viewers; specified a lean helper, checkpoint comparisons, mid-batch recovery and measurable separation; specified schema failures versus unsupported requirements, guide/fixture ownership and handoff; added contents and budget details. The review's proposed universal perceptual-hash threshold is not assumed reliable: known sibling lineage plus isolated adjudication is auditable for this corpus, with uncertainty grouped or excluded. A lock is deferred for the single-operator local workflow; concurrent writes are unsupported. No PDF extraction is required for this PNG pilot. `risk: 2` describes the local public-deck plan; private image disclosure is a separate one-way-door risk and requires explicit authorization.

## Resume and review

The local helper is implemented and the operator approved the frozen Choice B guide for handoff. Blind family recovery failed, the single-use holdout was consumed before approval, and the preflight remains unsupported. Any private cloud transmission requires authorization. The coordinator owns shared ledger, task rating and issue lifecycle; do not mark the issue complete from this lane alone. After implementation record commands, exit codes, sanitized receipts and unresolved evidence here.

### Second Agy review dispositions (plan at `0292b98`)

- **Isolation:** accepted physical separation and enforceable confinement, including original repo guides and network/tool access; a folder boundary alone is insufficient. Negative probes are required before drafting.
- **Continuity and counts:** accepted interleaving, observation/citation continuity, no reinspection, mid-batch replay and explicit file/group denominators. Sibling lineage supplies the near-duplicate control.
- **Holdouts:** accepted distinct sealed-handoff and evaluated states and blind protocol; assigned downstream single use pending coordination, rather than blocking implementation on custody. Overall evaluation remains open.
- **PNG:** accepted RGB and RGBA support. Review suggested a specific signature/IHDR/chunk-CRC implementation; require actual bounded readability instead, using a suitable existing decoder or minimal mechanism. Header/CRC checks alone do not prove decodability.
- **Blind discovery and helper:** accepted post-freeze two-family scoring without a count hint and a small deterministic helper. Avoid prescribing implementation internals beyond the observable contracts.
- **Privacy:** accepted distinction between public pilot and private inputs, including cloud viewers and a viable local inference alternative. Recording public pilot provider is provenance, not a claim that public files require private-data consent. Implementation is independent of pilot authorization.
- **Earlier resolved findings:** retained correct same-topic sources, intake schema distinction, test budget and no universal perceptual threshold; no additional framework, lock or PDF rasterizer is justified by the evidence.

### Implementation progress (2026-11-28)

A safety-first workflow entry point now records the approved privacy, isolation and handoff gates. It explicitly marks itself incomplete: no inventory/split/checkpoint helper, inference, operator selection, sealed receipt or pilot exists yet. Baseline `node tools/intake.mjs capabilities` succeeded and reports recipe 1.0.6. The graph index points at a different checkout and excludes `tools/`; the plan and local source were used for this lane. Continue by implementing and verifying the helper and focused interruption canary before attempting the pilot. A blind pilot additionally needs demonstrable filesystem and network confinement and coordinator agreement on holdout custody.

### Partial inventory implementation (2026-11-28)

`node tools/reference-intake.mjs inventory examples/2026-10-29-talk-deck ${TMPDIR}gh108-inventory-smoke.json` exited 0 on Node v22.22.3; it accounted for 47 entries as unsupported or PNG decoding not implemented. This public, non-blind smoke is not a pilot. The inventory hashes bounded regular files and records skipped entries; it does not yet validate PNG readability, group, split, checkpoint batches or resume. The existing canary is extended for duplicate hashes, unsupported inputs, symlink rejection and atomic output. Full implementation and pilot acceptance remain open.

### Local helper implementation (2026-11-28)

The helper now inventories bounded RGB/RGBA PNGs, checks chunk integrity and decompresses scanlines, rejects unsupported inputs, enforces complete adjudicated grouping and exact-duplicate cohesion, and creates a seeded two-group-per-family holdout with interleaved derivation. The checkpoint commits two groups at a time after recorded per-file observations, pins the derivation inventory and configuration, refuses replay and changed inputs, and reports distinct-hash and group counts. It is single-writer; human adjudication and private remapping remain required. See the skill for the exact JSON contracts and commands.

Public non-blind smoke: `node tools/reference-intake.mjs inventory examples/2026-10-29-talk-deck ${TMPDIR}gh108-inventory-check.json` exited 0: 22 eligible PNGs, 25 skipped. `utils/pdda/pdda.sh run` exited 0 in observe mode with 44 existing governance/changelog/issue-state warnings. The existing canary covers a synthetic killed process after unrelated partial work, committed batch preservation, resumed/control equivalence, duplicate rejection and changed-input refusal; this is synthetic verification, not the isolated pilot or proof of actual human inspection. Blind pilot and sealed handoff remain pending isolation and custody coordination.

### Final QA remediation (2026-11-28)

Checkpoint configuration now rejects extra fields, and resume validates pinned contents and replays committed batches. CLI output containment resolves symlinked parents, duplicate observations and invalid batch indices are rejected. The existing canary exercises CLI inventory, init, commit, status and adjacent batch resume, including rejected symlink output and corrupt checkpoint. A separate synthetic `node --input-type=module -e '…'` invocation exercised the actual `split` CLI: exit 0, four holdout and two derivation groups. This is not an isolated blind pilot or a helper interruption test; those acceptance and sealed-handoff evidence remain open. `utils/pdda/pdda.sh hardcoded-paths` exited 0 after correcting the historical receipt path.

### Choice B guide draft (2026-11-28)

The operator selected beige ground, navy text and orange accents for reference intake and later approved the unchanged guide hash for handoff. The exactly-two blind clustering result remains failed. The lane draft, pinned fixture, preflight and limitations are in `docs/gh108-reference-intake/`. Preflight exits 1 for unverified palette and font fidelity, unsupported connectors, and a missing deck header/footer in the probe; craft reports no findings. The initial draft was not rendered. Its receipt records an inadvertent exposure to two additional derivation descriptions, limiting isolation claims. The coordinator assigned the single-use holdout to this lane in response to the operator request; it was evaluated on the frozen draft before subsequent operator approval of the same hash. The holdouts are consumed and cannot serve as unseen downstream validation. See the holdout receipt and custodian receipt for limitations.

### Shared intake ownership

The operator assigned the reference-intake coordinator ownership of shared #108 intake and the RELEASES ledger. The issue-wide capture and generated database/dump therefore travel on this branch; the other skill lane owns its separate implementation.
