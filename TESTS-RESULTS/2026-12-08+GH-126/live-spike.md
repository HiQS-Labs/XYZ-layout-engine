# GH-126 — Gemini Nano Banana 3 (`gemini-nano-banana-3`) Live Pixel Spike Receipt

Date: 2026-12-08
Model: `gemini-nano-banana-3` (`Api-Revision: 2026-05-20`, endpoint `https://generativelanguage.googleapis.com/v1beta/interactions`)
Runner: `node tools/asset-gen-spike/node/nano-banana.mjs run --live --cap-usd 0.50`
Alpha verifier: `node examples/2026-10-09-cell-division/inspect-alpha.mjs` (Playwright Chromium canvas decode)
Raw outputs & ledger location: kept outside the repository in `$TMPDIR` per `SOP.md` (no keys, raw downloads, or PII committed).

## 1. Spend Summary (Operator Cap: `$0.500000`)

| Shot | Job ID | Mode | Aspect / Size | Thinking | Input tok | Thought tok | Image out tok | Settled µUSD | Settled USD | Usage Source |
|---|---|---|---|---|---:|---:|---:|---:|---:|---|
| 1 | `spike-transparent-1k-a` | `generate` (`transparent`) | `1:1` / `1K` | `minimal` | 35 | 239 | 1,120 | 35,446 | `$0.035446` | `usage_tokens` |
| 2 | `spike-opaque-1k-control` | `generate` (`opaque`) | `1:1` / `1K` | `minimal` | 30 | 227 | 1,120 | 35,348 | `$0.035348` | `usage_tokens` |
| 3 | `spike-transparent-panoramic-4x1` | `generate` (`transparent`) | `4:1` / `1K` | `minimal` | 34 | 248 | 1,120 | 35,511 | `$0.035511` | `usage_tokens` |
| 4 | `spike-layers-1k` | `layers` (`max_layers: 4`) | `1:1` / `1K` | `high` | 59 | 3,287 | 3,360 | 125,542 | `$0.125542` | `usage_tokens` |
| **Total** | **4 live calls (6 PNGs)** | | | | **158** | **4,001** | **6,720** | **231,847** | **`$0.231847`** | **Exact (0 estimated)** |

### Live Wire & Billing Observations
- All 4 live responses reported image tokens inside `usage.output_tokens_by_modality: [{ modality: "image", tokens }]` and reported `usage.total_thought_tokens` **additively** to `usage.total_output_tokens` (`total_tokens === total_input_tokens + total_output_tokens + total_thought_tokens`).
- An initial probe against a depleted prepaid key returned HTTP `402` (`code: "payment_required"`); added `402` to `CLEAN_PREBILLING_HTTP` in `tools/asset-gen-spike/node/nano-banana.mjs` so depleted-credit accounts settle cleanly at `$0` without leaving an unresolved reserve.

## 2. Pixel, Chunk & Alpha Verification (6 of 6 Normalized Outputs)

| Output | Interaction ID | Dims | Bytes | Stripped Chunks | `rendererCompatible` | `inspect-alpha.mjs` `real_alpha` | `minAlpha` / Corners | `alphaBBox` `traceCount` (`1..15`) | Normalized SHA-256 |
|---|---|---|---:|---|---|---|---|---:|---|
| `spike-transparent-1k-a.png` | `v1_ChZCTXdZYTRXMEU3dXZqZG9QNF9xcVNBEhZCTXdZYTRXMEU3dXZqZG9QNF9xcVNB` | `1024x1024` | 1,975,460 | `["caBX"]` | `true` | **`true`** (`0.740097`) | `0` / `[0,0,0,0]` | 1,260 | `f52567bf5a7749754246e83943c0428359c65374c36e42d3825762907d352588` |
| `spike-opaque-1k-control.png` | `v1_ChdJOHdZYV92Z085M3kwUEVQMHJLcW1BNBIXSTh3WWFfdmdPOTN5MFBFUDByS3FtQTQ` | `1024x1024` | 1,561,583 | `["caBX"]` | `true` | **`false`** (`0`, expected control) | `255` / `[255,255,255,255]` | 0 | `c279d20c9ff206bf8082952d413377b3fcf1da5712ee3c99af849542cf8fcb22` |
| `spike-transparent-panoramic-4x1.png` | `v1_ChdLOHdZYThmeUpiSzNtOWNQOU9LbGdBWRIXSzh3WWE4ZnlKYkszbTljUDlPS2xnQVk` | `2048x512` | 1,202,453 | `["caBX"]` | `true` | **`true`** (`0.949358`) | `0` / `[0,0,0,0]` | 2,015 | `1a99c43ac290a1b2de1f1f937e17f0ae499f9925208542fcae08f4ed1f54fc4f` |
| `spike-layers-1k-layer-0.png` | `v1_ChdQOHdZYS1pS0FmaXVtOWNQakxHWnFRTRIXUDh3WWEtaUtBZml1bTljUGpMR1pxUU0` | `1024x1024` | 1,019,345 | `["caBX"]` | `true` | `false` (opaque backdrop layer) | `255` / `[255,255,255,255]` | 0 | `42ff2572907df5abaf20d467a6c83ada5ffabd0d4c1ae73f4b270d65a432cbb0` |
| `spike-layers-1k-layer-1.png` | `v1_ChdQOHdZYS1pS0FmaXVtOWNQakxHWnFRTRIXUDh3WWEtaUtBZml1bTljUGpMR1pxUU0` | `1024x1024` | 1,441,504 | `["caBX"]` | `true` | **`true`** (`0.832915`) | `0` / `[0,0,0,0]` | 4,761 | `c8a83c0fa77942d844d7014d501dfe8759654f1ebe7322dad509ef1c71e76210` |
| `spike-layers-1k-layer-2.png` | `v1_ChdQOHdZYS1pS0FmaXVtOWNQakxHWnFRTRIXUDh3WWEtaUtBZml1bTljUGpMR1pxUU0` | `1024x1024` | 1,723,700 | `["caBX"]` | `true` | **`true`** (`0.969331`) | `0` / `[0,0,0,0]` | 10,934 | `62b191ca839863e2641e31931b332aaaefefb90b38c79f81ed263c4a72029163` |

## 3. Visual Halo & Registration Inspection (`SOP.md` Step 7)

All 6 normalized PNGs were rendered on both dark (`#141820`) and light (`#f7f4ee`) backgrounds in Playwright Chromium, and Layers 0 + 1 + 2 were stacked as a composite:
- `spike-transparent-1k-a.png`: clean red apple & leaf silhouette with zero halo on dark or light backgrounds and zero checkerboard artifacts.
- `spike-opaque-1k-control.png`: full opaque studio backdrop as requested.
- `spike-transparent-panoramic-4x1.png`: three eucalyptus sprigs spaced cleanly across `2048x512` with zero halo on dark or light backgrounds.
- `spike-layers-1k-layer-{0,1,2}.png`: clean pale sand backdrop (layer 0), centered monstera leaf on pure alpha (layer 1), upper-right coral circle badge on pure alpha (layer 2, `bbox: 758,102 164x164`), registering cleanly when composited.

## 4. Decision

Graduate Gemini Nano Banana 3 (`gemini-nano-banana-3`) in `SOP.md` from `UNVERIFIED` to **`GO`** for native transparent PNG generation and registered layer decomposition, and ship `skills/gemini-image/SKILL.md`. Note `2K`/`4K`/`8K`, `mask_edit`, and `upscale` as live-unmeasured in `SOP.md` Known Limits until their first live runs.
