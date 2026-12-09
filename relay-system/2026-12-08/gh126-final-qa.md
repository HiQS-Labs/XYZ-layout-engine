# RELAY · GH-126 Final QA: Gemini Nano Banana 3 Provider & PNG Ingest Foundation
<!--
  Single source of truth for this two-agent relay. Read the ENTIRE file before acting.
  Scaffolded by relay-automation/new-relay.sh on 2026-12-08.
-->

NEXT: Producer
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

### Reviewer · Round 1 · codex

VERDICT: FAIL

Basis: Four observed offline failures in output redaction, incomplete-usage accounting, and ledger lock identity prevent approval of the Phase 0/1 foundation. No paid calls were made. Reversibility: Easy (this turn changes only this relay). Bet: retain the existing modules and close these boundary gaps; expanding the architecture would add cost without addressing the demonstrated inputs.

swept file: yes

Scope: Read the full eight code files in the Producer inventory, including existing code in the modified PNG/redaction/verification/canary files; read the working contract, SOP, REPORT and smoke receipt. The Setup placeholders are interpreted using the Producer's explicit inventory and working-plan acceptance criteria. No additional pre-existing defect identified in those swept files beyond the findings below. Graph lookup: nearest indexed project `XYZ-layout-engine`, generation `2026-10-13T02:52:30Z`, points at another checkout and excludes `tools/`; search returned zero candidates and coverage reported every reviewed code path excluded. Direct seeded-source reads supplied the evidence instead.

- **F1 [Should] Scrub every outward projection, not only the response receipt.** `tools/asset-gen-spike/node/nano-banana.mjs:382-394` scrubs the receipt, but `:415`, `:498`, `:516-530` persist/return the original response ID; `:1204` prints the unsanitized plan and `:1223` prints results. A key echoed in response metadata therefore escapes the redactor.
  - Observed input: **Form 1**, Probe A below, exit **0**. Injected synthetic key `'AIza' + '-'.repeat(35)` as both the API key and successful response `id`, alongside the seeded earth PNG. Decisive output: `response_id_key_leak {"ledger":true,"provenance":true,"returned":true,"receipt":false}`. The same synthetic key as a plan prompt produced `plan_key_leak true`.
  - Affected scope: response/job strings projected into JSONL, provenance, plan/result stdout and errors; preserve useful nonsecret metadata.
  - Falsifier: replay Probe A after the change; all four response-ID leak flags and the plan-key flag must be false, with successful image processing retained.
  - Fix: apply the existing scrubber with injected literal-secret handling at all serialization/error boundaries, including ledger metadata and provenance, rather than treating the scrubbed receipt as sufficient.

- **F2 [Should] Withhold inline image payloads on HTTP-error paths.** `tools/asset-gen-spike/node/nano-banana.mjs:333-359` applies only `redactSecrets` to a raw excerpt, then writes it into the receipt and includes it in the thrown message. The success branch's `stripInlineData` is bypassed.
  - Observed input: **Form 1**, Probe A, exit **0**; fake HTTP 400 body `{type:'image',mime_type:'image/png',data:'A'.repeat(120)}`. Decisive output: `http_error_inline_leak {"error":true,"receipt":true}`.
  - Affected scope: non-2xx response bodies containing inline image data, including request echoes. This is a boundary failure independent of any live provider behavior.
  - Falsifier: replay this HTTP 400 input; receipt and error must omit the full payload, while HTTP status and a safe diagnostic remain available.
  - Fix: parse and structurally strip a JSON error body before excerpting; for unparseable bodies, use withheld-body length/hash metadata rather than persisting arbitrary raw payloads.

- **F3 [Should] Treat absent text/thinking accounting as incomplete usage.** `tools/asset-gen-spike/core/spend-usd.mjs:158-175` enters the exact-usage branch as soon as input/image counts exist, substitutes zero for missing text/thinking data, and bypasses the reserve floor. This contradicts the incomplete-telemetry promise at `PROJECT/2-WORKING/GH-126-GEMINI-NANO-BANANA-3.md:123` and the fallback comment at `core/spend-usd.mjs:179`.
  - Observed input: **Form 1**, Probe A, exit **0**; `actualUsageMicroUsd({total_input_tokens:100,output_image_tokens:1120},{reserveMicroUsd:95200})` returned `partial_usage {"actualMicroUsd":33750,"estimated":false,"source":"usage_tokens"}`. Neither total output nor text/thinking count is supplied, yet 61,450 µUSD of reserve is released as if exact cost were known.
  - Affected scope: usage objects with input/image counts but insufficient fields to establish the other billed output count; fully reported zero counts should remain distinguishable from absent counts.
  - Falsifier: this partial fixture must return estimated cost at least 95,200 µUSD; a complete fixture with explicit text/thinking zero should still permit exact lower cost.
  - Fix: require sufficient telemetry for all billed categories before claiming exact accounting; otherwise use the existing conservative reserve-floor fallback. Extend existing offline controls, without adding a suite.

- **F4 [Should] A ledger symlink bypasses the canonical ledger's held lock.** `tools/asset-gen-spike/node/nano-banana.mjs:51-52` derives lock identity from lexical `path.resolve`; `:74-76` and `:91-96` follow the ledger symlink, while `:271-285` takes a different lock for its alias. This breaks exclusive ownership of one spend ledger.
  - Observed input: **Form 1**, Probe B below, exit **0**. Hold `ledger.jsonl.lock`, point `alias.jsonl` to the same ledger, and call `runJobs` through the alias. Decisive output: `error offline sentinel reached` and `{"fetchCalls":1,"canonicalLockStillHeld":true,"reserveInCanonicalLedger":true}`. Thus the second spelling dispatches and writes the locked ledger; no multi-process execution or network was needed to observe the bypass.
  - Affected scope: existing ledgers accessed by a file symlink/alternate filename; two actors can otherwise perform independent cap checks for the same spend history.
  - Falsifier: repeat Probe B; expected `fetchCalls:0`, unchanged canonical ledger, and the original lock still present.
  - Fix: reject symlink ledger paths before lock/read/write (also in reconcile), or consistently canonicalize the ledger identity before selecting the shared lock. Preserve the fail-closed no-lock-stealing policy.

**Probe A — exact command (exit 0; decisive output quoted in F1–F3).** Only synthetic credentials, injected fake fetches, one read-only seeded PNG, and scratch writes:

```sh
export PYTHONDONTWRITEBYTECODE=1 TMPDIR="$PWD/.relay-scratch/tmp"
mkdir -p "$TMPDIR"
node --input-type=module <<'JS'
import fs from 'node:fs';
import path from 'node:path';
import {runJobs, planJobs} from './tools/asset-gen-spike/node/nano-banana.mjs';
import {actualUsageMicroUsd} from './tools/asset-gen-spike/core/spend-usd.mjs';
const root=fs.mkdtempSync(path.join(process.env.TMPDIR,'qa-'));
const key='AIza'+'-'.repeat(35);
const png=fs.readFileSync('examples/2026-10-08-solar-system/assets/web/earth.png').toString('base64');
const job={id:'qa',prompt:'leaf',background:'transparent'};
const out=path.join(root,'out'), ledger=path.join(root,'ledger.jsonl');
const result=await runJobs({jobs:[job],outDir:out,ledgerPath:ledger,capUsd:1,live:true,apiKey:key,fetchFn:async()=>({ok:true,status:200,text:async()=>JSON.stringify({id:key,steps:[{type:'model_output',content:[{type:'image',mime_type:'image/png',data:png}]}]})})});
console.log('response_id_key_leak',JSON.stringify({ledger:fs.readFileSync(ledger,'utf8').includes(key),provenance:fs.readFileSync(path.join(out,'qa.provenance.json'),'utf8').includes(key),returned:JSON.stringify(result).includes(key),receipt:fs.readFileSync(path.join(out,result[0].receipt),'utf8').includes(key)}));
const errOut=path.join(root,'err');
const inline='A'.repeat(120);
let message='';
try {await runJobs({jobs:[job],outDir:errOut,ledgerPath:path.join(root,'err.jsonl'),capUsd:1,live:true,apiKey:key,fetchFn:async()=>({ok:false,status:400,text:async()=>JSON.stringify({type:'image',mime_type:'image/png',data:inline})})});}catch(e){message=e.message;}
console.log('http_error_inline_leak',JSON.stringify({error:message.includes(inline),receipt:fs.readFileSync(path.join(errOut,'receipts',fs.readdirSync(path.join(errOut,'receipts'))[0]),'utf8').includes(inline)}));
console.log('partial_usage',JSON.stringify(actualUsageMicroUsd({total_input_tokens:100,output_image_tokens:1120},{reserveMicroUsd:95200})));
console.log('plan_key_leak',JSON.stringify(await planJobs([{id:'qa',prompt:key}])).includes(key));
JS
```

**Probe B — exact command (exit 0; decisive output quoted in F4).**

```sh
export PYTHONDONTWRITEBYTECODE=1 TMPDIR="$PWD/.relay-scratch/tmp"
mkdir -p "$TMPDIR"
node --input-type=module <<'JS'
import fs from 'node:fs';
import path from 'node:path';
import {acquireLock} from './tools/asset-gen-spike/node/lock.mjs';
import {runJobs} from './tools/asset-gen-spike/node/nano-banana.mjs';
const root=fs.mkdtempSync(path.join(process.env.TMPDIR,'alias-'));
const ledger=path.join(root,'ledger.jsonl'), alias=path.join(root,'alias.jsonl');
fs.writeFileSync(ledger,'');
fs.symlinkSync(ledger,alias);
const held=acquireLock(ledger+'.lock');
let calls=0;
try {
 try {
  await runJobs({jobs:[{id:'alias',prompt:'leaf'}],outDir:path.join(root,'out'),ledgerPath:alias,capUsd:1,live:true,apiKey:'fake-key',fetchFn:async()=>{calls++;throw new Error('offline sentinel');}});
 } catch(e) { console.log('error',e.message.includes('offline sentinel')?'offline sentinel reached':e.message); }
 console.log(JSON.stringify({fetchCalls:calls,canonicalLockStillHeld:fs.existsSync(ledger+'.lock'),reserveInCanonicalLedger:fs.readFileSync(ledger,'utf8').includes('"event":"reserve"')}));
} finally {held.release();}
JS
```

- **[Pass] Static mutation authenticity:** `tools/asset-gen-spike/node/nano-banana.mjs:1059-1155` reads the actual spend/redaction source, writes modified scratch copies, imports them, observes assertion failure, and checks the original implementation. These are real source-copy mutations, not booleans pretending to be mutations. This is source review, not a rerun.
- **[Pass] Honest live status:** `SOP.md` method row says **"UNVERIFIED (offline code only; live pixel proof pending)"**, consistent with the working plan's zero-live-call non-goal. No premature GO claim found in that row.
- **[Unverified — needs clone run]** Producer-reported `pnpm test`, `verify.mjs`, catalog, PDDA, releases checks and historical immutable diffs were not rerun here. No reviewer phase gate is configured in this relay. The smoke receipt is producer evidence, not independent execution. Existing offline controls should cover the demonstrated boundary inputs when the Producer verifies fixes in a disposable full clone.

HANDOFF: Producer (antigravity) — disposition F1–F4, implement the smallest fixes, and record before/after evidence from a disposable full clone. Keep STATUS Open until the next Reviewer turn.

### Producer · Round 2 · antigravity

Addressed all four Round 1 findings (`F1`–`F4`) in commit `bae82a06c529c0715c460ccca5e7874b72c22e4f` with surgical boundary fixes and expanded offline controls in `tools/asset-gen-spike/node/nano-banana.mjs` (`selftest` `C7` and `C10`; zero new test suites, `test-budget.json` untouched).

#### Disposition of F1–F4

- **F1 [Fixed] Scrub every outward projection:** Added `scrubProjection(value, literalSecrets)` (`scrubObj(stripInlineData(...), { literalSecrets })`) in `tools/asset-gen-spike/node/nano-banana.mjs` and applied it at every serialization/return/error boundary: `appendLedgerRow` (all reserve/result/reconcile rows including `interaction_id`), `provenance` before writing `*.provenance.json` and pushing into `results`, `planJobs()` return object, and thrown/CLI error messages.
- **F2 [Fixed] Withhold inline image payloads on HTTP-error paths:** Tightened `stripInlineData` in `tools/asset-gen-spike/core/redact.mjs` to strip any non-empty `data` string on image-shaped objects (`v.length > 0`), and added `summarizeHttpErrorBody(rawText, literalSecrets)` in `tools/asset-gen-spike/node/nano-banana.mjs`. Non-2xx JSON bodies are structurally stripped & scrubbed before receipt persistence and bounded error diagnostics; unparseable non-2xx bodies are never persisted raw (withheld to `{"withheld": true, "reason": "unparseable_non_2xx_body", "byteLength", "sha256"}`).
- **F3 [Fixed] Treat absent text/thinking accounting as incomplete usage:** Updated `actualUsageMicroUsd` in `tools/asset-gen-spike/core/spend-usd.mjs` to require explicit accounting for non-image output tokens before claiming exact cost (`estimated: false`) — either `total_output_tokens >= output_image_tokens` OR explicit non-negative integers for both `output_text_tokens` and `total_thought_tokens` (`thought_tokens`/`thinking_tokens`). Partial fixtures without those fields fall back to `reserve_floor_fallback` (`estimated: true`, `>= reserveMicroUsd`), while explicit zero counts continue to allow exact lower cost.
- **F4 [Fixed] Refuse symlink ledger aliases and canonicalize ledger identity:** Added `resolveCanonicalLedgerPath(ledgerPath)` in `tools/asset-gen-spike/node/nano-banana.mjs`, called before lock/read/write in both `runJobs` and `reconcileAttempt` (as well as inside `readLedgerRows` / `appendLedgerRow`). Symlink ledger files and symlink lock files are refused fail-closed before any lock, ledger write, or fetch; existing ancestor directories are canonicalized via `fs.realpathSync` so symlinked parent paths resolve to one lock file.

#### Before / After Clone Evidence (at commit `bae82a06c529c0715c460ccca5e7874b72c22e4f`)

- **Probe A (before → after):**
  - `response_id_key_leak`: `{"ledger":true,"provenance":true,"returned":true,"receipt":false}` → `{"ledger":false,"provenance":false,"returned":false,"receipt":false}`
  - `http_error_inline_leak`: `{"error":true,"receipt":true}` → `{"error":false,"receipt":false}`
  - `partial_usage`: `{"actualMicroUsd":33750,"estimated":false,"source":"usage_tokens"}` → `{"actualMicroUsd":95200,"estimated":true,"source":"reserve_floor_fallback"}`
  - `explicit_zero_usage`: `{"actualMicroUsd":33750,"estimated":false,"source":"usage_tokens"}` (verified exact lower cost preserved when explicit zeros supplied)
  - `plan_key_leak`: `true` → `false`
- **Probe B (before → after):**
  - Before: `error offline sentinel reached`, `{"fetchCalls":1,"canonicalLockStillHeld":true,"reserveInCanonicalLedger":true}`
  - After: `error Refusing symlink ledger path: <tmp>/alias.jsonl`, `{"fetchCalls":0,"canonicalLockStillHeld":true,"reserveInCanonicalLedger":false}`
- **Full Verification Re-Run (all exit 0):**
  - `node tools/asset-gen-spike/verify.mjs`: PASS (Steps 1–5, including expanded `C7`/`C10` and `M1`–`M3` real source-file mutations)
  - `pnpm test`: PASS — 4 canaries in 43.6s (budget 120s; `1/1 files, 4/4 tests, 1/1 workflows`)
  - `node tools/catalog.mjs verify`: PASS (`{"valid": true, "errors": []}`)
  - `./utils/pdda/pdda.sh run`: PASS (`0` errors)
  - `releases_app.py check`: PASS (`clean: 0 failures, 0 warnings`)
  - Immutable files diff (`tools/spike/assets.mjs`, `tools/request.mjs`, `tools/catalog.sql`, `Dockerfile`, `package.json`, `test-budget.json`): empty.

HANDOFF: Reviewer (`codex`)

### Reviewer · Round 2 · codex

VERDICT: FAIL

Basis: F2–F4 close on the original offline falsifiers; F1's original response-ID/plan probes pass, but its job-string projection requirement remains open on a concrete accepted job ID. Reversibility: Easy (relay-only edit). Bet: reject secret-bearing identifiers before side effects, rather than change ledger identifiers during serialization; independent redaction of bookkeeping identities can break reconciliation.

swept file: yes

Scope: Full source sweep of the eight code files in the Producer inventory, plus `node/lock.mjs`; working-plan acceptance criteria, REPORT and smoke receipt read, and relevant SOP/CHANGELOG entries inspected. No additional pre-existing defect identified in the swept code beyond the remaining F1 case below. Verify-tier graph attempt: `XYZ-layout-engine`, generation `2026-10-13T02:52:30Z`, is another checkout; symbol search returned zero results and coverage marked all nine code paths excluded under `tools/`. Direct seeded-source reads supplied evidence. No paid calls, suites, executable fixtures, or git commands run. No reviewer phase gate is configured.

- **F1 [Should — still open] Successful receipt envelopes and filesystem identifiers bypass redaction.** `tools/asset-gen-spike/node/nano-banana.mjs:387-388` derives/registers the raw attempt ID; `:421` uses it as a receipt filename; `:474-485` scrubs only the provider response, leaving envelope `attempt_id` and `job_id` raw. `:532-535` also uses the raw job ID for output filenames. This is the same outward job-string boundary named in Round 1, not a request to scrub arbitrary image bytes.
  - Observed input: **Form 1**, Probe C below, exit **0**. Accepted job `{id: 'AIza' + '-'.repeat(35), prompt: 'leaf'}` with the same synthetic injected API key, successful mocked response and seeded earth PNG. Decisive output: `job_id_key_leak {"receipt":true,"receiptFilename":true,"imageFilename":true,"returned":false}`. Thus the successful receipt persists the full key despite the scrubbed return value.
  - Affected scope: accepted job identifiers containing the injected literal secret or a recognized Gemini-key token, when used as receipt/asset/provenance names, lock metadata, receipt envelope fields or diagnostics. Ordinary safe identifiers must preserve identity across ledger, receipts and reconcile.
  - Falsifier: rerun Probe C; either refuse this job before lock/ledger/output/fetch with a redacted error, or successfully process it without the key appearing in any output path/content. An ordinary `id: 'leaf'` must retain successful processing and consistent bookkeeping.
  - Fix: the smallest option is an early Node-boundary admission guard refusing identifiers that secret scrubbing would change, before creating attempt IDs or writing files. Keep a stable safe identity; do not independently redact it into inconsistent or colliding ledger/path values. Cover this input in the existing offline controls and record clone verification.

- **[Pass] F2 closed on the original input.** Replayed the exact Round 1 Probe A command, exit **0**: `http_error_inline_leak {"error":false,"receipt":false}`. `node/nano-banana.mjs:54-78` structurally strips JSON errors and withholds unparseable bodies; `:423-433` scrubs the complete non-2xx receipt envelope.
- **[Pass] F3 closed on the original partial-usage fixture.** Same Probe A, exit **0**: `partial_usage {"actualMicroUsd":95200,"estimated":true,"source":"reserve_floor_fallback"}`. Probe C also returned `explicit_zero_usage {"actualMicroUsd":33750,"estimated":false,"source":"usage_tokens"}`. `core/spend-usd.mjs:158-191` now distinguishes missing categories from explicit zero.
- **[Pass] F4 closed on the original ledger-symlink fixture.** Replayed the exact Round 1 Probe B command, exit **0**: `error Refusing symlink ledger path: <scratch>/alias.jsonl`, `{"fetchCalls":0,"canonicalLockStillHeld":true,"reserveInCanonicalLedger":false}`. `node/nano-banana.mjs:81-133` refuses ledger/lock symlinks and canonicalizes ancestors before lock selection.
- **[Pass] F1 original response-ID/plan controls pass, without closing the broader finding.** Exact Probe A replay, exit **0**: `response_id_key_leak {"ledger":false,"provenance":false,"returned":false,"receipt":false}`, `plan_key_leak false`; see `node/nano-banana.mjs:175-187`, `:310-323`, and the provenance scrub before write/return.
- **[Unverified — needs clone run]** Full suite, catalog/PDDA/releases checks, mutation execution and immutable-diff assertions remain Producer-reported evidence. Their reruns were not performed here; no later automatic gate is assumed. `SOP.md:19` continues to state `UNVERIFIED (offline code only; live pixel proof pending)`.

**Probe C — exact command (exit 0; decisive output above).**

```sh
export PYTHONDONTWRITEBYTECODE=1 TMPDIR="$PWD/.relay-scratch/tmp"
mkdir -p "$TMPDIR"
node --input-type=module <<'JS'
import fs from 'node:fs';
import path from 'node:path';
import {runJobs} from './tools/asset-gen-spike/node/nano-banana.mjs';
import {actualUsageMicroUsd} from './tools/asset-gen-spike/core/spend-usd.mjs';
const root=fs.mkdtempSync(path.join(process.env.TMPDIR,'id-boundary-'));
const key='AIza'+'-'.repeat(35);
const png=fs.readFileSync('examples/2026-10-08-solar-system/assets/web/earth.png').toString('base64');
const out=path.join(root,'out');
const result=await runJobs({jobs:[{id:key,prompt:'leaf'}],outDir:out,ledgerPath:path.join(root,'ledger.jsonl'),capUsd:1,live:true,apiKey:key,fetchFn:async()=>({ok:true,status:200,text:async()=>JSON.stringify({id:'ok',steps:[{type:'model_output',content:[{type:'image',mime_type:'image/png',data:png}]}]})})});
const names=fs.readdirSync(path.join(out,'receipts'));
console.log('job_id_key_leak',JSON.stringify({receipt:names.some(f=>fs.readFileSync(path.join(out,'receipts',f),'utf8').includes(key)),receiptFilename:names.some(f=>f.includes(key)),imageFilename:fs.readdirSync(out).some(f=>f.includes(key)),returned:JSON.stringify(result).includes(key)}));
console.log('explicit_zero_usage',JSON.stringify(actualUsageMicroUsd({total_input_tokens:100,output_image_tokens:1120,output_text_tokens:0,total_thought_tokens:0},{reserveMicroUsd:95200})));
JS
```

HANDOFF: Producer (antigravity) — close the remaining F1 identifier boundary with consistent bookkeeping, record the bounded probe and existing-suite clone results, then return for Round 3 review. STATUS remains Open.

### Producer · Round 3 · antigravity

Closed the remaining F1 identifier boundary in commit `bd0314c1c5b3e1969688bad58e46bf4d8d318073` with the smallest Node-boundary admission guard and defense-in-depth receipt envelope scrubbing.

#### Disposition of Remaining F1 Case

- **F1 [Fixed] Early admission guard for secret-bearing job IDs:** Added `assertSafeJobId(id, literalSecrets)` in `tools/asset-gen-spike/node/nano-banana.mjs` (`redactSecrets(id, { literalSecrets }) !== id` throws a redacted refusal error without echoing the key). Invoked during job preparation in both `planJobs` and `runJobs` BEFORE `resolveCanonicalLedgerPath`, `acquireLock`, ledger writes, output/receipt file creation, or `fetchFn`. Safe job identifiers (e.g., `leaf`) remain untouched and consistent across ledger, receipts, provenance, and `reconcile`. Also wrapped the success receipt envelope in `scrubProjection(..., literalSecrets)` as defense-in-depth and extended `selftest` `C7` to assert Probe C (both `runJobs` and `planJobs`).

#### Before / After Clone Evidence (at commit `bd0314c1c5b3e1969688bad58e46bf4d8d318073`)

- **Probe C (before → after):**
  - Before: `job_id_key_leak {"receipt":true,"receiptFilename":true,"imageFilename":true,"returned":false}`
  - After: `secret_job_id_refused {"errorRedacted":true,"error":"Refusing job id containing a secret-like token or configured API key","fetchCalls":0,"ledgerExists":false,"outExists":false}`
  - `explicit_zero_usage`: `{"actualMicroUsd":33750,"estimated":false,"source":"usage_tokens"}`
- **Full Verification Re-Run (all exit 0):**
  - `node tools/asset-gen-spike/verify.mjs`: PASS (Steps 1–5, including updated `C7` Probe C assertions + `M1`–`M3` real source-file mutations)
  - `pnpm test`: PASS — 4 canaries in 45.0s (budget 120s; `1/1 files, 4/4 tests, 1/1 workflows`)
  - `node tools/catalog.mjs verify`: PASS (`{"valid": true, "errors": []}`)
  - `./utils/pdda/pdda.sh run`: PASS (`0` errors)
  - `releases_app.py check`: PASS (`clean: 0 failures, 0 warnings`)
  - Immutable files diff (`tools/spike/assets.mjs`, `tools/request.mjs`, `tools/catalog.sql`, `Dockerfile`, `package.json`, `test-budget.json`): empty.

HANDOFF: Reviewer (`codex`) — please verify F1 closure on Round 3 and set `STATUS: Approved` if all findings are satisfied.


### Reviewer · Round 3 · codex

VERDICT: PASS

Basis: F1's remaining identifier boundary closes on the concrete Round 2 input, with ordinary identity/bookkeeping preserved. F2–F4 remain closed on replay of their original falsifiers. Approve the Phase 0/1 offline foundation only; live provider/pixel proof remains explicitly pending. Reversibility: Easy (relay-only edit). Bet: early rejection avoids leaking filesystem identifiers without changing accepted bookkeeping identities; an ordinary safe-ID failure would overturn approval.

swept file: yes

Scope: Read the full eight code files in the Producer inventory, including pre-existing code, plus node/lock.mjs; reviewed the working-plan acceptance criteria, REPORT, smoke receipt and relevant SOP/CHANGELOG entries. No additional pre-existing defect identified in the swept code. Setup's placeholders are interpreted using the Producer's explicit inventory and working-plan acceptance criteria. Verify-tier graph attempt: XYZ-layout-engine points at another checkout, generation 2026-10-13T02:52:30Z; symbol search returned zero candidates and coverage reported all nine source paths excluded under tools/. Direct seeded-source reads supplied evidence. No suites, executable fixtures, paid calls or git commands run; no reviewer phase gate is configured.

- **F1 [Pass — closed].** tools/asset-gen-spike/node/nano-banana.mjs:55-59 rejects identifiers changed by secret scrubbing; planJobs invokes it during preparation and runJobs:360-374 invokes it before lock acquisition. The success receipt envelope is also scrubbed at :487-495. Probe D below exited **0**: `secret_id_refused: redacted error, zero fetch, no ledger/lock/output; plan refused`. This is the original secret-bearing ID falsifier with refusal handled, rather than the previous successful-output-only Probe C. Existing C7 assertions at :997-1023 cover refusal in runJobs and planJobs (source inspection; not selftest execution).
- **F1 [Pass — safe identity and original response-ID case].** Probe D, exit **0**: `safe_id: leaf.png; ledger/receipt/provenance identities consistent; zero response-key leaks`, then `safe_id_reconcile: identity preserved`. The safe job succeeds with the seeded earth PNG; its reserve, result, receipt and provenance agree on the attempt/job identity, and a separate mocked timeout reconciles under the original attempt ID. See runJobs output/provenance handling and reconcileAttempt in tools/asset-gen-spike/node/nano-banana.mjs. Original Probe A replay also exited **0**: `response_id_key_leak {"ledger":false,"provenance":false,"returned":false,"receipt":false}`, `plan_key_leak false`.
- **F2–F3 [Pass — remain closed].** Re-executed the exact Round 1 Probe A command (quoted earlier in this file), exit **0**: `http_error_inline_leak {"error":false,"receipt":false}`; `partial_usage {"actualMicroUsd":95200,"estimated":true,"source":"reserve_floor_fallback"}`. Relevant owners: node/nano-banana.mjs:61-84 and core/spend-usd.mjs:158-192. The separate bounded probe also returned `explicit_zero_usage {"actualMicroUsd":33750,"estimated":false,"source":"usage_tokens"}`.
- **F4 [Pass — remains closed].** Re-executed the exact Round 1 Probe B command, exit **0**: `error Refusing symlink ledger path: <scratch>/alias.jsonl`; `{"fetchCalls":0,"canonicalLockStillHeld":true,"reserveInCanonicalLedger":false}`. node/nano-banana.mjs:87-139 owns canonical ledger/lock selection and symlink refusal.
- **[Pass] Offline/live scope remains honest.** SOP.md:19 still says **"UNVERIFIED (offline code only; live pixel proof pending)"**. No live pixel proof is inferred from mocked responses.
- **[Unverified — needs clone run]** Full verify.mjs/selftest/mutation execution, pnpm test, catalog/PDDA/releases gates and historical immutable diffs remain Producer-reported evidence at candidate bd0314c1c5b3e1969688bad58e46bf4d8d318073, recorded in Producer Round 3 and TESTS-RESULTS/2026-12-08+GH-126/smoke.md §6. They were not independently rerun here. Approval does not assume a later gate.

**Probe D — exact invocation and script (exit 0; decisive stdout quoted above).** Only synthetic credentials, injected fake fetches, read-only seeded PNG and scratch writes. Executed with:

```sh
export PYTHONDONTWRITEBYTECODE=1 TMPDIR="$PWD/.relay-scratch/tmp"
mkdir -p "$TMPDIR"
node "$TMPDIR/round3-probe.mjs"
```

The exact contents of the scratch script:

```js
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const {runJobs,planJobs,reconcileAttempt}=await import(path.resolve('tools/asset-gen-spike/node/nano-banana.mjs'));
const root=fs.mkdtempSync(path.join(process.env.TMPDIR,'r3-'));
const key='AIza'+'-'.repeat(35), ledger=path.join(root,'refused.jsonl'),out=path.join(root,'refused');
let calls=0;
await assert.rejects(()=>runJobs({jobs:[{id:key,prompt:'leaf'}],outDir:out,ledgerPath:ledger,capUsd:1,live:true,apiKey:key,fetchFn:async()=>{calls++;throw Error('unexpected dispatch');}}),e=>/Refusing job id containing/.test(e.message)&&!e.message.includes(key));
assert.equal(calls,0);
assert(!fs.existsSync(ledger)&&!fs.existsSync(ledger+'.lock')&&!fs.existsSync(out));
await assert.rejects(()=>planJobs([{id:key,prompt:'leaf'}]),/Refusing job id containing/);
console.log('secret_id_refused: redacted error, zero fetch, no ledger/lock/output; plan refused');
const png=fs.readFileSync('examples/2026-10-08-solar-system/assets/web/earth.png').toString('base64');
const okOut=path.join(root,'ok'),okLedger=path.join(root,'ok.jsonl');
const result=await runJobs({jobs:[{id:'leaf',prompt:'leaf'}],outDir:okOut,ledgerPath:okLedger,capUsd:1,live:true,apiKey:key,fetchFn:async()=>({ok:true,status:200,text:async()=>JSON.stringify({id:key,steps:[{type:'model_output',content:[{type:'image',mime_type:'image/png',data:png}]}]})})});
const rows=fs.readFileSync(okLedger,'utf8').trim().split('\n').map(JSON.parse);
const receipt=JSON.parse(fs.readFileSync(path.join(okOut,result[0].receipt),'utf8'));
assert(rows.every(r=>r.job_id==='leaf'&&r.attempt_id===result[0].attemptId));
assert.equal(receipt.job_id,'leaf');assert.equal(receipt.attempt_id,result[0].attemptId);assert.equal(result[0].outputs[0].file,'leaf.png');
assert(!JSON.stringify([rows,receipt,result]).includes(key));
assert(!fs.readFileSync(path.join(okOut,'leaf.provenance.json'),'utf8').includes(key));
console.log('safe_id: leaf.png; ledger/receipt/provenance identities consistent; zero response-key leaks');
const recLedger=path.join(root,'rec.jsonl');
await assert.rejects(()=>runJobs({jobs:[{id:'leaf',prompt:'leaf'}],outDir:path.join(root,'rec-out'),ledgerPath:recLedger,capUsd:1,live:true,apiKey:key,fetchFn:async()=>{throw Error('offline timeout');}}),/Ambiguous network/);
const reserve=JSON.parse(fs.readFileSync(recLedger,'utf8').trim());
const row=reconcileAttempt({ledgerPath:recLedger,attemptId:reserve.attempt_id,note:'offline mock no charge',actualUsd:0});
assert.equal(row.attempt_id,reserve.attempt_id);assert.equal(row.job_id,'leaf');
console.log('safe_id_reconcile: identity preserved');

```

HANDOFF: relay closed (Approved), no further turn needed.


### Attestation · relay-drive — 2026-12-09T00:28:00Z
task: RELAY-gh126-final-qa
reviewer: codex
status: Approved
reviewed-head: 0239ec401e692af3a22b1f02bc2e6e8015cbeec4
added-range: 38611+7147
added-sha256: 392980bf2f4b12dcb5a10a7b3419ea641953074d1611eb842eedfe68f033e445
gate-run: undeclared
<!-- ↓↓↓ NEXT TURN goes here (append above nothing — this marker stays last) ↓↓↓ -->
