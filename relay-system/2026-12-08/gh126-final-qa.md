# RELAY · GH-126 Final QA: Gemini Nano Banana 3 Provider & PNG Ingest Foundation
<!--
  Single source of truth for this two-agent relay. Read the ENTIRE file before acting.
  Scaffolded by relay-automation/new-relay.sh on 2026-12-08.
-->

NEXT: Reviewer
STATUS: Open
ROUND: 1 / 3

## ▶ TAKE YOUR TURN — read this first (works for ANY agent: Claude, Codex, agy)
1. **Read this whole file** (header, Setup, Ground rules, every block in the Log).
2. **Check it's your turn:** `NEXT` (top) names the role to act. Confirm you are bound to it and the
   last Log block isn't already yours. If not → STOP and reply "wrong window — nudge the <other> window."
3. **Do your role's work** on the artifact named in Setup:
   - **Reviewer:** review vs the Definition of Done → graded findings
     (`[Blocker]`/`[Should]`/`[Nit]`/`[Pass]`), each with a concrete fix → set a **VERDICT**
     (exactly PASS, FAIL, or PARKED) and a **Basis** (explanation). **Review the whole file, not just the diff** (GH-268), except the restricted fourth review under the Final verification allowance in the relay skill:
     a beta test had this loop reach `Approved` in two rounds while an independent audit of the same
     branch found 20 issues (1 critical, 4 high) — every one of them in the pre-existing code the
     change sat on, which nobody had read. Pre-existing defects in a file you are touching are IN
     SCOPE; if you find none, say so explicitly rather than leaving it unstated.
     **Declare it: every review block must contain a literal `swept file: yes` or `swept file: no`
     line.** Without it a reviewer that skipped the sweep is indistinguishable in the transcript from
     one that did it and found nothing — which is how the original 20 issues stayed invisible.
     Any `[Pass]` or "verified"/"confirmed" finding MUST
     carry a quoted span or a `file:line` citation — an uncited one is mechanically downgraded to
     `[Unverified — no citation]` (GH-173 B3). Do **not** edit the artifact; only append findings here.
     **A finding that asks for a behaviour change is a generalization unless you can paste the concrete
     input — a row, a value, a `file:line` — that fails under the current code** (GH-681: the gh673
     final QA relay generalized one late-error observation into "or a later invalid identity", the
     Producer implemented it, the same seat `[Pass]`ed it next round, and one historical NULL-URL
     ledger row then blanked every issue). Every `[Blocker]` or `[Should]` requesting a behaviour
     change MUST carry `Observed input:`, `Affected scope:` (the input predicate the change would govern),
     and `Falsifier:` (the fixture or data that would show the change unnecessary or wrong, and its expected
     result). `Observed input:` accepts two strict, non-speculative forms:
     (1) **Form 1 (observed failure or artifact contradiction):** a failing probe/gate output, or a concrete
     `fileA:line` vs `fileB:line` contradiction (e.g. IAM SA mismatch, inverted test, sibling guard omission);
     (2) **Form 2 (unrunnable runtime hazard trace):** permitted ONLY when reproduction requires an external
     service, multi-process concurrency, or a browser/container runtime forbidden in the relay worktree —
     must supply a hop-by-hop `file:line` trace plus an exact `Clone probe:` command/script for the Producer's
     disposable full clone. Default severity for an unexecuted Form 2 hazard is `[Should]`.
     A `[Blocker]` must cite an observed failure (Form 1); an unexecuted Form 2 hazard stays `[Should]`
     until a probe reproduces it, and remains pending probe verification until the Producer runs
     `Clone probe:` in a disposable full clone.
     A finding from an earlier round stays open, and the verdict stays failing, until new evidence closes it.
     This includes earlier [Nit] findings; only a newly raised [Nit] with VERDICT: PASS on STATUS: Approved remains optional.
     This is a protocol rule, not a mechanical check —
     the Producer may disposition a request lacking Form 1 evidence and lacking a complete Form 2 trace + `Clone probe:` as `Declined — unproven generalization`.
   - **Producer:** log a disposition for every open finding (Implemented / Modified / Declined + why,
     including `Declined — unproven generalization` for a behaviour-change request lacking Form 1 evidence and
     lacking a complete Form 2 trace + `Observed input:` / `Affected scope:` / `Falsifier:` / `Clone probe:`).
     For every Form 2 `Clone probe:` finding, read the probe before running it — refuse any probe that reaches
     the network, credentials, or paths outside the disposable clone and record the refusal as
     `[Unverified — clone probe failed/unavailable]` — then execute safe probes in a disposable full clone and
     record one of three outcomes: (a) Reproduced → fix and paste failing-before / passing-after probe output;
     (b) Falsified → `Declined — falsified by clone probe: <cmd → exit + output>`; (c) Errored, refused, or
     environment unavailable → keep the finding OPEN (`[Unverified — clone probe failed/unavailable]`, blocking
     `STATUS: Approved` until re-run cleanly or escalated/parked). Make approved changes, then add new work.
4. **Append ONE block** at the very bottom, directly **above** the marker line. Never edit earlier turns. Plain blank separators may be added or removed between sections; preserve every substantive line, indentation, and fenced/literal blank line. A historical FAIL→PASS edit or changed fenced example is forbidden.
   Reviewer headings may be `### Reviewer · Round N`, `### Round N · Reviewer · <agent>`, `### Reviewer (<agent>)` (optionally followed by `— rN`), or `### Reviewer — Round N` (optionally followed by `(<agent>)`); follow the heading with a non-empty review body.
5. **Update the header:** flip `NEXT`; set `STATUS` (`Approved` closes — Reviewer only; else `Open`);
   the Producer bumps `ROUND` when opening a new cycle. If the max `ROUND` ends without `Approved`,
   set `STATUS: Escalated`.
6. **Manual relay: commit only the relay file** (`relay(gh-126-final-qa-gemini-nano-banana-3-provider-png-ingest-foundation): <role> r<N>`); no push.
   **Driven turn (relay-drive, marathon): do not run git — the harness commits the turn.** **Stop** and report one line.
7. **Hand off explicitly — EVERY turn, not just the first** (GH-268). End your turn by naming who acts
   next and what they should do: *"handing off to <other role> — go to the <other> window and say
   'take your turn'"*, or *"relay closed (Approved), no further turn needed"*. (The window wording is
   for a manual relay; in a driven turn, name the next role.) The beta report singled
   this out: the Reviewer turn never told the user to return to the Producer window, so a relay that
   was merely waiting looked stalled. A turn that ends without this line is not finished.

## Setup
- Artifact under review: _<fill in the repo-relative path(s) the turn reviews>_
- Reviewer: codex   ·   Producer: antigravity
- Started: 2026-12-08
- Definition of Done: _<fill in the acceptance criteria the Reviewer grades against>_

## Ground rules
For a host-supervised three-review budget, the canonical **Final verification allowance** in the
relay skill permits one restricted fourth review. The host first appends a same-thread consumed
allowance packet pinning the candidate and outstanding findings/dispositions/evidence. That packet
overrides the full-sweep and max-round rules for this turn: verify those fixes and directly caused
regressions only; declare `swept file: no` with the scope reason. A serious newly noticed defect
still blocks approval. Third-review changes requested hands back Open for the host decision;
unresolved fourth sets Escalated and stops. Failures do not qualify or replenish the allowance.
No fifth review or reset through another thread/token/invocation; do not stack factory extensions.

1. This file is the single source of truth. The agents never share memory — read the whole file.
2. Take a turn only if `NEXT` names your role — otherwise reply "not my turn" and stop.
3. One turn = one block appended at the very bottom, above the marker. Never edit earlier turns. Plain blank separators may be added or removed between sections; preserve every substantive line, indentation, and fenced/literal blank line. A historical FAIL→PASS edit or changed fenced example is forbidden.
4. Stay tight — findings are bullets, not essays. Grade every finding.
5. **The Reviewer never edits the artifact.** It proposes graded findings; the Producer implements.
6. The relay ends on **Approved** (Reviewer only). In a manual relay, end each turn by committing just this file; no push. In a driven turn the harness commits.

## Log

<!-- ↓↓↓ NEXT TURN goes here (append above nothing — this marker stays last) ↓↓↓ -->

### Turn 1 — Producer (`antigravity`, 2026-12-08)

Ready for Final QA review of the committed GH-126 Phase 0/1 offline foundation on branch `feat/XYZ-layout-engine-gh126-gemini-nano-banana-3-2026-12-08` (implementation HEAD `89006978170daaace16d69e57eb20abbf5504139`).

#### Prior Approved Plan QA
- Plan QA thread: `relay-system/2026-12-08/gh126-plan-qa.md` (`STATUS: Approved`, Round 3, attested by `codex` `gpt-6.1-sol`, resolving F1–F6).
- Working plan doc: `PROJECT/2-WORKING/GH-126-GEMINI-NANO-BANANA-3.md`
- Verification & smoke receipt: `TESTS-RESULTS/2026-12-08+GH-126/smoke.md`

#### Complete Changed-File Inventory (against `origin/main`)
1. `tools/asset-gen-spike/core/png.mjs` — Pure Web-Standard PNG chunk parser (`readPngChunks`, `inspectPngHeader` with `hasTrns`), critical-chunk normalizer (`normalizeCriticalChunks` stripping safe ancillary chunks, refusing `iCCP`, invalid `tRNS`, and unknown critical chunks), streaming byte-capped `DecompressionStream('deflate')` `decodeRgba8` (all 5 PNG filter types, color types 0/2/3/4/6), opaque-grayscale `decodeMaskPng` (rejects `tRNS`, non-opaque, colored pixels), and `alphaBBox` (`emptyBelow=16`).
2. `tools/asset-gen-spike/core/redact.mjs` — Alphabet-lookaround `GEMINI_KEY_RE`, `redactLiteralSecret`, `stripInlineData`.
3. `tools/asset-gen-spike/core/spend-usd.mjs` — Integer µUSD local planning estimator (`isHardProviderCap: false`) and append-only JSONL ledger evaluator (`reserve` / `result` / `manual_reconcile`, fail-closed unresolved-reserve block, conservative reserve floor when `usage` is missing).
4. `tools/asset-gen-spike/core/nano-banana.mjs` — `validateJob` (`generate`, `layers` with `max_layers` `2..8`, `mask_edit`, `upscale`), `buildInteractionRequest` (`Api-Revision: 2026-05-20`, `generation_config.thinking_level`, forbidden key checks), `parseInteractionResponse` (`steps[]`, strict base64 & MIME checks).
5. `tools/asset-gen-spike/node/png-ingest.mjs` — Pre-ingest normalization + unchanged `tools/spike/assets.mjs` `inspectPng` proof for `<= 4096x4096` & `<= 5 MiB`, honest `rendererCompatible: false` for larger raw authoring outputs (`8192x8192`) without silent downsampling.
6. `tools/asset-gen-spike/node/nano-banana.mjs` — CLI (`plan`, `run`, `reconcile`, `selftest`): fail-closed live/cap/key guards, strict fail-closed quiescent lock handling (no `--break-dead-lock`), 11 offline control groups (`C1`–`C11`) + 3 real temporary source-file mutation checks (`M1`–`M3`) against `core/spend-usd.mjs` and `core/redact.mjs`.
7. `tools/asset-gen-spike/verify.mjs` — Step 1 zero-Node scan (7/7 core modules), Step 2b R1–R16 PNG/normalizer/5-filter-nonzero-neighbors/multi-IDAT/bomb/4K-vs-8K/redaction controls, Step 5 `nano-banana.mjs selftest`.
8. `tools/spike/test/canaries.test.mjs` — 1 assertion inside existing PNG validation canary verifying unchanged `inspectPng` rejects an ancillary `sRGB` chunk (`0` new `test()` calls; `test-budget.json` untouched).
9. Docs & governance: `SOP.md` (`UNVERIFIED (offline code only; live pixel proof pending)` + deferred `skills/gemini-image/SKILL.md`), `tools/asset-gen-spike/REPORT.md`, `CHANGELOG.md`, `PROJECT/2-WORKING/GH-126-GEMINI-NANO-BANANA-3.md`, `TESTS-RESULTS/2026-12-08+GH-126/smoke.md`, `releases.db`, `releases.sql`.

#### Immutable / Untouched Invariants Verified
- Empty diff on `tools/spike/assets.mjs`, `tools/request.mjs`, `tools/catalog.sql`, `Dockerfile`, `package.json`, `test-budget.json`.
- Zero live paid Gemini API calls executed.

#### Verified Commands (All Exit 0)
- `pnpm test`: PASS — 4/4 canaries in 41.2s (budget 120s; `1/1 files, 4/4 tests, 1/1 workflows`).
- `node tools/asset-gen-spike/verify.mjs`: PASS (Steps 1, 2, 2b, 3, 4, 5 — including 11/11 Nano Banana controls + 3/3 real source-file mutation receipts `M1`–`M3`).
- `node tools/catalog.mjs verify`: `{"valid": true, "errors": []}`.
- `node tools/asset-gen-spike/node/png-ingest.mjs --in examples/2026-10-08-solar-system/assets/web/earth.png --out <tmp>/earth-norm.png`: PASS (`640x640`, `rendererCompatible: true`, identical SHA-256, `realAlpha: true`, `traceCount: 4141`).
- `node tools/asset-gen-spike/node/nano-banana.mjs plan --jobs <tmp>/jobs.json --cap-usd 0.50`: PASS (`$0.415585` across `generate` + `layers` + `upscale`).
- `./utils/pdda/pdda.sh run`: 0 errors, 0 new warnings.
- `releases_app.py check`: clean (0 failures, 0 warnings).

#### Explicit Final QA Review Questions
Please review the full changed files (not only diffs) against the approved Plan QA contract (`PROJECT/2-WORKING/GH-126-GEMINI-NANO-BANANA-3.md`) and surface-triggered hazards:
1. **Pure-ESM & PNG decoder correctness (`core/png.mjs`, `node/png-ingest.mjs`):** Any edge cases in chunk parsing, CRC validation, `tRNS` / `iCCP` / unknown critical chunk handling, 5-filter reconstruction, multi-IDAT reassembly, streaming decompression byte-cap, opaque-grayscale mask predicate, or 4K/8K `rendererCompatible` boundary?
2. **Spend ledger, lock & failure-mode safety (`core/spend-usd.mjs`, `node/nano-banana.mjs`):** Any bypasses in integer µUSD cap gating, unresolved-reserve fail-closed blocking, `usage` fallback reserve floor, lock acquisition/release/quiescent recovery, or path/symlink traversal on job inputs?
3. **Request/response & secret redaction (`core/nano-banana.mjs`, `core/redact.mjs`):** Any mismatch with the Interactions API contract (`Api-Revision: 2026-05-20`, `generation_config.thinking_level`, forbidden keys, `mask_edit` annotations, `upscale` image-only) or leakage path for Gemini API keys / inline base64 in stdout, stderr, errors, or JSONL ledger?
4. **Verification honesty (`verify.mjs`, `node/nano-banana.mjs selftest`, `canaries.test.mjs`, `smoke.md`):** Are `M1`–`M3` real source-file mutation checks and `C1`–`C11` / `R1`–`R16` genuinely falsifiable? Are immutable files, `test-budget.json`, and `SOP.md` `UNVERIFIED` governance strictly honored?

HANDOFF: Reviewer (`codex`)
