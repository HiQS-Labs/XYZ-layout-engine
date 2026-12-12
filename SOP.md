# SOP: choosing an image generation method

> **Public repo. Do not add PII or credentials to this file** (no keys, tokens, account emails, signed URLs, key-file paths, or personal data). Describe the method only; keep anything private outside the repo.

Last verified: 2026-12-08 (Gemini Interactions API `gemini-nano-banana-3`, `Api-Revision: 2026-05-20`; Higgsfield CLI 1.1.26 last verified 2026-10-09). Evidence: `TESTS-RESULTS/2026-12-08+GH-126/live-spike.md`, `examples/2026-10-09-cell-division/FINDINGS.md`, `cli-spike-ledger.jsonl`, `spike-ledger.jsonl`, and issues #8 and #126.

## The rule

To generate an image that must have a transparent background, use either **Gemini Nano Banana 3** (`tools/asset-gen-spike/node/nano-banana.mjs` with `background: "transparent"`, `mime_type: "image/png"`) or the **Higgsfield CLI** (`--background transparent`), and check the alpha channel of every result yourself. Do not use the Higgsfield REST API for transparency. Do not rely on the Higgsfield MCP connector; it is untested.

Agents: follow `skills/gemini-image/SKILL.md` for Gemini Nano Banana 3 (`generate`, `layers`, `mask_edit`, `upscale`), or `skills/higgsfield-cli/SKILL.md` for the Higgsfield CLI. Each skill carries out its procedure below step by step; if a skill and this file disagree, this file wins. For Higgsfield, the CLI remains the only chosen route (issue #8's Phases 1 to 4 were dropped on 2026-10-12).

| Method | Transparent image | Status | Use it for |
|---|---|---|---|
| CLI `higgsfield generate create gpt_image_2_5 --background transparent` | Real alpha in 4 of 4 runs; the `--background opaque` control came back opaque | GO | Anything that needs a transparent PNG, and any other Higgsfield image |
| REST `api.higgsfield.ai` (`marketing-studio/image/flare`, `/sunburst`) | 0 of 12 had alpha. `background` and `output_format` are accepted and ignored | NO-GO for transparency | Nothing in this repo. Opaque images are possible but the CLI does the same job with a price check and a balance |
| MCP connector | Not tested (could not be connected from the test environment) | Unknown | Only after a spike that passes the same alpha check |
| HiQS `background: transparent` on the OpenAI endpoint | Produced the transparent Solar System assets in `examples/2026-10-08-solar-system/`; the API's `background=transparent` support is described in `PROJECT/4-MISC/OPENAI-IMAGE-GPT-TRANSPARENCY.txt` | GO (not re-tested here) | The other working transparent path; use it when Higgsfield credits or sign-in are not available |
| Gemini Interactions API (`gemini-nano-banana-3`, `tools/asset-gen-spike/node/nano-banana.mjs`) | Real alpha in 2 of 2 transparent `generate` runs (`1:1` `1024x1024` and `4:1` `2048x512`, `minAlpha: 0`, `cornerAlpha: [0,0,0,0]`, trace alpha `1260–2015` px at `alpha < 16`); `opaque` control came back opaque (`real_alpha: false`); `layers` returned 3 registered `1024x1024` PNGs (opaque layer 0 + transparent layers 1 & 2); all 6 outputs passed `caBX` normalization, `inspectPng`, `inspect-alpha.mjs`, and dark/light halo inspection ($0.231847 total across 4 calls) | GO | Native transparent PNGs (`1:1` and panoramic ratios such as `4:1`), registered layer decomposition, and non-interactive/CI-compatible USD-budgeted generation without browser sign-in. Always ingest through `nano-banana.mjs`/`png-ingest.mjs` so C2PA `caBX` chunks are stripped for `inspectPng`. |

## Procedure (CLI)

Run one job at a time. Never retry a failed job automatically; read the failure first.

1. Sign-in. `higgsfield account status --json` must return your credits. If it does not, the operator runs `higgsfield auth login` (browser sign-in). An agent cannot do this step.
2. Get the operator's credit cap for the work, in writing. No cap, no spend. Note the starting balance from `account status --json`.
3. Price it. If the job attaches a transparent local reference, do the step 7 inspection of it first, with the operator's upload approval, and quote with the file you will actually use. `higgsfield generate cost gpt_image_2_5 <same flags as the create> --json` returns `{"credits": N}`. Stop if the price is missing, not a finite positive number, or would take the total past the cap. Observed prices: 0.25 credits at 1k/low, 0.5 at 1k/medium (about $0.015 and $0.03 per image, from 1.5 credits costing about $0.09).
4. Generate. `higgsfield generate create gpt_image_2_5 --prompt "..." --variant flare --quality low --resolution 1k --aspect_ratio 1:1 --background transparent --wait --json`. Flare and Sunburst both returned alpha; Flare is faster.
5. Download the `result_url` of the finished job (it is a signed URL; do not store its query string anywhere).
6. Verify alpha. Run `node examples/2026-10-09-cell-division/inspect-alpha.mjs <file>`. Accept only `"format": "png"` with `real_alpha: true` (an alpha channel, a minimum alpha below 255, and transparent pixels). An image that merely looks transparent, or has a baked checkerboard, fails.
7. Look at the image on the colour it will sit on. Alpha can be real and still have a halo. Do the same for transparent *input* artwork (a logo or mark) before the first paid shot that uses it: view it on both a dark and a light background to catch hidden white linework, open cutouts and stray dark specks. Keep the transparent master untouched and pass a derived background-backed copy when the target surface calls for it. Attaching a local file to a Higgsfield job uploads it, even for `cost`, so it needs the operator's approval (`skills/higgsfield-cli/SKILL.md`, trap 4).
8. Record the job: label, parameters, credits, job id, file hash, alpha result. Credits only; never the account email, token or full URL. `examples/2026-10-09-cell-division/higgsfield-cli-spike.py` is a worked runner (spend gate, ledger, redaction); copy its approach, not its prompts.
9. Re-read `account status --json` at the end and compare the spend with the quote.

## Procedure (Gemini Nano Banana 3)

Run one batch at a time through `tools/asset-gen-spike/node/nano-banana.mjs`. Never auto-retry an ambiguous failure (timeout, network error, 5xx, or 429); reconcile the ledger first.

1. Confirm `GEMINI_API_KEY` is available in the environment or a mode-600 file outside the repository. Never print or commit the key.
2. Get the operator's USD cap for the work, in writing. No cap, no spend. Keep the ledger and raw outputs outside the repository (for example `$TMPDIR/gemini-out/`).
3. Plan first (zero network, zero spend): `node tools/asset-gen-spike/node/nano-banana.mjs plan --jobs <jobs.json>`. Check the local reserve estimate (`totalReserveUsd`) against the cap. Note that `--cap-usd` is a local pre-call reserve and post-call reconciliation budget, not a provider-enforced billing ceiling (the Interactions API rejects `max_output_tokens`).
4. Run under the cap: `node tools/asset-gen-spike/node/nano-banana.mjs run --jobs <jobs.json> --out-dir <out> --ledger <ledger.jsonl> --cap-usd <usd> --live`. Use `require_renderer_compatible: true` on jobs targeting the strict renderer (`<= 8192` per side, `<= 16,777,216` pixels, `<= 5 MiB`). The runner automatically strips safe ancillary chunks such as C2PA `caBX` (observed on 6 of 6 live outputs) and promotes opaque 8-bit RGB layers to 8-bit RGBA when within renderer limits.
5. Verify alpha independently: run `node examples/2026-10-09-cell-division/inspect-alpha.mjs <file>` on every transparent output (accept only `"format": "png"` with `"real_alpha": true`) and review `alphaStats` (`emptyBelow: 16`) from the provenance file.
6. Look at every transparent output on both a dark and a light background (and stacked together for `layers`) to catch halos, cut-off edges, or registration drift.
7. Commit only accepted assets with their redacted provenance entry (provider, model, `apiRevision`, job parameters, `interactionId`, hashes, dimensions, `alphaStats`, actual USD spend). Keep raw receipts and ledger files outside the repo.
8. Review actual ledger spend vs the cap. If a run stops on an ambiguous timeout/5xx/429, verify provider billing first and settle with `reconcile --ledger <ledger.jsonl> --attempt <id> --note "<reason>" [--actual-usd <usd>]` before running again.

## Rules that always apply

- The setting is not proof. A flag the API accepts without error can still be ignored (REST did exactly this). Always run step 6.
- Keep key files and tokens out of the repo, out of chat, out of logs. Never print any part of a key. If you must test a key file, check its mode is 600 first.
- Spend only under an explicit operator cap, and stop at the cap.
- Stop and touch up; do not retry a near-winner. When a take gets the lighting, camera angle and composition right (about 95%) and fails only on an isolated, verifiable defect (an emblem or mark, a grid or seam bleed, a small seam), stop spending and finish it deterministically at `0` credits. A "keep 95% identical, fix 5%" retry often regresses the rest of the frame. Record the step in the asset's `provenance.json`: `derivedFrom` (the accepted take) and `postProcess` (what was done to it).
- Commit only the assets you use, with provenance (provider, model, parameters, job id, hashes). Raw downloads stay out of the repo.
- In PRs and commits, never write a GitHub closing keyword next to an issue number unless you mean to close it, even in a negation: "does not close #8" closed #8 once.

## Known limits (revisit these before relying on the result)

- 5 CLI jobs, one account, 1k resolution, cell-biology prompts only. Higher resolutions and other subjects are unmeasured.
- The CLI needs an interactive browser sign-in, so unattended or CI use is untested.
- Why the CLI returns alpha and REST does not is unknown. A CLI update or a REST docs change could flip either result.
- The CLI's `image_background_remover` model and `remove_bg` parameter were not tried.
- The prompting, reference and touch-up rules (`SYSTEM-INSTRUCTIONS.md` AS-15 and AS-16; `skills/higgsfield-cli/SKILL.md` traps 6 to 10) come from reference-led production runs on `nano_banana_2` and `gpt_image_2_5`, not from the transparent-PNG runs above. Per-rule run counts are in that trap table. Other models are unmeasured; revisit when a model or CLI version changes.
- Gemini Nano Banana 3 live pixel evidence (2026-12-08) covers 4 live calls (6 PNGs) at `1K` (`generate` `1:1` transparent, `1:1` opaque control, `4:1` transparent, and `layers` `1:1` 3-layer decomposition). Live pixel behavior at `2K`/`4K`/`8K`, `mask_edit`, and `upscale` has offline contract/unit proof only; verify with `inspect-alpha.mjs` and visual inspection on first live use.

## When to change this SOP

Update the table and the "Last verified" date when any of these happens: an MCP spike runs (pass or fail); the Higgsfield REST docs list a transparency field; a Higgsfield CLI version changes `--background` behaviour; or a Gemini `Api-Revision`, model ID, chunk/alpha behavior, or `mask_edit`/`upscale`/`4K`/`8K` live spike changes observed results. Record the evidence in the same change, and update `skills/higgsfield-cli/SKILL.md` or `skills/gemini-image/SKILL.md` with it.

## Publishing example renders

- Put public PNG and HTML render outputs in the example's `renders/` folder. Keep existing
  versioned `renders-vN/` snapshots at their recorded paths.
- Keep input assets and verification receipts with the example. Root `index.html` files are
  navigation entry points. Four legacy PNG paths are relative symlinks for immutable catalog
  records. Link to the actual output under `renders/` in current documentation.
- Example scripts that generate final previews publish them to the gitignored
  [REVIEW folder](REVIEW/README.md) via `publishForReview`. Use a separate scratch output directory
  for experiments and deliberate red controls.
