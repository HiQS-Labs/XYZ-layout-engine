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

## Second independent review disposition

Agy reviewed `83665a8e4539de4c01698eadaef8da60f84ab93f` and requested changes. This is a disposition, not a re-review or approval.

1. **F1 accepted:** `tools/render.mjs` CLI saves the request rather than result geometry; use `processRequest` with publication/verification to capture the measured render's bounds and text boxes. Protect the renderer and catalog-pinned Barlow fonts. See `tools/render.mjs` and `tools/catalog.mjs` `declaredFiles`.
2. **F2 accepted:** restored issue #108 step 4 rubric versioning and re-scoring, and step 5 best pair, diffs, unresolved criteria and incomplete/stop receipt.
3. **F3 accepted with qualification:** the two named local reference files have the same hash; issue #108 permits explicitly recording limited evidence when the collection cannot support holdouts. Verify the collection at execution; do not claim an exhaustive inventory or a holdout from duplicate bytes.
4. **F4 accepted:** enumerated the 13 current primary-bound IDs, including subtitle and footer, and specified direct JSON for a new override key (`tools/request.mjs` requires existing keys for `--set`). The evidenced rule still needs operator approval.
5. **F5 accepted:** set an explicit 18px minimum for fresh pilot text on both backends and record the historical 17px Playwright observation and size exception.
6. **F6 accepted:** judge both backends at native and 400px, and require the rust control to pass contrast. Avoid mixed preview/non-preview names in review publication because `tools/review.mjs` filters index entries when preview names exist.

The issue authorizes implementing the pilot, while its approval of the actual durable rule, recipe and final comparison remains a separate outstanding decision. Privacy authorization is required for private cloud uploads. Thresholds, evidence, judge availability, results and ledger reconciliation remain outstanding; no prior approval or independent re-review is asserted.
