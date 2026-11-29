---
status: Evaluated — limitations open
roadmap_exempt: true
title: GH-108 custodian staging receipt
created: 2026-11-28
updated: 2026-11-28
owner: Reference intake lane
goal: Record the mixed-deck pilot staging and its remaining boundaries.
---

# GH-108 custodian staging receipt

## Status

| What was just completed | What's next |
|---|---|
| Groups adjudicated; Choice B approved after single-use holdout evaluation. | Hand off the guide and explicitly report the failed clustering and isolation limits. |

2026-11-28; base `af014dcdb3322c0609c1402e2ecd3e4e785a56c6`. Classification: public-pilot. No images were viewed. Custodian staging is local, mode 0700, outside the checkout; its location and mapping are retained by the custodian. It is not a sealed handoff.

Preparation, reproducible from the base checkout: create a private temporary directory with `umask 077` and `tempfile.mkdtemp`; create an `inputs` child. For each slide 01–10 in each of the two source directories identified in the lane plan, copy the primary and Chromium PNGs under independently generated `secrets.token_hex(16) + '.png'` names. Save source-to-copy and slide-lineage mapping only alongside the private input directory. Copy one staged PNG as `duplicate.png`, write `not a png\n` to `corrupt.png`, and copy one source SVG as `unsupported.svg`. Run `node tools/reference-intake.mjs inventory "$CUSTODIAN/inputs" "$CUSTODIAN/inventory.json"` with the local private directory substituted for `CUSTODIAN`. Random names differ on reproduction; mapping and inventory are private. Inventory exited 0.

Inventory: 43 entries, 41 eligible paths, 40 distinct eligible hashes; one invalid PNG signature and one unsupported format. The duplicate adds one eligible path but no distinct hash. No inspection events occurred.

The known slide/backend lineage is retained in the private mapping, but independence of all slide groups has not been adjudicated. No seeded split, disjointness assertion, holdout key, derivation workspace or checkpoint has been produced. Human-only adjudication of any uncertain cross-slide relationships is required under the approved plan before freezing the split; this custodian was instructed not to visually inspect. A fresh T3 drafting agent also needs enforceable filesystem and network isolation, including negative probes. The exposed T3 delegation controls describe shared checkout or worktree and runtime modes, but provide no demonstrated restriction to a derivation root or denial of network and ambient credentials. No sandbox or zero-access claim is made. Continue only after both conditions are resolved; do not expose the private mapping or corpus to the drafting context.

### Custodian recheck (2026-11-28)

A separate custodian inspected a local contact sheet of the 20 primary images and checked the staged lineage. The review found reused visual material across source slides; slide lineage alone is therefore insufficient to establish independent groups. The overview does not resolve the extent of shared material or establish a defensible exclusion/grouping for every affected pair. No seeded split or derivation root was created, and no holdout independence is claimed. The contact sheet and source mapping remain in the private custodian workspace. Further full-resolution comparison and conservative adjudication are required before freezing the split. Drafting isolation and downstream custody also remain unverified.

### Custodian adjudication and staging (2026-11-28)

The custodian reviewed the 20 primary images at native resolution and used lineage for backend siblings and exact duplicates. Ambiguous cross-family whole-slide comparisons were excluded conservatively; shared embedded art was considered separately from whole-slide similarity. Twelve eligible paths were excluded, leaving 14 adjudicated groups. The approved helper's seeded split completed, and reconciliation and hash separation passed. The private lineage and sealed split remain in custodian storage.

A separate mode-0700 private derivation directory contains `inputs`, `config.json`, and an initialized `checkpoint.json`. The helper status reported 10 derivation groups, 20 unique eligible files, zero inspected, and zero completed groups; two invalid/unsupported controls are present. Copy integrity and separation from reserved hashes passed. The duplicate control was retained in custodian inventory; no reserved duplicate was copied into derivation.

This is staging, not a completed blind pilot. A subsequent local native analyzer measured the derivation images under an in-process default-deny policy; its synthetic and negative probes are recorded separately. The downstream custody, batch interruption, guide and intake handoff remain unverified.

### Local confinement probe (2026-11-28)

After dyld startup, a locally compiled C/zlib probe closed inherited descriptors above 2, cleared its environment, and called `sandbox_init` with a default-deny profile before opening input. It allowed reads only from the synthetic-control directory and the derivation input directory. On each of 20 derivation files, the allowed control was readable; attempts to read an original guide, a dummy sealed sentinel, and a dummy home credential failed; a connection to the local model port failed with `EPERM`. No holdout was opened. A synthetic 1920×1080 RGBA control with RGB 20/100/200 produced that exact mean. The analyzer reported image size, mean RGB and counts of light and dark pixels; it does not infer typography or layout. Source SHA-256 `5630c5b15ccf97119e23271da9ccd3b4f5cfa58ab853e3d60b3ad10d8f0c2832`; binary SHA-256 `67c9aa775aee1157af0451d22e0dab82fca9a8006403432536244410c216ce99`. The local probe and sanitized output are preserved outside the repository.

The installed SDK marks `sandbox_init` deprecated and documents custom-profile flags as reserved; this is an observed local experiment, not a supported portability guarantee. The tested network canary was a loopback TCP connection, not a proof against every IPC mechanism. An ImageIO variant crashed after policy application; the successful probe used zlib. A fresh analyst received only numeric measurements and made no tool calls according to its activity record, but its T3 runtime itself was not sandbox-confined. It proposed tentative warm and neutral color clusters, with two ambiguous images, and explicitly found insufficient evidence for design families. The analyzer processed all derivation inputs in one pass; this is not the specified interrupted/resumed pilot and the checkpoint remains uncommitted. No family selection or guide is justified by these aggregate measurements.

### Visual inspection and resume experiment (2026-11-28)

An in-process default-deny C/zlib exporter generated 20 anonymous 960-pixel-wide derivation images and two top-half crops. A separate similarly confined compositor combined two exported images into a contact sheet. Every export/composition repeated successful guide, dummy sealed-file, dummy credential and loopback denial canaries. Original holdouts were not opened. The local `qwen3-vl:30b` endpoint received individual image bytes and a generic visual-description instruction, with no tool definitions or source paths. The model service itself ran outside the sandbox. A multi-image comparison exceeded context or produced an empty length-limited response, so its proposed comparisons are not treated as a blind family-recovery verdict.

The helper committed two two-group batches, then the batch driver was terminated by SIGTERM (exit 143) between batches. Status after termination was 8/20 inspected unique files and 4/10 groups; restarting the driver from the checkpoint committed the remaining three batches. Reconciliation found 20 expected IDs, 20 committed observations, 20 unique IDs, zero missing, unexpected or repeated committed IDs, and five batches. A repeated commit of batch zero was refused. This demonstrates checkpoint continuity and duplicate-commit refusal, not an exact halfway interruption (4/10 groups), a mid-batch crash, or comparison against an uninterrupted control. Earlier one-image and failed multi-image probes inspected some derivation material outside this committed sequence; do not claim no repeated model exposure overall.

Individual model descriptions suggest a white-ground orange/blue treatment and a warmer beige-ground navy/orange treatment, both with bold sans-serif headings and structured diagrams. These initial suggestions were not a scored recovery, an operator decision, or an approved guide. Probe source, derivative images, raw descriptions, and private checkpoint are retained locally outside the repository.

### Frozen description clusters and custodian scoring (2026-11-28)

A fresh analyst received only the opaque IDs and local model's per-image visual descriptions, made no tool calls, and froze four clusters: beige technical diagrams (10 files), light orange/blue ownership diagrams (6), illustrated comparisons (2), and grayscale slides (2). The analyst noted that the two small pairs could be variants rather than separate design systems. A separate custodian scored the unchanged assignments against the derivation key without opening or scoring holdouts. All 20 IDs were accounted for once and all 10 backend-sibling groups stayed intact. Each cluster was pure against the key, but one source family was split across the 6/2/2 clusters; therefore the predeclared exactly-two recovery criterion **failed**. The two practical operator choices combine those variants only after the key check; they are not a retroactive blind pass. The guide, operator decision, independent holdout recognition and intake handoff remain open.

### Operator selection

The operator explicitly selected **Choice B** for reference intake: beige ground, navy text and orange accents. This selects the family to draft; it does not approve a guide, change the frozen clustering result, or transfer that selection to skill 2's calibration decisions. Independent holdout recognition and the existing design-intake handoff remain open.

### Approval and holdout timing

The coordinator assigned the single-use check to this reference-intake lane after the operator requested holdout work. Four holdout judgments were scored on the frozen draft before the operator subsequently approved that same guide hash for handoff. The original four groups are consumed; their result is not an unseen check of a later revision and must not be repeated. See the sanitized holdout receipt in `docs/gh108-reference-intake/` for the method and limitations. The earlier four-cluster result remains failed.
