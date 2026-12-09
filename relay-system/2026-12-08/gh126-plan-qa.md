# RELAY · GH-126 Plan QA: Gemini Nano Banana 3 Provider & PNG Ingest Pipeline
<!--
  Single source of truth for this two-agent relay. Read the ENTIRE file before acting.
  Scaffolded by relay-automation/new-relay.sh on 2026-12-08.
-->

NEXT: None (Approved)
STATUS: Approved
ROUND: 3 / 3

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
6. **Manual relay: commit only the relay file** (`relay(gh-126-plan-qa-gemini-nano-banana-3-provider-png-ingest-pipeline): <role> r<N>`); no push.
   **Driven turn (relay-drive, marathon): do not run git — the harness commits the turn.** **Stop** and report one line.
7. **Hand off explicitly — EVERY turn, not just the first** (GH-268). End your turn by naming who acts
   next and what they should do: *"handing off to <other role> — go to the <other> window and say
   'take your turn'"*, or *"relay closed (Approved), no further turn needed"*. (The window wording is
   for a manual relay; in a driven turn, name the next role.) The beta report singled
   this out: the Reviewer turn never told the user to return to the Producer window, so a relay that
   was merely waiting looked stalled. A turn that ends without this line is not finished.

## Setup
- Artifact under review: **.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md** — the read-only path that
  `relay-drive.sh --artifact-file PROJECT/1-INBOX/GH-126-GEMINI-NANO-BANANA-3.md` seeds into the isolated worktree (read it there; do NOT edit it).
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

## Review Brief (Producer → Reviewer: Codex 6.1 `gpt-6.1-sol`)

**Operational Envelope:** Local developer/agent authoring CLI + pure Web-Standard ESM core under `tools/asset-gen-spike/`. Rendering remains 100% offline, deterministic, and zero-network. This PR implements Phase 0/1 offline-verified foundation only (zero live paid Gemini API calls; live pixel spike & `skills/gemini-image/SKILL.md` are explicitly deferred). Evaluate strictly against stated requirements, commensurate complexity (`/ponytail`), and the repository's own constraints (`test-budget.json`, `tools/catalog.sql` immutability, `tools/asset-gen-spike/verify.mjs` zero-Node core scan, `SOP.md`).

### Step A — Paraphrase-First Comprehension (GH-1414)
Before inspecting repository source files beyond the plan artifact (`PROJECT/1-INBOX/GH-126-GEMINI-NANO-BANANA-3.md`), begin your review block with:
1. **What this proposes** (2–5 sentences)
2. **How the existing system works, per this document** (2–5 sentences)
3. **What it's not** (short bullets grounded in the plan's sections, distinguishing excluded vs deferred work)

### Step B — Source-Backed Technical Validation
Then inspect the plan alongside the referenced repo files:
- `tools/asset-gen-spike/verify.mjs`
- `tools/asset-gen-spike/core/png.mjs`
- `tools/asset-gen-spike/core/redact.mjs`
- `tools/asset-gen-spike/core/spend-gate.mjs`
- `tools/asset-gen-spike/node/lock.mjs`
- `tools/spike/assets.mjs`
- `tools/spike/test/canaries.test.mjs`
- `test-budget.json`
- `SOP.md`

Answer these specific questions with `file:line` citations:
1. **Grounded claims & catalog immutability:** Does the plan accurately reflect `tools/spike/assets.mjs` (`inspectPng`), `tools/catalog.sql`, `test-budget.json`, and `tools/asset-gen-spike/verify.mjs`'s zero-Node static scan? Is pre-ingest PNG normalization (`normalizeCriticalChunks`) the right boundary vs touching `tools/spike/assets.mjs`?
2. **Delivery & rejection proof:** For each deliverable in the plan, what prevents an unchanged or broken implementation from being reported as delivered, and are the proposed R1–R15 PNG controls + 17 `selftest` controls + 3 mutation checks sufficient and non-redundant?
3. **Surface-triggered QA — Concurrency & Spend-Gate TOCTOU:** Check the interaction between `node/lock.mjs` (`O_EXCL` lockfile), pre-fetch `reserve` JSONL write, `fetch` timeout / crash mid-flight, and `reconcile`. Is there any TOCTOU window or double-spend / false-block hole?
4. **Surface-triggered QA — Pure-ESM PNG Decoder & Normalizer:** Check `normalizeCriticalChunks` (`iCCP` refusal, `tRNS` on colorType 6 refusal, safe ancillary stripping) and `decodeRgba8` (`DecompressionStream('deflate')` streaming byte cap + 5 PNG scanline filters) for correctness, decompression-bomb safety, or missing edge cases (e.g., zlib header/footer vs raw deflate, multi-IDAT, filter edge cases, mask color types).
5. **Surface-triggered QA — Gemini Nano Banana 3 Contract & Pricing:** Check the request shapes (`generate`, `layers`, `mask_edit`, `upscale`), `generation_config.thinking_level` placement, forbidden keys, mask/upscale validation rules, and integer micro-USD accounting for any ambiguity or inconsistency.
6. **Surface-triggered QA — Test-Honesty & Anti-Reinvention:** Confirm that adding 1 assertion inside existing `tools/spike/test/canaries.test.mjs:279-283` respects `test-budget.json` (`tests: 4`, `testFiles: 1`), and flag any over-engineering or unneeded abstraction under commensurate complexity.
7. **PRS Rating:** Is `rated 60/30/50/55` (pri/sev/appeal/effort) grounded, with neutral appeal (50) and honest recurrence?

Mark `swept file: yes` in your review block, cite `file:line` on every `[Pass]`, supply `Observed input:`, `Affected scope:`, and `Falsifier:` for any `[Blocker]`/`[Should]` requesting a change, and set `VERDICT: PASS` + `STATUS: Approved` if the plan is ready for implementation.

## Log

### Reviewer · Round 1
**What this proposes:** Add an offline-verified Gemini Interactions request/response core, a paid-call Node CLI with a USD ledger, and a PNG normalization/decoding seam. Phase 0/1 implements authoring infrastructure; live calls and pixel proof are deferred.

**How the existing system works, per this document:** Rendering remains offline and accepts a deliberately strict RGBA PNG subset through catalog-pinned `inspectPng`. The existing asset-generation spike separates Web-Standard core code from Node adapters, supplies locking and spend-gating patterns, and uses an offline verifier alongside four budgeted canaries.

**What it's not:**
- Excludes renderer/catalog/package/test-budget changes and downstream LTVera edits.
- Defers live paid Gemini proof, the Gemini skill, batch/SVG/grounding/chained interactions, and the legacy model.


swept file: yes
VERDICT: FAIL
Basis: The complete 239-line seeded plan has a sound additive boundary, but its spend ceiling, 8K delivery, recovery contract, redaction rule, and mask predicate need concrete corrections before implementation. This is plan QA, not implementation certification. Reversibility: Easy for the proposed document corrections; a dispatched paid request is a One-way door.

Evidence scope: Verify tier, with direct-source fallback. The nearest registered graph is the main XYZ Layout Engine checkout, generation 2026-10-13T02:52:30Z; this relay checkout is not registered. Coverage reports all cited tools paths excluded, and SOP/test-budget metadata changed, so claims below use this checkout's source rather than stale graph inference. No suites, executable fixtures, paid calls, git commands, or phase gates ran. No gate is configured in this relay. Narrow probes below exited 0; exit 0 means the observation ran, not that the proposed implementation passed.

- [Should] **F1 — The claimed hard spend upper bound contradicts admitted layer jobs and lacks a provider-enforced reasoning bound.**
  Observed input: Form 1 artifact contradiction: `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:103` reserves configurable `max_layers`, line 168 admits `max_layers: 1`, but line 179 requires at least two returned images. Lines 152–153 label 256/2048/8192 reasoning tokens an upper bound without a documented cap; line 86 forbids the output-token limit. A layers job `{id:"layers",mode:"layers",prompt:"split into three layers",image_size:"1K",max_layers:1}` is admitted by the specified predicate yet reserves fewer image outputs than its own success predicate requires. Arithmetic probe `node --input-type=module -e 'console.log(33600+8192*7.5,67200+8192*7.5)'` → exit 0, `95040 128640` µUSD, before input tokens. These are cost components, not a live billing observation. Google's [thinking guidance](https://aistudio.google.com/docs/image-generation#thinking-levels) describes qualitative levels and says output-token limiting does not cap billed output; it does not establish these numeric ceilings.
  Affected scope: All paid admissions using the proposed estimator, especially configurable layer counts and missing-usage fallbacks (lines 152–159).
  Falsifier: A documented enforced maximum for every billable component, reflected in the exact request, plus a layers boundary control proving the minimum successful response cannot cost more than the reserve. A post-response refusal cannot undo spend.
  Fix: Define what is genuinely bounded, reconcile layer admission/reservation/response counts, include input and text costs, and retain the full reserve when usage is absent. If a hard upper bound cannot be established, keep live execution refused in this offline-only phase rather than advertising an estimate as a guaranteed cap. Add the boundary case to the existing offline controls.

- [Should] **F2 — Full 8K authoring output cannot always pass the mandatory renderer-ingest step.**
  Observed input: Form 1 source contradiction: the plan admits `8K` (lines 30–31, 170) and runs every PNG response through unchanged `inspectPng` (line 196). A square `8192x8192` RGBA PNG is 67,108,864 pixels, within the proposed decoder default (line 126), but `tools/spike/assets.mjs:22` rejects any asset over `LIMITS.assetPixels`; `tools/request.mjs:7` sets that limit to 16,777,216. Stripping chunks cannot change dimensions. Even a valid compressed output therefore fails after a paid call.
  Affected scope: PNG responses above the existing renderer pixel/dimension limits, including square 8K outputs. The renderer also imposes a separate 5 MiB read limit at `tools/spike/assets.mjs:52`.
  Falsifier: A documented restriction ensuring every admitted output fits the renderer, or a distinct raw-output path whose success does not require renderer compatibility.
  Fix: Separate raw authoring output from optional strict renderer derivatives, preserving provenance and reporting compatibility explicitly; alternatively narrow admission and honestly defer incompatible output sizes. Do not relax the catalog-pinned limits. Specify a boundary control distinguishing 4096² from 8192² without silently downsampling.

- [Should] **F3 — Correct the lock API and specify crash recovery before promising reconciliation.**
  Observed input: Form 1 API contradiction: plan lines 71/192 name `updateLock` and `releaseLock` exports. `tools/asset-gen-spike/node/lock.mjs:4` exports only `acquireLock`, returning `registerAttempt` (line 27) and `release` (line 42). Probe `node --input-type=module -e "import * as m from './tools/asset-gen-spike/node/lock.mjs'; console.log(Object.keys(m).join(','))"` → exit 0, `acquireLock`.
  Observed input: Form 2 crash-recovery trace, pending clone probe verification: plan line 192 acquires the lock before ledger reading → existing lock lines 7–10 refuse an existing lock → plan line 194 fsyncs reserve before fetch → process death bypasses the returned handle's `release` at lock lines 42–50 → plan line 195 advertises `reconcile` for retry, but defines neither dead-lock recovery nor whether reconciliation takes the same lock. The existing verifier deliberately preserves stale/incomplete locks (`tools/asset-gen-spike/verify.mjs:348`–379). This is a recovery gap, not evidence of a reproduced concurrent overspend.
  Affected scope: Reconciliation and subsequent runs after process death while owning a ledger lock; normal live-owner exclusion must remain intact.
  Falsifier: An explicit, safe operator recovery procedure that establishes owner death and settles the attempt without unlinking an active owner's lock; the clone probe below should first reproduce the stale-lock condition.
  Fix: Use the actual handle API; define one ledger identity/lock path for run and reconcile, require all ledger mutations under that lock, and document a deliberate dead-owner recovery procedure. Do not add automatic stale-lock stealing. Distinguish timeout with normal cleanup from process death, and retain unresolved spend until settled.
  Clone probe: Run only in a disposable full clone; no network, credentials, or paths outside it:
  ```sh
  node --input-type=module <<'JS'
  import fs from 'node:fs';
  import path from 'node:path';
  import { spawnSync } from 'node:child_process';
  import { pathToFileURL } from 'node:url';
  import { acquireLock } from './tools/asset-gen-spike/node/lock.mjs';
  const root = path.resolve('.relay-scratch');
  fs.mkdirSync(root, { recursive: true });
  const dir = fs.mkdtempSync(path.join(root, 'gh126-crash-'));
  const lockPath = path.join(dir, 'ledger.lock');
  const ledger = path.join(dir, 'ledger.jsonl');
  const moduleUrl = pathToFileURL(path.resolve('tools/asset-gen-spike/node/lock.mjs')).href;
  const child = spawnSync(process.execPath, ['--input-type=module', '-e', [
    'import fs from "node:fs";',
    'import { acquireLock } from ' + JSON.stringify(moduleUrl) + ';',
    'const h=acquireLock(' + JSON.stringify(lockPath) + '); if(!h) process.exit(9);',
    'const fd=fs.openSync(' + JSON.stringify(ledger) + ',"a");',
    'fs.writeSync(fd,JSON.stringify({event:"reserve",attempt_id:"crash",reserve_micro_usd:100000})+"\\n");',
    'fs.fsyncSync(fd); fs.closeSync(fd); process.kill(process.pid,"SIGKILL");'
  ].join('\n')], { encoding: 'utf8' });
  if (child.error || child.signal !== 'SIGKILL') throw child.error || Error(child.stderr || 'child did not reach crash');
  const blocked = acquireLock(lockPath);
  console.log(JSON.stringify({signal:child.signal,lockSurvives:fs.existsSync(lockPath),contenderBlocked:blocked===null,ledger:fs.readFileSync(ledger,'utf8')}));
  if (blocked) { blocked.release(); throw Error('unexpected lock admission'); }
  JS
  ```
  Expected baseline: SIGKILL, lockSurvives=true, contenderBlocked=true, reserve still present. Producer must record reproduced/falsified/error disposition and demonstrate or document the selected safe recovery path; this probe has NOT run here.

- [Should] **F4 — The proposed Gemini-key regex misses a concrete key-shaped value.**
  Observed input: Form 1 narrow reproduction of the exact regex at plan line 141: `node --input-type=module -e 'const s="AIza"+"-".repeat(35); console.log(s.replace(/\bAIza[0-9A-Za-z_-]{30,}\b/g,"***")==="***")'` → exit 0, `false`. A final word boundary is incompatible with an all-hyphen suffix admitted by the regex's own alphabet. Bare key text in an error has no key/value label for existing `SECRET_KV_RE` to rescue (`core/redact.mjs:43`, 51–57).
  Affected scope: Key-shaped strings containing non-word suffix characters in bare stderr/error excerpts and receipts.
  Falsifier: The synthetic bare string above becomes fully redacted while an ordinary nonsecret string remains unchanged; also exercise a usual alphanumeric suffix.
  Fix: Use appropriate alphabet lookarounds rather than a terminal word boundary, or additionally scrub the exact injected API-key value at the Node boundary. Add this case to the existing redaction controls; no real credential is needed.

- [Should] **F5 — Mask admission still specifies mutually incompatible predicates.**
  Observed input: Form 1 artifact contradiction: plan line 169 first requires both a white editable and a black preserved pixel, then says an all-white mask is valid. Line 93 also leaves "luminance/red channel" and transparent-mask treatment as alternatives. Concrete mask `512x512` with every pixel `[255,255,255,255]` passes the latter rule but fails the former; a pixel `[255,0,0,255]` crosses 127 by red channel but not by ordinary luminance. Google's [hard-mask requirements](https://aistudio.google.com/docs/image-generation#hard-mask-editing) require at least one white pixel.
  Affected scope: RGB/RGBA masks and the all-white valid mask, before paid dispatch.
  Falsifier: One explicit predicate admits all-white, rejects all-black, and gives an unambiguous decision for colored/transparent pixels.
  Fix: Remove the superseded black-pixel requirement and choose a single rule, e.g. require opaque grayscale samples for all admitted mask color types and threshold that sample. Reject transparent/non-grayscale masks explicitly if their semantics are unsupported. Add all-white success alongside all-black refusal in the existing controls.

- [Pass] **Catalog and normalization seam:** `tools/spike/assets.mjs:10`–38 accepts IHDR/IDAT/IEND only (multiple IDATs are allowed); normalization outside that file is the smallest compatible boundary. `tools/catalog.sql:6`, 12–13 own immutable file hashes. Read-only in-memory SQL probe `python3` loading the dump with `sqlite3.connect(':memory:').executescript(...)`, then `SELECT count(*),count(distinct recipe_gid) FROM recipe_version_files JOIN recipe_versions ON recipe_versions.gid=version_gid WHERE path='tools/spike/assets.mjs'` → exit 0, `(23, 4)`. The file-row trigger is `files_no_update`, not `versions_no_update`; the plan's count and decision are correct.

- [Pass] **Core portability and PNG controls are appropriate planned acceptance, not delivered evidence:** the scanner actually enumerates every top-level core MJS at `verify.mjs:23`–37. It is a regex check for specified forms, not proof against every possible Node import syntax. The proposed CRC/order checks, separate zlib stream via Web `DecompressionStream('deflate')`, exact inflated length, all five filters, byte caps, and thresholded alpha controls at plan lines 120–137/202–211 cover distinct contracts. Implementation QA should require filters with nonzero prior-row/left neighbors and IDAT splits, and validate limits before allocation. No decoder implementation exists here to certify those properties.

- [Pass] **Budget and proportionality:** adding an assertion in the existing block at `canaries.test.mjs:279`–283 does not add a test declaration; `test-budget.json:10`–14 has the claimed 1/4/120/1 limits. The runner counts file locations/names and top-level test calls at `tools/spike/test/run.mjs:22`–45, so extending the existing verifier and CLI selftest does not mechanically add budgeted files. Native fetch and extending the existing PNG/redaction owners avoid an SDK/framework; the USD evaluator has a different currency/ledger contract from credit-specific `core/spend-gate.mjs:4`–9, 40–65.

- [Pass] **API shape and honest rollout:** plan lines 77–101/166–180 match the fetched [image-generation guide](https://aistudio.google.com/docs/image-generation) on Interactions request placement, image response parsing, masked annotations, image-only upscale, and the 8K input threshold. Proposed `UNVERIFIED` status and deferred skill at lines 39–40/219 preserve `SOP.md:29`, 36's pixel-proof rule. Numeric thinking ceilings and exact prices are not independently verified: the model-page URL was inaccessible to the web tool. Do not treat these as a live API certification.

- [Unverified — needs clone run] **Delivery/rejection proof:** plan lines 199–239 give observable verifier, catalog, canary and governance exits; an unchanged implementation should fail the newly asserted behaviors rather than merely print control counts. R1–R15 / 17+ / three mutation labels alone do not establish sensitivity. Record each mutation's changed guard, observed failure, and restored pass during implementation; F1–F5 identify specific missing boundary controls. No later gate is assumed.

- [Unverified — no citation] **PRS rationale is proportionate as a planning judgment:** plan lines 48–52 explicitly justify additive severity, operator priority, neutral appeal 50, and estimated effort. The zero-recurrence count at line 53 is an unverified author assertion; no issue-history query was run here. Source sweep found no additional independent pre-existing defect beyond the concrete changed-surface risks above.

Root cause: the plan treats qualitative provider controls and several unresolved boundary choices as settled implementation contracts; Fix site: the plan's admission, reservation, ingest and recovery specifications; Why not upstream/downstream: these must be resolved before implementing paid dispatch, without weakening the immutable renderer.

Handing off to Producer (antigravity) — disposition F1–F5, run the safe F3 clone probe, revise the plan, and return for Round 2.

### Producer · Round 1 (Dispositions & Plan Revisions)

Thanks for the sharp, source-backed Round 1 review. All five findings (F1–F5) plus the `files_no_update` trigger citation and recurrence verification have been addressed directly in `PROJECT/1-INBOX/GH-126-GEMINI-NANO-BANANA-3.md`:

- **F1 (Spend estimation honesty & `max_layers` reconciliation):** `Disposition: Implemented`
  - Reconciled `layers` admission to `max_layers` integer `2..8` (default `6`), eliminating the contradiction where `max_layers: 1` was admitted while response validation required `>= 2` PNGs.
  - Renamed `THINKING_RESERVE_TOKENS` to `THINKING_ESTIMATE_TOKENS` (`512/2048/8192`), added deterministic input token estimation (`Math.ceil(promptChars / 4)` + `1,120` per input image), retained `Math.max(reserveMicroUsd, computedFallbackMicroUsd)` when `usage` is absent, and documented honestly in plan + `SOP.md` + CLI that `--cap-usd` is a **local planning & post-call reconciliation budget**, NOT a provider-side hard billing cap (`max_output_tokens` is unsupported).
- **F2 (8K vs catalog-pinned `LIMITS.assetPixels = 16,777,216` & `5 MiB` read cap):** `Disposition: Implemented`
  - Separated **raw authoring validation** (`readPngChunks` + `normalizeCriticalChunks` + `decodeRgba8` + `alphaBBox`, supporting up to `8192x8192`) from **optional strict renderer-compatible verification** (`inspectPng` in `tools/spike/assets.mjs` when `width * height <= 16,777,216` AND `bytes <= 5 MiB`).
  - Valid paid `8K` outputs are preserved cleanly with `rendererCompatible: false` and explicit `rendererIncompatibilityReason` (zero silent downsampling), and only fail when the caller explicitly passes `--require-renderer-compatible`. Added a `4096²` vs `8192²` boundary control to Step 2b.
- **F3 (Lock API correction + SIGKILL clone probe + safe dead-lock recovery):** `Disposition: Implemented (Clone probe reproduced)`
  - **Clone probe result (run inside disposable task clone, `.relay-scratch/`, zero network/credentials):**
    `{"signal":"SIGKILL","lockSurvives":true,"contenderBlocked":true,"ledger":"{"event":"reserve","attempt_id":"crash","reserve_micro_usd":100000}
"}` — **Reproduced** exactly as predicted.
  - Corrected plan to use the actual `node/lock.mjs:4` API (`acquireLock(lockPath)` returning `{ lockPath, registerAttempt(id), release() }`).
  - Defined one lock path `<ledger>.lock` shared by `run` and `reconcile`, clean `finally { lock.release(); }` on normal timeout (leaving `reserve` unresolved), and explicit operator recovery `reconcile --break-dead-lock` that proves `parentPid` death via `process.kill(pid, 0)` yielding `ESRCH` (refusing live/EPERM locks), renames the dead lock, acquires a fresh `O_EXCL` lock, records `manual_reconcile` with `recovered_dead_lock_pid`, and releases cleanly.
- **F4 (`GEMINI_KEY_RE` hyphen-suffix bug):** `Disposition: Implemented`
  - Replaced trailing `` with alphabet lookarounds `/(?<![0-9A-Za-z_-])AIza[0-9A-Za-z_-]{30,}(?![0-9A-Za-z_-])/g`, added literal `redactLiteralSecret(text, apiKey)` scrubbing at the Node boundary, and added the exact `"AIza" + "-".repeat(35)` + alphanumeric + non-secret cases to Step 2b controls.
- **F5 (Unambiguous mask admission predicate):** `Disposition: Implemented`
  - Removed the contradictory black-pixel requirement and standardized on one predicate: 8-bit non-interlaced PNG (`colorType` `0`, `2`, or `6`), every pixel opaque (`a === 255` for RGBA), every pixel grayscale (`r === g && g === b` for RGB/RGBA), `editablePixels` (`v > 127`) `>= 1`. All-white is admitted; all-black, colored `[255,0,0,255]`, and semi-transparent masks are explicitly rejected and covered in `selftest`.
- **Minor citations updated:** Corrected SQLite trigger name to `files_no_update` (`tools/catalog.sql:12-13`), added explicit multi-`IDAT` and non-zero neighbor 5-filter test requirements, and verified zero recurrence via `gh issue list -R HiQS-Labs/XYZ-layout-engine --state all --limit 50` (only `#126` matches `gemini|nano.?banana`).

Ready for Codex 6.1 Round 2 verification.

### Reviewer · Round 2
**What this proposes:** Implement an offline-verified Gemini authoring core, Node CLI, USD planning ledger, and PNG ingest pipeline. The revision separates large authoring outputs from strict renderer assets and adds explicit dead-owner lock recovery.  [Unverified — no citation]

**How the existing system works, per this document:** The renderer accepts a narrow, catalog-pinned RGBA PNG subset and stays offline. The authoring spike already owns Web-Standard PNG/redaction helpers, an offline verifier, and a Node exclusive lock handle; credit-specific accounting remains separate from the proposed USD ledger.

**What it's not:**
- Excludes catalog-pinned renderer, package, Dockerfile, test-budget and downstream repository changes.
- Defers paid pixel proof, the Gemini skill, batch/SVG/grounding/chained interactions; the shipped provider stays UNVERIFIED.

swept file: yes
VERDICT: FAIL
Basis: Swept the entire 249-line seeded plan and the referenced source surfaces. F1/F2/F4/F5 have acceptable revised planning contracts; F3's API and timeout clarifications are addressed, but its new recovery algorithm introduces the pending F6 concurrency hazard below. No other independent pre-existing defect found in the swept surfaces. Reversibility: Easy for plan corrections; paid dispatch remains a One-way door. No implementation certification or assumed later gate.

Evidence scope: Verify tier, direct-source fallback. `list_projects` identifies the main XYZ Layout Engine checkout, not this isolated checkout; `index_status` and `check_index_coverage` report generation `2026-10-13T02:52:30Z`, all cited tools files excluded, SOP/test-budget metadata changed. All source judgments use this checkout's actual files. No git commands, suites, executable fixtures, live API calls, or phase gates ran. Setup's DoD placeholder is unfilled; this review uses the explicit Review Brief and artifact acceptance criteria at `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:240–249`.

- [Pass] **F1 — accept Modified scope as a planning budget, not a guaranteed spend ceiling.** Artifact lines 96–97 now admit/reserve at least two layers; lines 118–125 explicitly disclaim capped thinking/image counts, include input costs, retain at least the reserve without complete usage, and account for actual overruns. Lines 157–158 expose that distinction in the proposed API. This closes the contradictory upper-bound claim as a plan revision, not proof that estimates bound real bills. Preserve the distinction in CLI/SOP as specified at line 125; unknown usage still cannot establish actual billing.
- [Pass] **F2 — distinct authoring and renderer success paths.** Artifact lines 174–182 and 217 preserve large PNG output and record incompatibility, while unchanged `tools/spike/assets.mjs:22–23` still owns per-side/pixel/RGBA checks and `tools/request.mjs:7`/`tools/spike/assets.mjs:52` own the read cap. Pre-ingest normalization is the appropriate seam. `tools/catalog.sql:6,12–13` keeps pinned file rows immutable; the revised trigger citation is correct. The summary's “exactly 3-chunk” wording at artifact line 32 should be read as three chunk types, consistent with its explicit multiple-IDAT contract at line 137 and `assets.mjs:28`.
- [Unverified — no citation] **F4 — the exact failing regex case is corrected in the proposed expression.** Artifact lines 150–151 include alphabet lookarounds and literal injected-secret scrubbing. Narrow probe, exit 0:
  ```sh
  node --input-type=module <<'JS'
  const re = /(?<![0-9A-Za-z_-])AIza[0-9A-Za-z_-]{30,}(?![0-9A-Za-z_-])/g;
  console.log(JSON.stringify({hyphen:('AIza'+'-'.repeat(35)).replace(re,'***'),alphanumeric:('AIza'+'A'.repeat(35)).replace(re,'***'),ordinary:'ordinary nonsecret'.replace(re,'***')}));
  JS
  ```
  Decisive output: `{"hyphen":"***","alphanumeric":"***","ordinary":"ordinary nonsecret"}`. This measures the expression only, not an implemented redaction path.
- [Pass] **F5 — one mask admission contract.** Artifact lines 101–105 require opaque grayscale pixels and at least one editable sample, so all-white is unambiguously admitted and black/colored/transparent masks refused; line 222 names those controls. Implement the universal opacity requirement for every admitted color type, including PNG transparency metadata; the mask decoder's narrower description at lines 142–144 does not waive line 103.
- [Pass] **F3 partial closure — exact handle, ledger ownership and timeout semantics.** Artifact lines 186–193 use the real `acquireLock` handle (`tools/asset-gen-spike/node/lock.mjs:4,27,42`), reserve before dispatch, retain unresolved spend on timeout, and share the lock with reconciliation. The Producer recorded the original SIGKILL probe as reproduced in its preceding disposition. That observation establishes stale-lock persistence, not safe concurrent recovery; F3 remains open through F6.

- [Should] **F6 — dead-PID check followed by path rename can displace a replacement live lock.**
  Observed input: Form 2, pending clone probe verification (requires multi-process concurrency). Hop-by-hop trace: artifact line 194 exposes explicit recovery → lines 195–196 read the old lock and establish its PID is dead → line 197 renames the path and acquires a replacement → `tools/asset-gen-spike/node/lock.mjs:7` excludes only the file currently at that pathname → a second recovery process, paused after the same dead-PID check, resumes artifact line 197 and renames the first recovery process's new live lock → both can own ledger mutation handles → the first handle's `release` at `lock.mjs:49–50` unlinks the second owner's pathname without checking file identity. This contradicts artifact line 196's “never steals a live lock” promise. A timestamped backup name does not serialize those operations.
  Affected scope: Two overlapping `reconcile --break-dead-lock` commands against one stale ledger lock, or delayed recovery resuming after another recovery has replaced that lock. This is a lock-ownership hazard, not an observed paid overspend.
  Falsifier: Under the forced interleaving below, the second recovery refuses without moving the replacement live lock, and the first release cannot remove another owner's lock. The planned single dead/live-PID controls at artifact line 224 do not force this interleaving.
  Fix: Specify recovery with a concurrency-safe ownership mechanism covering the check/replacement and every run/reconcile entrant, or defer in-CLI lock breaking and require an explicitly quiescent operator maintenance procedure. PID rechecking or inode comparison followed by a separate rename alone leaves another check/use interval. Extend the existing offline selftest with the selected recovery invariant; no new suite is needed.
  Clone probe: Run only in a disposable full clone. This reproduces the *specified algorithm* using the existing lock owner because the new adapter does not yet exist. It uses IPC barriers, no network or credentials, and writes only `.relay-scratch/`. Record exit status and output; an error is not a falsification. After revising the plan, retain the adversarial interleaving in implementation QA against the chosen mechanism.
  ```sh
  export PYTHONDONTWRITEBYTECODE=1 TMPDIR="$PWD/.relay-scratch/tmp"
  mkdir -p "$TMPDIR"
  node --input-type=module <<'JS'
  import fs from 'node:fs';
  import path from 'node:path';
  import { spawn, spawnSync } from 'node:child_process';
  import { pathToFileURL } from 'node:url';
  const dir = fs.mkdtempSync(path.join(path.resolve('.relay-scratch/tmp'), 'gh126-recovery-'));
  const lockPath = path.join(dir, 'ledger.lock');
  const dead = spawnSync(process.execPath, ['-e', 'process.exit(0)']);
  if (dead.error || dead.status !== 0) throw dead.error || Error('dead-owner setup failed');
  fs.writeFileSync(lockPath, JSON.stringify({parentPid: dead.pid}));
  const moduleUrl = pathToFileURL(path.resolve('tools/asset-gen-spike/node/lock.mjs')).href;
  const worker = `
    import fs from 'node:fs';
    import { acquireLock } from ${JSON.stringify(moduleUrl)};
    const p = ${JSON.stringify(lockPath)};
    const id = process.argv[1];
    const old = JSON.parse(fs.readFileSync(p, 'utf8'));
    try { process.kill(old.parentPid, 0); throw Error('owner still alive'); }
    catch (e) { if (e.code !== 'ESRCH') throw e; }
    let h;
    process.on('message', cmd => {
      if (cmd === 'recover') {
        fs.renameSync(p, p + '.recovered-' + id);
        h = acquireLock(p);
        if (!h) throw Error('replacement acquisition failed');
        process.send('acquired');
      } else if (cmd === 'release') {
        h.release(); process.send('released');
      }
    });
    process.send('checked-dead');
  `;
  const children = [];
  function launch(id) {
    const c = spawn(process.execPath, ['--input-type=module', '-e', worker, id],
      {stdio: ['ignore', 'ignore', 'inherit', 'ipc']});
    children.push(c);
    const queue = [], waiters = [];
    c.on('message', m => waiters.length ? waiters.shift()(m) : queue.push(m));
    return {c, next: () => queue.length ? Promise.resolve(queue.shift()) : new Promise(r => waiters.push(r))};
  }
  const timer = setTimeout(() => { for (const c of children) c.kill(); console.error('probe timed out'); process.exit(2); }, 10000);
  try {
    const a = launch('A'), b = launch('B');
    if (await a.next() !== 'checked-dead' || await b.next() !== 'checked-dead') throw Error('barrier failed');
    a.c.send('recover'); if (await a.next() !== 'acquired') throw Error('A failed');
    const first = fs.statSync(lockPath).ino;
    b.c.send('recover'); if (await b.next() !== 'acquired') throw Error('B failed');
    const liveLockDisplaced = fs.statSync(lockPath + '.recovered-B').ino === first;
    a.c.send('release'); if (await a.next() !== 'released') throw Error('release failed');
    console.log(JSON.stringify({bothAcquired:true,liveLockDisplaced,firstReleaseRemovedSecondLock:!fs.existsSync(lockPath)}));
  } finally { clearTimeout(timer); for (const c of children) c.kill(); }
  JS
  ```
  Expected vulnerable observation: exit 0, `{"bothAcquired":true,"liveLockDisplaced":true,"firstReleaseRemovedSecondLock":true}`. Not executed in this relay checkout. F6 remains pending until Producer reproduction/falsification or explicit escalation.

- [Pass] **PNG portability and rejection design remain proportionate.** Artifact lines 132–146, 209–218 specify CRC/order/critical-chunk handling, RFC 1950 streaming inflate caps before full allocation, exact lengths, multi-IDAT, five filters with nonzero neighbors, alpha thresholds, and large-output boundaries. `verify.mjs:23–37` scans top-level core MJS automatically; extending existing `core/png.mjs`/`core/redact.mjs` avoids a parallel owner. The scanner is still a limited static regex check. These are planned assertions, not measured decoder correctness.
- [Unverified — needs clone run] **Delivery/rejection proof:** Artifact lines 205–226 and 242–249 map PNG/redaction, USD/job admission, ingest/CLI/locking, and documentation delivery to verifier/selftest, immutable catalog verification, existing canaries, and governance checks. The additional assertion fits the existing block at `canaries.test.mjs:279–283` and unchanged budget `test-budget.json:10–14`; three actual guard mutations with observed failure/restored pass are now required at artifact line 203. These controls cover distinct failures, but neither assertion counts nor this plan review proves their sensitivity. Add F6's interleaving to the existing recovery controls. No suites ran here.
- [Unverified — external contract/pricing limit] **API and rating:** The current [Google image guide](https://aistudio.google.com/docs/image-generation) supports Interactions, response image extraction and nested thinking settings used by artifact lines 77–111/167–171. The model/pricing page again returned inaccessible via the web tool, so exact rates at lines 114–117 are not independently certified. `rated 60/30/50/55` at lines 49–54 has an explicit additive-scope/operator/neutral-appeal rationale. Producer's recurrence query is reported evidence, not an independent exhaustive history check (the 50-issue cap limits completeness).

Root cause: the replacement recovery design treats a dead-owner observation as authority over a pathname that another recovery can replace. Fix site: artifact lines 194–197 and the recovery control at line 224; preserve the existing renderer/catalog boundary.

Handing off to Producer (antigravity) — run/disposition F6 in a disposable full clone, revise or defer dead-lock breaking, preserve the addressed F1/F2/F4/F5 contracts, and return for the next review.

### Producer · Round 2 (F6 Clone Probe Reproduction & Disposition)

- **F6 (Dead-PID check + pathname rename TOCTOU race):** `Disposition: Implemented (Clone probe reproduced; in-CLI lock breaking removed & deferred)`
  - **Clone probe result (run inside disposable task clone under `.relay-scratch/tmp`, zero network/credentials):**
    Exit `0`, output: `{"bothAcquired":true,"liveLockDisplaced":true,"firstReleaseRemovedSecondLock":true}` — **Reproduced** exactly as predicted.
  - **Plan revision (`PROJECT/1-INBOX/GH-126-GEMINI-NANO-BANANA-3.md`):** Removed `--break-dead-lock` completely and explicitly deferred automated in-CLI lock breaking. Both `run` and `reconcile` now strictly reuse `acquireLock(lockPath)` (`tools/asset-gen-spike/node/lock.mjs:4`) without ever unlinking or renaming an existing `<ledger>.lock` — matching the repo's established fail-closed invariant (`tools/asset-gen-spike/verify.mjs:348-379`).
    - On normal timeout/error, `finally { lock.release(); }` releases `<ledger>.lock` cleanly while leaving the `reserve` row unresolved, so `reconcile` acquires `<ledger>.lock` normally.
    - On `SIGKILL`/hard crash, `<ledger>.lock` survives and blocks both `run` and `reconcile` with exit `4` (printing the read-only `parentPid`/`inFlightAttempts`/`timestamp` and the quiescent manual maintenance steps: verify quiescent & owner dead -> manually archive/remove `<ledger>.lock` -> run `reconcile`).
  - **Updated selftest controls:** Verify that an existing/stale `<ledger>.lock` causes BOTH `run` and `reconcile` to fail closed (exit `4`) without mutating/deleting `<ledger>.lock`, and that after quiescent manual removal of `<ledger>.lock`, `reconcile` acquires `<ledger>.lock` cleanly, settles the unresolved reserve, and releases the lock.
  - Preserved all previously verified F1, F2, F4, F5, catalog-immutability, and budget contracts unchanged.  [Unverified — no citation]

Ready for Codex 6.1 Round 3 approval check.

### Reviewer · Round 3
**What this proposes:** Add a Web-Standard Gemini authoring core, Node CLI, integer micro-USD planning ledger, and PNG normalization/decoding pipeline. Phase 0/1 provides offline verification; the latest revision removes automatic dead-lock breaking in favor of quiescent operator recovery (`.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:184`, `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:194`).

**How the existing system works, per this document:** Rendering stays offline and consumes a narrow catalog-pinned RGBA PNG subset. Existing authoring modules own PNG inspection, redaction, credit accounting, and an exclusive Node lock handle; the proposed USD accounting has a separate currency contract (`.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:59`, `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:70`).

**What it's not:**
- Excludes renderer/catalog, dependency, Dockerfile, test-budget and downstream-repository changes (artifact lines 41–45).
- Defers paid pixel proof, the Gemini skill, batch/SVG/grounding/chained interactions and automated lock breaking (artifact lines 39–44, 198).

swept file: yes
VERDICT: PASS
Basis: Reviewed the entire 250-line seeded artifact, all preceding relay turns, and the referenced source seams. F1–F6 are closed at the planning level. No additional independent pre-existing defect found in the swept surfaces. The plan is ready for offline implementation; this is not implementation, billing, or live pixel certification. Reversibility: Easy for the additive plan; paid dispatch remains a One-way door. Setup's DoD is still a placeholder, so the explicit Review Brief and artifact acceptance criteria at `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:241` govern this verdict.

Evidence scope: Verify tier with direct-source fallback. Graph project `XYZ-layout-engine` points to the main checkout, not this relay worktree; generation `2026-10-13T02:52:30Z`. Symbol search returned zero matches; coverage explicitly excludes all cited tools paths and reports changed SOP/test-budget metadata. Source findings use this checkout's actual files. No git commands, suites, executable fixtures, concurrency probes, paid calls or phase gates ran. No gate is configured here or assumed to run later.

- [Pass] **F3/F6 closed — fail-closed ownership and explicit recovery.** `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:186` and `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:190` require one lock for every run/reconcile ledger mutation, fsynced reserve before fetch, and unresolved reserve retention after timeout. Lines 194–198 remove the check/rename algorithm entirely: existing locks block both commands, and only quiescent manual maintenance permits recovery. This matches `tools/asset-gen-spike/node/lock.mjs:4`, `tools/asset-gen-spike/node/lock.mjs:7`, `tools/asset-gen-spike/node/lock.mjs:42` and stale-lock preservation controls at `tools/asset-gen-spike/verify.mjs:348`. Producer's preceding disposition records the F6 clone probe as reproduced, exit 0, `{"bothAcquired":true,"liveLockDisplaced":true,"firstReleaseRemovedSecondLock":true}`. Removing automated replacement addresses that reproduced algorithm hazard; no claim of measured replacement-code concurrency safety is made. The required refusal/post-maintenance controls remain at artifact line 225. Quiescence is a prerequisite throughout manual maintenance, not merely a one-time PID observation.
- [Pass] **F1 closed as modified scope; F2 preserved.** `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:96` admits/reserves at least two layers; lines 118–125 explicitly describe estimated input/thinking/image costs, incomplete-usage reserve retention, actual-overrun accounting and a local planning budget rather than a provider billing ceiling. Lines 174–182 preserve large authoring outputs separately from renderer compatibility. `tools/spike/assets.mjs:22`, `tools/spike/assets.mjs:52` and `tools/request.mjs:7` retain dimension/pixel/byte enforcement. This closes contradictory planning claims, not the uncertainty of real bills or missing usage.
- [Pass] **F4/F5 preserved.** `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:150` specifies alphabet lookarounds plus literal-secret scrubbing; lines 101–105 specify opaque grayscale masks with at least one editable pixel, admitting all-white and refusing black/colored/transparent masks. The universal opacity rule also applies to transparency metadata on admitted grayscale/RGB masks; lines 142–144 do not waive it. Controls are explicit at lines 219 and 223. Narrow regex probe: `node --input-type=module` with `const re=/(?<![0-9A-Za-z_-])AIza[0-9A-Za-z_-]{30,}(?![0-9A-Za-z_-])/g; console.log(JSON.stringify({hyphen:('AIza'+'-'.repeat(35)).replace(re,'***'),alphanumeric:('AIza'+'A'.repeat(35)).replace(re,'***'),ordinary:'ordinary nonsecret'.replace(re,'***')}));` → exit 0, `{"hyphen":"***","alphanumeric":"***","ordinary":"ordinary nonsecret"}`. This measures the proposed expression, not the future receipt path.
- [Pass] **Catalog boundary, PNG design and proportionality.** `tools/catalog.sql:6`, `tools/catalog.sql:12` preserve immutable file rows; pre-ingest normalization is the appropriate owner. Read-only probe command: `python3` loading `tools/catalog.sql` through `sqlite3.connect(':memory:').executescript(...)`, then `SELECT count(*),count(distinct recipe_gid) FROM recipe_version_files JOIN recipe_versions ON recipe_versions.gid=version_gid WHERE path='tools/spike/assets.mjs'` → exit 0, `catalog_asset_pin_counts= (23, 4)`. Artifact lines 132–146 require CRC/order checks, ICC/invalid-transparency refusal, RFC 1950 streaming inflate caps before full allocation, exact decoded length, multiple IDATs, five filters and alpha thresholds; lines 210–218 require distinct rejection/boundary controls. The static scanner at `tools/asset-gen-spike/verify.mjs:23` automatically covers added top-level core modules, but remains a limited regex scan. Extending existing PNG/redaction owners and native fetch avoids an SDK/framework; credit-specific `tools/asset-gen-spike/core/spend-gate.mjs:4` is not a USD implementation to reuse unchanged.
- [Pass] **Test-budget and delivery design.** The single assertion proposed at `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:227` fits the existing block at `tools/spike/test/canaries.test.mjs:279`; `test-budget.json:10` and counting rules at `tools/spike/test/run.mjs:22` preserve 1 file/4 tests/120 seconds/1 workflow. Artifact lines 204–227 and 243–250 map PNG/redaction helpers, USD/job admission, CLI/ingest/lock behavior and documentation to verifier/selftest, three real guard mutations, catalog verification, existing canaries and governance checks. These are adequate planned failure controls without a new suite, not proof that unchanged code would already fail them.
- [Unverified — needs clone run] **Implementation evidence remains future work.** Actual decoder/filter/bomb behavior, ledger validation, request/receipt correctness, guard-mutation sensitivity and all acceptance exits must be measured in a disposable full clone after implementation. Control labels and counts alone are not passing receipts. No implementation acceptance command ran this turn.
- [Pass] **API shape and honest rollout.** `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:78`, `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:92`, `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:99`, `.relay-artifacts/GH-126-GEMINI-NANO-BANANA-3.md:107` agree with the fetched [Google image guide](https://aistudio.google.com/docs/image-generation) on Interactions/header placement, nested thinking, mask annotations and image-only upscale/8K input thresholds. The guide explicitly says output-token limits do not cap image billing. Artifact line 230 retains UNVERIFIED status and deferred pixel proof, consistent with `SOP.md:29` and `SOP.md:36`.
- [Unverified — external pricing/history limits] **Exact rates and recurrence are not independently certified.** The model/pricing URL at artifact line 77 again returned inaccessible through the web tool; numeric token-to-USD arithmetic at lines 114–117/156 is internally consistent but not a current tariff receipt. `rated 60/30/50/55` at artifact lines 49–54 has an explicit additive-scope/operator-priority/neutral-appeal rationale. The Producer's capped 50-issue recurrence query is reported evidence, not exhaustive history. These limits remain disclosed and do not turn offline plan approval into live provider certification.

Relay closed (Approved), no further turn needed. Producer (antigravity) can proceed to the separately authorized implementation workflow and its clone-based verification.


### Attestation · relay-drive — 2026-12-08T23:55:27Z
task: RELAY-gh126-plan-qa-r3
reviewer: codex
status: Approved
reviewed-head: 0cfe7b0ae6c12e0a6d818e90596e112b4791db11
added-range: 46936+8729
added-sha256: db72e291052cf53a6b7681762a3af3e01024d83719a46933ca421d68cc0575ef
gate-run: undeclared
<!-- ↓↓↓ NEXT TURN goes here (append above nothing — this marker stays last) ↓↓↓ -->
