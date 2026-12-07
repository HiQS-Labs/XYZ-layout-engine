---
gh_issue: 115
source: https://github.com/HiQS-Labs/XYZ-layout-engine/issues/115
title: Higgsfield prompting, reference-hygiene and stop-and-touchup guardrails
status: "Completed — landed in PR #116 (f8e18cf) on 2026-12-07"
created: 2026-12-06
updated: 2026-12-07
doc_type: feedback
---

# GH-115 · Higgsfield guardrails (capture and plan)

The live issue owns the full contract and evidence. This doc is the in-repo capture plus the
canonical plan for a docs-only change; it carries no runtime code.

## Problem

Reference-led Higgsfield CLI runs (`nano_banana_2`, `gpt_image_2_5`) repeatedly burned credits on
retries for four avoidable reasons: defect-removal prompt wording, prose-only exact geometry,
conflicting-angle references, and retrying near-winners or skipping a transparent-reference preflight.

## Outcome sought

An agent reading the public docs avoids those four retries. Each rule has one canonical home; the
other docs link to it.

## Plan (one canonical home per rule)

| Rule | Canonical home | Linked from |
|---|---|---|
| Describe the target positively; keep hard exclusions | `SYSTEM-INSTRUCTIONS.md` AS-15 | skill trap 6 |
| Clean, seam-free visual guide for exact geometry | `SYSTEM-INSTRUCTIONS.md` AS-16 | skill trap 8 |
| Inspect transparent input references on dark and light before first paid use | `SOP.md` step 7 | skill trap 10 |
| Stop-and-touchup spend rule, `derivedFrom` + `postProcess` provenance | `SOP.md` "Rules that always apply" | skill trap 9 |
| Evidence scope (models, revisit trigger) | `SOP.md` "Known limits" | skill trap evidence column (per-rule run counts) |
| Distinct, non-conflicting roles per reference | `skills/higgsfield-cli/SKILL.md` trap 7 (no cap on count) | — |
| Upload consent for local references (`cost` and `create`) | `skills/higgsfield-cli/SKILL.md` trap 4 | AS-16, SOP step 7, step 3 pointer |

Also: one `CHANGELOG.md` entry.

## Non-goals

No code, tests, CI or catalog change. No fixed reference-count cap. Trap 4's
operator-consent rule for `--image` uploads keeps its substance; it is only clarified to name `cost` as well as `create`. No client names, brand recipes or private assets.
Published recipes stay pinned; the new AS rules apply from the next version.

## Risks and rollback

Reversibility: Easy (three Markdown files; revert the commit). Risk: a rule read too broadly. Containment:
AS-15 keeps required exclusions, the skill rows carry run counts and the "revisit as models change" trigger.

## Acceptance

- [ ] AS-15 and AS-16 exist once, in `SYSTEM-INSTRUCTIONS.md`.
- [ ] `SOP.md` step 7, the new always-apply rule and the Known-limits evidence bullet exist once.
- [ ] Five new skill trap rows: traps 6, 8, 9 and 10 are links to their canonical homes; trap 7 owns the distinct-roles pattern itself.
- [ ] Trap 4's upload-consent rule is intact and cited wherever references are mentioned.
- [ ] No private client or brand names; `pdda.sh run` passes.

## Verification

Existing rail only: `utils/pdda/pdda.sh run`, plus a manual grep that each rule's key phrase appears
in exactly one canonical file. Receipt under `TESTS-RESULTS/2026-12-06+GH-115/`.

## Lessons Learned

NO_ENTRY at capture.
