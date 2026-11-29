# GH-108 style-calibration plan review receipt

Independent Agy review of `3232b0958b3d5b9e67168e4c594e43e1265035bd`: **Changes requested**. This receipt records planning dispositions, not implementation verification or reviewer re-approval.

1. Strict v4 schema makes the prior default/override fallback impossible on identical bytes. Accepted: propose an explicit breaking 5.0.0 default and separate validated override; C1 alone does not verify hue. Operator approval remains pending.
2. Skill 1's talk-deck family and nutrition differ. Accepted: name the existing nutrition guide, evidence interface and authority; no claim of Skill 1 inference. Reject the suggestion that a new version alone preserves old bytes at the same paths: catalog rows are immutable and historical content is in Git. `tools/catalog.mjs` `verify()` checks only the current recipe version's declared files plus designs, not all old recipe versions. Preserve old commit and prove replay; do not rewrite old records or design pins. Guide and SHA256SUMS changes require their own future verification.
3. Baseline replay and publication ordering were underspecified. Accepted: exact base snapshot, in-root identical fixture and pinned environment; evaluate unpublished locally, obtain actual approval, publish, verify and compare rerender hashes.
4. Admission and acceptance were conflated. Accepted: nutrition validation/publication checks, explicit contrast and type floors; intake and craft lint are not nutrition gates. Text-only masks exclude fixed green artwork.
5. Two-order judging allowed abstention and v2 is not an anchored ballot. Accepted: two independent non-abstaining judges in both orders, same anchor, neutral criterion and locked mapping; reuse isolation pattern only.
6. Review publisher flattens basenames and replaces its directory. Accepted: unique staged names, one call and explicit durable public-safe receipt path.
7. Repeatability lacked failure criteria and protected paths. Accepted: frozen tolerances, repeat hashes and geometry, explicit failure, protected shared files, redaction and PDDA promotion note. Exact thresholds and runtime evidence remain pending; no result is asserted.

Reversibility: this revision is Easy. Proposed publication is Costly. Review does not constitute operator approval, execution authorization, or a new independent approval verdict.
