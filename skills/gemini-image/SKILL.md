---
name: gemini-image
description: Generate transparent PNGs, registered multi-layer PNG stacks, hard-mask edits, or direct upscales with Gemini Nano Banana 3 (`gemini-nano-banana-3`) for the XYZ Layout Engine repo, under an operator USD cap, with `caBX` chunk normalization, proven alpha, and redacted provenance. Use when asked to "generate an image with Gemini", "use Nano Banana 3", "generate transparent PNG / layers / mask edit / upscale with Gemini", or "/gemini-image <subject>". Works only inside an XYZ Layout Engine checkout (needs `SOP.md`, `tools/asset-gen-spike/node/nano-banana.mjs`, and `examples/2026-10-09-cell-division/inspect-alpha.mjs`).
---

# gemini-image

Run Gemini Nano Banana 3 (`gemini-nano-banana-3`, Interactions API `Api-Revision: 2026-05-20`) through `tools/asset-gen-spike/node/nano-banana.mjs`, under a written operator USD cap, normalizing C2PA/ancillary PNG chunks for the strict renderer and verifying every transparent output's alpha pixels independently. `SOP.md` at the repo root is the rule this skill carries out; if the two disagree, `SOP.md` wins and this skill needs fixing.

## Before you start

- Read `SOP.md`, and `SYSTEM-INSTRUCTIONS.md` if the image is for a diagram or recipe (its AS-15 / AS-16 rules govern prompts and art direction).
- Confirm `GEMINI_API_KEY` is set in the environment (or loaded in-memory from a mode-600 key file outside the repository). Never print, log, or commit any part of the key.
- Confirm Node 22+ and the pinned Playwright runtime are installed for `inspect-alpha.mjs` (`pnpm install --frozen-lockfile`; if Chromium is missing, `pnpm exec playwright install chromium`).
- Paid calls need a **written USD cap from the operator** for this piece of work (`--cap-usd`). No cap, no spend. Observed live costs at `1K` (2026-12-08): `$0.0353–$0.0355` per single image (`minimal` thinking) and `$0.1255` for a 3-layer `1K` decomposition (`high` thinking).

## Supported modes

| Mode | Purpose | Key job fields | Live status (2026-12-08) |
|---|---|---|---|
| `generate` | Single transparent or opaque PNG/JPEG (`1:1`, `4:1`, `8:1`, `16:9`, `21:9`, etc., `1K`–`8K`) | `id`, `prompt`, `background` (`"transparent"` default), `aspect_ratio`, `image_size`, `thinking_level`, `require_renderer_compatible` | **GO** (live verified at `1K` `1:1` & `4:1`) |
| `layers` | Full-canvas registered 2–8 layer PNG stack (typically 3–6) | `id`, `prompt`, `aspect_ratio`, `image_size`, `max_layers` (`2..8`), `thinking_level: "high"` | **GO** (live verified at `1K` 3-layer stack) |
| `mask_edit` | Localized edit preserving unmasked pixels (white `> 127` editable, black `<= 127` preserved) | `id`, `prompt`, `base_image`, `mask_image` (lossless opaque-grayscale PNG matching base dims) | Offline-verified; inspect live on first use |
| `upscale` | Direct upsample to `2K`/`4K`/`8K` (image-only; forbids `prompt`/`aspect_ratio`/`background`) | `id`, `images` (1–14 paths; `8K` requires 2K-tier input), `image_size` | Offline-verified; inspect live on first use |

## Procedure

Keep raw outputs, receipts, and the USD ledger **outside the repository** (for example `$TMPDIR/gemini-out/`). Commit only accepted final assets and their redacted provenance entries.

1. **Author `jobs.json` outside the repo.** Set `require_renderer_compatible: true` for any asset that will enter the strict layout renderer (each side `<= 8192`, total pixels `<= 16,777,216`, normalized PNG `<= 5 MiB`). For transparent cutouts, specify the isolated subject with no backdrop, no drop shadow, and no text. If passing local reference artwork, inspect transparent references on both dark and light backgrounds first (`SOP.md`, step 7) and get explicit operator approval before uploading private files.
2. **Plan first (zero network, zero spend).**
   ```sh
   node tools/asset-gen-spike/node/nano-banana.mjs plan --jobs "$TMPDIR/gemini-out/jobs.json"
   ```
   Verify `totalReserveUsd` fits inside the operator's written USD cap. Remember that `--cap-usd` is a **local planning and post-call reconciliation budget**, not a provider-enforced billing ceiling (the Interactions API forbids `max_output_tokens`).
3. **Run under the cap.**
   ```sh
   node tools/asset-gen-spike/node/nano-banana.mjs run \
     --jobs "$TMPDIR/gemini-out/jobs.json" \
     --out-dir "$TMPDIR/gemini-out/out" \
     --ledger "$TMPDIR/gemini-out/ledger.jsonl" \
     --cap-usd <USD_CAP> \
     --live
   ```
   The runner acquires an exclusive lock on the ledger, records a pre-call reserve, dispatches once (no auto-retry), strips safe ancillary chunks (including C2PA `caBX`), checks `decodeRgba8` + `alphaBBox` (`emptyBelow: 16`), verifies unchanged `tools/spike/assets.mjs` `inspectPng` when within renderer limits, settles exact micro-USD spend from `usage`, and writes `<id>.provenance.json` plus a redacted receipt.
4. **Prove alpha independently.** Working directory: repository root:
   ```sh
   node examples/2026-10-09-cell-division/inspect-alpha.mjs "$TMPDIR/gemini-out/out/<id>.png"
   ```
   For transparent assets, accept only `"format": "png"` with `"real_alpha": true`. Also check `alphaStats` in `<id>.provenance.json` (`traceCount` at `alpha 1..15`, `bbox`, `rendererCompatible`).
5. **Visual inspection.** View every transparent output on both a dark and a light background (and stacked together for `layers`) to confirm zero halo, clean edges, and proper layer registration. If a near-winner (~95%) has one localized flaw, follow `SOP.md`'s stop-and-touchup rule (or use `mask_edit` only if explicitly justified) instead of regenerating blindly.
6. **Record provenance & commit only accepted assets.** Copy only the chosen normalized PNG(s) into the consuming example's `assets/` folder and record the redacted provenance fields (`provider`, `model`, `apiRevision`, `interactionId`, `job`, `outputs[].{width,height,byteLength,strippedChunks,rawSha256,normalizedSha256,rendererCompatible,alphaStats}`, `actualMicroUsd` / `actualUsd`). Never commit `GEMINI_API_KEY`, key file paths, raw receipts, or inline base64 strings.
7. **Reconcile ambiguous failures (if any).** Clean pre-billing rejections (HTTP `400`/`401`/`402`/`403`/`404`) auto-settle at `$0`. Any timeout, network failure, `5xx`, or `429` leaves the reserve unresolved and blocks further dispatches until you verify provider billing and run:
   ```sh
   node tools/asset-gen-spike/node/nano-banana.mjs reconcile \
     --ledger "$TMPDIR/gemini-out/ledger.jsonl" \
     --attempt <attempt_id> \
     --note "<billing verification note>" \
     [--actual-usd <usd>]
   ```
8. **Report spend.** Report exact settled `actualUsd` from the ledger against the operator's USD cap.

## Known traps

| # | Trap | Working pattern | Evidence |
|---|---|---|---|
| 1 | Live `gemini-nano-banana-3` PNGs include a C2PA `caBX` ancillary chunk, which unchanged `tools/spike/assets.mjs` `inspectPng` rejects. | Always ingest through `nano-banana.mjs` / `png-ingest.mjs` (`normalizeCriticalChunks`), never pass raw API PNGs directly to the renderer. | 6 of 6 live outputs on 2026-12-08 (`strippedChunks: ["caBX"]`) |
| 2 | Empty background pixels carry trace alpha (`alpha 1..15`; 1,260–10,934 px observed live) even when corners are `alpha === 0`. | Use `emptyBelow = 16` (`alphaBBox`) for tight bounding boxes and confirm `real_alpha: true` with `inspect-alpha.mjs`. | `TESTS-RESULTS/2026-12-08+GH-126/live-spike.md` |
| 3 | The Interactions API reports `total_thought_tokens` *separately* from `total_output_tokens` and reports image tokens inside `output_tokens_by_modality`. | Use `nano-banana.mjs`'s built-in accounting (`core/spend-usd.mjs`), which bills thought tokens additively and parses `output_tokens_by_modality`. | 4 of 4 live receipts on 2026-12-08 |
| 4 | `--cap-usd` is NOT provider-enforced because `max_output_tokens` is rejected by the Interactions API. | Run `plan` first, start with `thinking_level: "minimal"` or `"medium"` at `1K`, and keep `max_layers` tight. | `core/nano-banana.mjs` & `core/spend-usd.mjs` |
| 5 | `layers` Layer 0 is typically an opaque backdrop (and may arrive as 8-bit RGB `colorType=2`). | `png-ingest.mjs` losslessly promotes opaque 8-bit RGB to renderer-compatible 8-bit RGBA when `!requireAlpha`; do not force `background: "transparent"` on `layers`. | Live Shot 4 (`spike-layers-1k`) & `verify.mjs` |
| 6 | Retrying an ambiguous timeout/5xx/429 can double-bill. | Never auto-retry; check billing and run `reconcile` first. | `SOP.md` & `node/nano-banana.mjs` |
| 7 | `8K` and panoramic outputs (`> 8192` on a side, `> 16,777,216` px, or `> 5 MiB`) are preserved without silent downsampling and marked `rendererCompatible: false`. | Set `require_renderer_compatible: true` when the asset must enter `tools/render.mjs` unchanged, or explicitly downsample as a documented derivative. | `node/png-ingest.mjs` & `verify.mjs` |

## Install

This skill does not install itself. When the operator asks, symlink `skills/gemini-image` from the maintained primary clone into the agent app's skills folder (for Claude Code, `~/.claude/skills/gemini-image`), keep any existing different entry as is, and read `SKILL.md` back through the link. Never link to a temporary task clone.

## Done means

Every delivered image came from a planned, capped run through `nano-banana.mjs`; every transparent output passed both `decodeRgba8`/`alphaBBox` and `inspect-alpha.mjs` (`real_alpha: true`) plus dark/light visual halo inspection; committed assets have redacted provenance entries with no API keys or raw receipts in the repo; and the operator has exact settled USD spend against the cap.
