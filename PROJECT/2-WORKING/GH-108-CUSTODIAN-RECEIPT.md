---
status: blocked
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
| Anonymous public inputs and controls were inventoried. | Adjudicate groups and establish drafting confinement before the blind pilot. |

2026-11-28; base `af014dcdb3322c0609c1402e2ecd3e4e785a56c6`. Classification: public-pilot. No images were viewed. Custodian staging is local, mode 0700, outside the checkout; its location and mapping are retained by the custodian. It is not a sealed handoff.

Preparation, reproducible from the base checkout: create a private temporary directory with `umask 077` and `tempfile.mkdtemp`; create an `inputs` child. For each slide 01–10 in each of the two source directories identified in the lane plan, copy the primary and Chromium PNGs under independently generated `secrets.token_hex(16) + '.png'` names. Save source-to-copy and slide-lineage mapping only alongside the private input directory. Copy one staged PNG as `duplicate.png`, write `not a png\n` to `corrupt.png`, and copy one source SVG as `unsupported.svg`. Run `node tools/reference-intake.mjs inventory "$CUSTODIAN/inputs" "$CUSTODIAN/inventory.json"` with the local private directory substituted for `CUSTODIAN`. Random names differ on reproduction; mapping and inventory are private. Inventory exited 0.

Inventory: 43 entries, 41 eligible paths, 40 distinct eligible hashes; one invalid PNG signature and one unsupported format. The duplicate adds one eligible path but no distinct hash. No inspection events occurred.

The known slide/backend lineage is retained in the private mapping, but independence of all slide groups has not been adjudicated. No seeded split, disjointness assertion, holdout key, derivation workspace or checkpoint has been produced. Human-only adjudication of any uncertain cross-slide relationships is required under the approved plan before freezing the split; this custodian was instructed not to visually inspect. A fresh T3 drafting agent also needs enforceable filesystem and network isolation, including negative probes. The exposed T3 delegation controls describe shared checkout or worktree and runtime modes, but provide no demonstrated restriction to a derivation root or denial of network and ambient credentials. No sandbox or zero-access claim is made. Continue only after both conditions are resolved; do not expose the private mapping or corpus to the drafting context.

### Custodian recheck (2026-11-28)

A separate custodian inspected a local contact sheet of the 20 primary images and checked the staged lineage. The review found reused visual material across source slides; slide lineage alone is therefore insufficient to establish independent groups. The overview does not resolve the extent of shared material or establish a defensible exclusion/grouping for every affected pair. No seeded split or derivation root was created, and no holdout independence is claimed. The contact sheet and source mapping remain in the private custodian workspace. Further full-resolution comparison and conservative adjudication are required before freezing the split. Drafting isolation and downstream custody also remain unverified.
