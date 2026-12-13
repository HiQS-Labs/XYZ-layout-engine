# XYZ Layout Engine

XYZ Layout Engine turns a JSON fixture into a pixel-exact infographic or diagram. It renders the same
input to the same PNG, SVG and HTML bytes every time, offline, with no AI model or network call at
render time.

AI tools are good at taste and bad at exact typography, data binding and repeatable edits. This repo
splits the two jobs:

- **AI does the authoring.** An agent turns a reference image or a `DESIGN.md` brief into a versioned
  recipe (`tools/recipes/*.mjs`), a `fixture.json` that owns the copy, palette and coordinates, and
  optional transparent PNG cutouts. The anti-slop rules in
  [`SYSTEM-INSTRUCTIONS.md`](SYSTEM-INSTRUCTIONS.md) govern the result.
- **The engine does the rendering.** [`tools/render.mjs`](tools/render.mjs) validates the fixture,
  fits text, embeds bundled fonts and pinned assets, and exports through Satori + resvg or headless
  Chromium. Every export comes with a receipt of digests and versions.

Once a recipe and its assets exist, anyone (a developer, a CI job, a local LLM) can change copy,
colours or positions with one command and re-render in seconds.

| Nutrition infographic (`nutrition` recipe) | Feedback-loop diagram (`recursive-process` recipe) |
|---|---|
| ![Nutrition infographic](examples/2026-10-13-nutrition-infographic/renders-v4.1/satori/thumbnail.png) | ![Belief updating diagram](examples/2026-10-12-belief-reference/renders-v6/playwright/thumbnail.png) |

> **Status:** local MVP, written in ESM JavaScript (TypeScript is a product target). It is a private
> package (`0.0.0`): there is no npm release, HTTP server, MCP server or `bin` entry yet. You use it
> through the CLIs below from a checkout of this repository, or link the checkout from another
> repository and import its small public API (see
> [Using the engine from another repository](#using-the-engine-from-another-repository)).

## Contents

- [Requirements](#requirements)
- [Quick start](#quick-start)
- [How it works](#how-it-works)
- [Command-line tools](#command-line-tools)
- [Recipes](#recipes)
- [Examples](#examples)
- [Authoring with an AI agent](#authoring-with-an-ai-agent)
- [Craft linting, Impeccable and editorial assets](#craft-linting-impeccable-and-editorial-assets)
- [Reviewing finished output](#reviewing-finished-output)
- [Using the engine from another repository](#using-the-engine-from-another-repository)
- [Accessible PDF export](#accessible-pdf-export)
- [Recipe and design catalog](#recipe-and-design-catalog)
- [Capabilities and limits](#capabilities-and-limits)
- [Repository layout](#repository-layout)
- [Contributing](#contributing)
- [Dependency and font notices](#dependency-and-font-notices)

## Requirements

- **Node 22.13 or newer.** The catalog uses unflagged `node:sqlite` and PNG loading uses
  `node:zlib` `crc32`. Verified on 22.22.3, 24.21.0 and 26.13.0. On Node 18, install succeeds but
  the first render fails with `The requested module 'node:zlib' does not provide an export named
  'crc32'`: upgrade Node.
- **pnpm** (verified with 12.21.0). Without pnpm on your PATH, prefix the `pnpm` commands below with
  `npx --yes`, for example `npx --yes pnpm install --frozen-lockfile`.
- **Chromium for Playwright**, a one-time download from `cdn.playwright.dev`:
  `pnpm exec playwright install chromium`. `pnpm test` needs it, as do `--backend playwright`, PDF
  export and the example scripts that also make a Chromium render. Satori renders (quick-start steps
  1 and 2) do not.
- **macOS on Apple silicon (`darwin-arm64`)** is the sole currently supported host — both locally and in post-merge CI ([`.github/workflows/post-merge-canaries.yml`](.github/workflows/post-merge-canaries.yml) on `macos-15`). Linux and Windows are not supported right now (Linux container canary compatibility is tracked as a future goal in [#119](https://github.com/HiQS-Labs/XYZ-layout-engine/issues/119)).

## Quick start

Run everything from the repository root. Installing dependencies and Chromium uses the network;
rendering does not. (Two optional tools can: the Impeccable audit falls back to `npx`, and paid
cutout generation calls an image API.) `temp/` is gitignored, so it is a safe place for scratch output.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium   # one-time; needed by step 3

# 1. Render a committed example to PNG, SVG and HTML
node tools/render.mjs examples/2026-10-13-nutrition-infographic/fixture.json \
  --format png,svg,html,html-inline --out temp/nutrition

# 2. Edit a copy of a fixture, save the edit, and re-render
cp examples/2026-10-08-solar-system/fixture.json temp/solar.json
node tools/render.mjs temp/solar.json --recipe solar-system \
  --set 'planets.0.labelX=830' --save temp/solar.json --format svg --out temp/solar

# 3. Run the test suite (4 canaries, about 30 seconds)
pnpm test
```

Open the result: `temp/nutrition/manifest.json` has a `current` field such as `runs/<uuid>`. That
folder holds `render.png`, `render.svg`, `render.html` (with its `assets/` folder),
`render-inline.html` (self-contained) and `result.json`, the render receipt.

`--set` alone gives a one-off preview and leaves the fixture unchanged. Add `--save` to write the
edit back to the JSON.

## How it works

```text
fixture.json ──► recipe (tools/recipes/*.mjs) ──► scene ──► Satori + resvg ──► PNG / SVG / HTML
  copy, palette,    trusted layout code,          fitted     or Chromium        + result.json receipt
  coordinates       canvas size, font             text                          + manifest.json
```

- **Fixture**: a JSON file holding the content (text, colours, coordinates, asset paths). Fixtures
  are capped at 256 KiB and validated before rendering.
- **Recipe**: trusted, versioned JavaScript that turns a fixture into a scene. A recipe owns its
  canvas size and font. Recipes are identified as `slug@semver` and hashed in the catalog.
- **Backends**: `satori` (default, makes PNG, SVG and HTML) or `playwright` (headless Chromium, makes
  PNG and HTML). The engine never switches backend for you.
- **Exports are atomic**: each render goes to a new `runs/<uuid>/` folder, and the top-level
  `manifest.json` points to the latest one. A failed render never leaves a half-written export.
- **Receipts**: `result.json` records versions, SHA-256 digests, asset provenance, text-fitting steps
  and catalog verification (`verified: true/false`, with a reason when false).

## Command-line tools

| Command | What it does |
|---|---|
| `node tools/render.mjs` (`pnpm render`) | Render a fixture. The main tool. |
| `node tools/intake.mjs` | Preflight a `design-intake` fixture without rendering (add `--craft` for the craft linter). |
| `node tools/craft-lint.mjs` | Check a fixture for some of the `AS-14` craft rules; exit 1 on errors, warnings still pass. |
| `node tools/export-editorial-asset.mjs` | Export a whole fixture or one element as a high-DPI transparent PNG or SVG for a web app. |
| `node tools/impeccable/audit.mjs` | Audit a rendered `render.html` with the Impeccable detector. |
| `node tools/hallmark.mjs` | List and read Hallmark layouts and themes from a local Hallmark clone. |
| `node tools/review.mjs` | Copy finished files into `REVIEW/<project>/` and rebuild `REVIEW/index.html`. |
| `node tools/pdf.mjs` | Export a tagged, accessible PDF and check an existing one. |
| `node tools/catalog.mjs` | List, show, verify and publish recipes; record designs. |
| `node tools/deck-viewer.mjs` (`pnpm deck:viewer`) | Build a static HTML viewer for a folder of slides. |
| `node tools/profile.mjs` (`pnpm profile`) | Time cold and warm renders and print JSON statistics. |
| `pnpm test` | Run the test suite within the limits in `test-budget.json`. |
| `pnpm spike:render`, `pnpm spike:verify` | Historical GH-1 backend comparison and its acceptance check. |

### `tools/render.mjs`

```text
node tools/render.mjs <fixture.json> [--out DIR] [--format F] [--backend B] [--recipe R]
                      [--set field=value]... [--save PATH.json]
```

| Flag | Default | Notes |
|---|---|---|
| `--out` | `tools/output/local` | Export folder. Cannot be the repo root or `.git`. |
| `--format` | `png` | Comma-separated: `png`, `svg`, `html`, `html-inline`. |
| `--backend` | `satori` | `satori` or `playwright`. Playwright cannot make SVG. |
| `--recipe` | detected from the fixture's top-level `id` | Pass it when the fixture has no recognised `id` (Solar System needs `--recipe solar-system`). |
| `--set` | none | Repeatable, up to 64. The value is parsed as JSON, otherwise kept as a string. The field must already exist. |
| `--save` | none | Write the edited fixture to a `.json` file outside the export folder. It only overwrites a fixture with the same `id`. |

The receipt is printed to stdout. Exit code 0 means success; 1 means a validation or render error,
with the message on stderr. In Playwright mode JavaScript is disabled and all network requests are
blocked.

### `tools/intake.mjs`

```sh
node tools/intake.mjs capabilities          # what the design-intake recipe supports (JSON)
node tools/intake.mjs check <fixture.json> [--backend satori|playwright] [--format ...] [--craft]
```

`check` reports unsupported requirements and pending artwork before you render or pay for image
generation. It exits 1 when the fixture is not ready. It is a structural check only: render to
confirm glyph coverage and text fit.

### `tools/deck-viewer.mjs` and `tools/profile.mjs`

- `node tools/deck-viewer.mjs <deck-dir> [--out FILE]` reads `deck.json` and `renders/<slug>.png`
  (plus optional `-chromium.png` frames) and writes `<deck-dir>/index.html`.
- `node tools/profile.mjs fresh|warm <nutrition|solar-system> <format> <absolute-scratch-dir>` runs 5
  cold renders in separate processes (`fresh`) or 10 warm renders after one priming run (`warm`). It
  prints mean, variance, min and max per stage plus memory use, then deletes its scratch folders.

### XYZ Studio (`tools/studio.mjs`): local browser front end

```sh
pnpm studio                  # then open http://127.0.0.1:4173
docker compose up --build    # or, with only Docker installed: http://localhost:4173
```

A Bootstrap page served on loopback only. Pick a fixture, edit its text, colours and numbers, and the engine
re-renders it with the same validation, fitting and publishing as `tools/render.mjs`; the receipt shows errors,
final type sizes and the PNG digest. Renders go to `.relay-scratch/studio/out/`; Save writes only under
`.relay-scratch/` or `temp/`, never over committed examples. The Gallery lists every recognised fixture, and
Checks runs catalog verify and craft lint.

The multi-stage [`Dockerfile`](Dockerfile) (`base` → `renderer` → `studio`, default) builds on the Playwright
base image, so Satori and Chromium renders both work. `docker compose up --build` targets the default `studio`
stage unchanged: [`compose.yaml`](compose.yaml) publishes the port on `127.0.0.1` only and mounts
`.relay-scratch/` and `temp/`, so output appears in your checkout. Examples are baked into the `studio` stage:
rebuild after changing them, and keep the base image tag in step with the `playwright` version in
`pnpm-lock.yaml`.

### Headless renderer container (`Dockerfile --target renderer`)

Headless consumers that only need `tools/render.mjs` (pre-baked `node_modules`, Playwright Chromium, and
`tools/` without `examples/` or `tools/spike/output/`) can build the lean `renderer` stage directly:

```sh
docker build --target renderer -t xyz-renderer .
docker run --rm --memory=2g --cpus=1.5 \
  --user "$(id -u):$(id -g)" -e HOME=/tmp \
  -v "$PWD/job:/work" -w /work \
  xyz-renderer \
  node /app/tools/render.mjs fixture.json --recipe design-intake --backend playwright --format png,html --out out
```

`/app/tools` and `/app/node_modules` are world-readable (`a+rX`) so arbitrary non-root `--user` IDs can write
outputs to a mounted `/work` directory without root-owned files. Because `design-intake` pins only files under
`tools/` (including `tools/recipes/design-intake.contract.md`), `catalog.verified` stays `true` inside the
`renderer` stage. Example-backed recipes (`nutrition`, `solar-system`, `recursive-process`) read committed
assets from `examples/` and require the default `studio` stage (`docker compose up --build`).

## Recipes

All four are active in the catalog.

| Recipe | Version | Canvas | Font | Used by |
|---|---|---|---|---|
| `nutrition` | 4.1.0 | 1000×1000 | Barlow Condensed | Nutrition infographic |
| `solar-system` | 1.0.1 | 2400×1700 | Inter | Solar System overview |
| `recursive-process` | 6.0.1 | 1600×1340 | Barlow Condensed | Belief-updating diagrams |
| `design-intake` | 1.0.6 | Declared by the fixture (up to 8192 px a side) | Barlow Condensed | Any `DESIGN.md` translated by an agent, including the Hallmark examples |

`nutrition`, `solar-system` and `recursive-process` are purpose-built layouts. `design-intake` is a
general, data-only recipe: absolute-positioned text, PNG images and rectangles in one font family. See
[its contract](tools/recipes/design-intake.contract.md).

## Examples

Each folder in [`examples/`](examples/) has a README with its own render command, committed outputs
and asset provenance.

**Rendered by a recipe**

| Example | Recipe | Render command |
|---|---|---|
| [Nutrition infographic](examples/2026-10-13-nutrition-infographic/README.md) "Fuel Well. Live Well." with a [preview gallery](examples/2026-10-13-nutrition-infographic/index.html) | `nutrition` | `node tools/render.mjs examples/2026-10-13-nutrition-infographic/fixture.json --format png,svg,html,html-inline --out temp/nutrition` |
| [Solar System overview](examples/2026-10-08-solar-system/README.md), 11 generated cutouts | `solar-system` | `node examples/2026-10-08-solar-system/render-diagram.mjs` |
| [Belief updating](examples/2026-10-11-belief-updating/README.md), the original feedback-loop study | `recursive-process` | `node examples/2026-10-11-belief-updating/render-diagram.mjs` |
| [Belief reference](examples/2026-10-12-belief-reference/README.md), the same loop directed by a reference image, with WebP artwork | `recursive-process` | `node tools/render.mjs examples/2026-10-12-belief-reference/fixture.json --backend playwright --format png,html --out temp/belief` |
| [Design intake](examples/2026-10-12-design-intake/README.md), a neutral `DESIGN.md` translated into a fixture | `design-intake` | `node tools/render.mjs examples/2026-10-12-design-intake/fixture.json --format png,svg,html,html-inline --out temp/intake` |
| [Hallmark Bento Grid](examples/2026-11-09-hallmark-bento/README.md), Riso theme, 1200×1200 | `design-intake` | `node tools/render.mjs examples/2026-11-09-hallmark-bento/fixture.json --format png,svg,html,html-inline --out temp/hallmark-bento` |
| [Hallmark Stat-Led](examples/2026-11-09-hallmark-stat-led/README.md), Distil theme, 1200×1200 | `design-intake` | `node tools/render.mjs examples/2026-11-09-hallmark-stat-led/fixture.json --format png,svg,html,html-inline --out temp/hallmark-stat-led` |
| [Hallmark skate guide](examples/2026-11-09-hallmark-skate-guide/README.md), Broadside theme, 1200×1600 | `design-intake` | `node tools/render.mjs examples/2026-11-09-hallmark-skate-guide/fixture.json --format png,svg,html,html-inline --out temp/hallmark-skate-guide` |

The Hallmark examples adapt layouts and themes from [Hallmark](https://github.com/nutlope/hallmark).
Their fixtures are ordinary `design-intake` data, so rendering them needs no Hallmark checkout, and
no Hallmark files are copied into this repository. To read Hallmark's layouts (21 macrostructures) and
themes (50 print and editorial themes) from your own clone:

```sh
node tools/hallmark.mjs [--from <path>] [list | macro <slug> | theme <slug>]   # or set HALLMARK_PATH; default ../hallmark
```

The belief-reference artwork is WebP, which Satori cannot rasterise to PNG: use
`--backend playwright` for its PNG and `--backend satori --format svg` for its SVG.

**Example scripts using the shared renderer** (example-local layouts with Satori and Chromium
renders plus a `verification.json`)

| Example | Render command |
|---|---|
| [RAG system architecture](examples/2026-10-09-rag-system/README.md) | `node examples/2026-10-09-rag-system/render-diagram.mjs` |
| [Mitosis cell division](examples/2026-10-09-cell-division/README.md), plus the Higgsfield transparency tests | `node examples/2026-10-09-cell-division/render-diagram.mjs` |
| ["Why your skill never runs"](examples/2026-10-16-skill-trigger/README.md), a parchment plate with procedural SVG texture and the Alegreya font | `node examples/2026-10-16-skill-trigger/render-diagram.mjs` |
| [The vibe-coding loop](examples/2026-10-17-vibe-coding-loop/README.md), a slide with pinned PNG cutouts | `node examples/2026-10-17-vibe-coding-loop/render-diagram.mjs` |
| [XYZ Forge diagrams](examples/xyz-forge/README.md), three diagrams under `today/` and `future/` | `node examples/xyz-forge/today/system-v1/render-diagram.mjs` (see its README for all three) |
| [Talk deck "Stop Re-Rolling the Whole Image"](examples/2026-10-29-talk-deck/README.md), ten 1920×1080 slides with a [browsable viewer](examples/2026-10-29-talk-deck/index.html) | `node examples/2026-10-29-talk-deck/render-deck.mjs`, then `deck-pdf.mjs` and `node tools/deck-viewer.mjs examples/2026-10-29-talk-deck` |
| [XYZ Layout Engine overview deck](examples/2026-11-20-layout-engine-deck/README.md), fifteen slides with editable copy and theme, PDF and offline HTML | `node examples/2026-11-20-layout-engine-deck/render-deck.mjs` |
| [XYZ Forge Software Factory](examples/2026-12-04-software-factory/README.md), an illustrated shift with a tagged PDF | `node examples/2026-12-04-software-factory/render-diagram.mjs` |
| [Starfreight](examples/2026-12-12-starfreight/README.md), an interactive pixel-art cockpit with two combat scenes and a trading exchange | `node examples/2026-12-12-starfreight/render.mjs` |

Scripts that make a Chromium render need Playwright's Chromium installed. The XYZ Forge README notes
those scripts must run outside the Claude Code macOS sandbox.

Additional worked examples include the [Tunnel Run art study](examples/2026-10-27-tunnel-run/README.md), the [alternate ten-slide talk](examples/2026-10-29-talk-deck-astra/README.md), and the [animated imaging pipeline and benchmark](examples/2026-11-21-imaging-layer-pipeline/README.md). The [Forge scroll benchmark](examples/2026-11-23-forge-scroll-v3/README.md) compares three responsive landing pages. [Beyond the Prompt](examples/2026-11-23-beyond-the-prompt/README.md) is a presentation for UX designers.

## Authoring with an AI agent

Every interface is a plain local file, so you can drive the engine three ways:

1. **Cloud agent with generated cutouts.** An agent writes the recipe or fixture and generates
   transparent PNG cutouts or registered layer stacks (Gemini Nano Banana 3 via
   `tools/asset-gen-spike/node/nano-banana.mjs`, `gpt-image-2.5-flare` through the HiQS caller, or
   the Higgsfield CLI), checks their alpha, and pins them with `provenance.json`.
2. **Local LLM, fully offline.** A local coding model reads `SYSTEM-INSTRUCTIONS.md` and the
   `DESIGN.md` brief, edits the fixture, and corrects its layout from the renderer's errors: text that still
   overflows after fitting, or uses a glyph the font lacks, fails in `tools/render.mjs`; overlapping text
   regions fail `tools/intake.mjs check`. Artwork can be inline SVG or a local diffusion pipeline
   checked with [`inspect-alpha.mjs`](examples/2026-10-09-cell-division/inspect-alpha.mjs).
3. **No AI at runtime.** A developer or backend job edits copy, themes and coordinates with
   `--set`/`--save` and re-renders.

What to read first:

| File | Purpose |
|---|---|
| [`SYSTEM-INSTRUCTIONS.md`](SYSTEM-INSTRUCTIONS.md) | Anti-slop design rules (the `AS-n` series: typography, the proportional type scale, shadows, cutouts, steering verbs, craft invariants). They override recipe, skill and prompt defaults. |
| [`DESIGN.md`](DESIGN.md) | How to write a design brief, a profile of [Google Labs' alpha DESIGN.md format](https://github.com/google-labs-code/design.md). See also the [token-bearing sample](docs/design-md/DESIGN.md) and the [adoption review](docs/design-md/REVIEW.md). |
| [`SOP.md`](SOP.md) | How to generate transparent PNG cutouts, verify their alpha, and record provenance. |

The engine does not parse `DESIGN.md` itself. An agent translates the supported choices into a
fixture and a trusted recipe. You can lint a brief (the first run downloads the CLI from npm):

```sh
npx --yes --package=@google/design.md@0.4.0 designmd lint docs/design-md/DESIGN.md
```

CLI 0.4.0 does not reject duplicate H2 headings, so also check section order and uniqueness yourself
and inspect the actual renders. Passing lint is not an accessibility check or Google certification.

### Reviewing a design and calibrating a recipe

Use [`/design-judge`](skills/design-judge/SKILL.md) to improve **the design in front of you**.
Use [`/style-calibration`](skills/style-calibration/SKILL.md) when the same improvement
should carry over to **future designs in the family**.

| | `/design-judge` | `/style-calibration` |
|---|---|---|
| Start with | A reference and the current output | An approved family guide, reference artwork, a versioned recipe and fresh content |
| Review | Two independent judges from different labs. Choose desktop, mobile or both. | Measure one mismatch against a fixed target. Use the judges for blinded comparisons and check both rendering backends. |
| Budget | Two iterations by default. Critique the current design, then verify an actual revision against the same reference. | Agree on a budget before changing the guide or recipe. |
| Result | Prioritized fixes, remaining differences and regressions by view | An approved guide rule and a new recipe version, verified on a second fixture |

For example, if the illustration overwhelms the headline, ask `/design-judge` to
identify where the balance differs and check the revised proportions. If the
problem recurs with different copy, use `/style-calibration` to define a sizing
rule and test it on fresh content before publishing.

Starting from reference artwork? Use [`/reference-intake`](skills/reference-intake/SKILL.md)
to derive a family guide, then [`/design-intake`](skills/design-intake/SKILL.md)
to turn the brief into a fixture and render it. Review the result with
`/design-judge`. Move on to `/style-calibration` only for a reusable change.

### Three.js camera sketches (alpha testing)

The [offline Three.js sketch tool](tools/three-sketch/) helps you plan a 3D
reference image. Compare a 24 mm and an 85 mm lens while keeping the subject
the same size in frame to see how perspective changes. The tool produces a
clay render and object masks locally. Run `node tools/three-sketch/verify.mjs`
to check the prototype. [Live image-generation trials and recipe integration](PROJECT/2-WORKING/GH-132-THREE-SKETCH.md)
remain future work. The standard renderer still uses Satori and Chromium.

### Agent skills in this repo

| Skill | What it does |
|---|---|
| [`/reference-intake`](skills/reference-intake/SKILL.md) | Derives a family guide from reference artwork and reserves unseen examples for validation. |
| [`/design-judge`](skills/design-judge/SKILL.md) | Compares reference and current output on desktop, mobile or both with two independent judges. Defaults to an initial critique and a revision check. |
| [`skills/style-calibration`](skills/style-calibration/SKILL.md) | Calibrates a family guide and versioned recipe against authorized reference evidence. |
| [`skills/design-intake`](skills/design-intake/SKILL.md) | Turns a `DESIGN.md` into a `design-intake` fixture, separate artwork prompts and a data-only recipe. Starts with `node tools/intake.mjs capabilities`. |
| [`skills/design-diagram`](skills/design-diagram/SKILL.md) | Takes a topic to a reviewed example folder and a ready pull request, using the RAG example as the pattern. |
| [`skills/hallmark`](skills/hallmark/SKILL.md) | Reads Hallmark layouts and themes from an external clone, adapts them into a `design-intake` fixture, runs the craft linter and renders both backends. |
| [`skills/impeccable`](skills/impeccable/SKILL.md) | Chains craft linting, the headless HTML audit, steering verbs and editorial asset export. |
| [`skills/higgsfield-cli`](skills/higgsfield-cli/SKILL.md) | Generates a transparent PNG with the Higgsfield CLI under a credit cap and checks its alpha. `SOP.md` wins if they disagree. |
| [`skills/gemini-image`](skills/gemini-image/SKILL.md) | Generates transparent PNGs, registered layer stacks, hard-mask edits, or upscales with Gemini Nano Banana 3 under a USD cap, strips `caBX` chunks, and verifies alpha. `SOP.md` wins if they disagree. |

The skills live in `skills/` and are not installed automatically. Point your agent at the `SKILL.md`,
or copy the folder into your agent's skills directory.

Typical design-intake flow:

```sh
node tools/intake.mjs capabilities
node tools/intake.mjs check examples/2026-10-12-design-intake/fixture.json
node tools/render.mjs examples/2026-10-12-design-intake/fixture.json --format png,svg,html,html-inline --out temp/intake
```

Keep private inputs in the gitignored `temp/` folder. Passing the checks does not prove the agent
captured the art direction: compare the render with the source.

### Optional: paid image generation

Cutout generation calls a paid image API and is never part of rendering.

#### Gemini Nano Banana 3 (`gemini-nano-banana-3`)

`tools/asset-gen-spike/node/nano-banana.mjs` integrates Google's Gemini Nano Banana 3
(`gemini-nano-banana-3`) via the Interactions API (`v1beta/interactions`, `Api-Revision: 2026-05-20`)
with pure Web-Standard ESM core modules under `tools/asset-gen-spike/core/`. Set `GEMINI_API_KEY`
in the environment (or load it from a mode-600 key file outside the repo); no browser sign-in is
required.

- **Modes & options:** `generate` (transparent or opaque PNG, or opaque JPEG across 14 aspect ratios
  including `1:1`, `4:1`, `8:1`, `16:9` and `21:9` at `1K`–`8K`, with `minimal`/`medium`/`high`
  thinking), `layers` (full-canvas registered 2–8 layer PNG stack), `mask_edit` (opaque-grayscale
  hard-mask edits), and `upscale` (`2K`/`4K`/`8K`).
- **Live vs. offline status:** Graduated to **GO** in [`SOP.md`](SOP.md) for `generate` (`1:1` and
  `4:1` transparent plus `1:1` opaque control) and `layers` (`1K` 3-layer stack) from the
  2026-12-08 live pixel spike ([`TESTS-RESULTS/2026-12-08+GH-126/live-spike.md`](TESTS-RESULTS/2026-12-08+GH-126/live-spike.md)).
  `2K`/`4K`/`8K`, `mask_edit` and `upscale` have offline contract proof only; run alpha and visual
  checks on first live use.
- **Strict PNG pre-ingest & alpha verification:** `tools/asset-gen-spike/node/png-ingest.mjs`
  strips safe ancillary chunks (including C2PA `caBX` chunks returned by live Nano Banana 3 PNGs,
  which unchanged `tools/spike/assets.mjs` `inspectPng` rejects), losslessly promotes opaque 8-bit
  RGB layers (such as `layers` Layer 0) to 8-bit RGBA when within limits, measures tight bounding
  boxes with `alphaBBox` (`emptyBelow: 16` to handle trace alpha), and verifies strict renderer
  bounds (`<= 8192` px per side, `<= 16,777,216` total pixels, `<= 5 MiB`) when
  `require_renderer_compatible: true` is set. Larger `8K`/panoramic outputs are preserved without
  silent downsampling and marked `rendererCompatible: false`. Always confirm transparent assets
  independently with `node examples/2026-10-09-cell-division/inspect-alpha.mjs <file>`
  (`real_alpha: true`).
- **USD cap & recovery:** `--cap-usd` gates each run against an `O_EXCL`-locked micro-USD JSONL
  ledger (`plan` → `run` → `reconcile`) with zero auto-retry; ambiguous timeouts, `5xx` or `429`
  responses block subsequent runs until reconciled. Because the Interactions API rejects
  `max_output_tokens`, `--cap-usd` is a local planning and post-call reconciliation budget, not a
  provider-enforced billing ceiling. Keep raw outputs and ledgers outside the repo (for example
  under `$TMPDIR/gemini-out/`).

Offline self-test and dry-run planning make no paid calls:

```sh
node tools/asset-gen-spike/node/nano-banana.mjs selftest
node tools/asset-gen-spike/node/nano-banana.mjs plan --jobs "$TMPDIR/gemini-out/jobs.json"
```

**Paid live run.** Obtain the operator’s written approval for the inputs and
spending cap before running this example. The example uses a $0.50 cap.

```sh
node tools/asset-gen-spike/node/nano-banana.mjs run \
  --jobs "$TMPDIR/gemini-out/jobs.json" --out-dir "$TMPDIR/gemini-out/out" \
  --ledger "$TMPDIR/gemini-out/ledger.jsonl" --cap-usd 0.50 --live
```

See [`SOP.md`](SOP.md), [`skills/gemini-image/SKILL.md`](skills/gemini-image/SKILL.md) and
[`tools/asset-gen-spike/REPORT.md`](tools/asset-gen-spike/REPORT.md) for the full procedure,
redacted provenance fields and known traps.

#### Solar System HiQS generator (`generate-assets.py`)

The Solar System generator needs a POSIX environment with Python 3 and Node, a deployed
HiQS caller entry point with credentials, and a matching recipe manifest at
`caller.parent.parent/assets/image-manifest.json`.

- Calls: the default plan is 13 jobs (11 are display derivatives). An unchanged, complete resume makes
  zero calls; one changed admitted asset makes one.
- Limits: `--max-calls` 11, 220 seconds per call, 900 seconds per run, 3 workers. It refuses a batch
  larger than `--max-calls` before making any call. What happens remotely after a timeout is unknown.
- Unknown or corrupt states are refused rather than replayed; replacing them needs explicit
  authorization (`--force-retry`).

A dry run makes no paid calls:

```sh
mkdir -p temp/assets-test
python3 -B examples/2026-10-08-solar-system/generate-assets.py --caller <external-entrypoint> \
  --assets-dir temp/assets-test --dry-run --max-calls 13
```

The default plan is 13 jobs, so the default cap of 11 refuses it (exit 4, zero calls). The exact
deployed caller revision is unverified.

## Craft linting, Impeccable and editorial assets

These tools build on [Impeccable](https://github.com/pbakaus/impeccable), a design vocabulary and
anti-slop detector for coding agents.

**Craft linter.** `AS-14` in `SYSTEM-INSTRUCTIONS.md` lists layout invariants. `tools/craft-lint.mjs`
checks part of them without an LLM, and `intake.mjs check --craft` runs the same check during
preflight:

- Errors (exit 1): a card nested inside a card with the same border and fill, an element with both a
  border and a shadow, a coloured side stripe on a rounded card, and a `settings.type.*.size` that is
  not a whole number or is below 12 px.
- Warning only (exit 0): a rectangle with no text or image inside it.

It does not check the proportional `% of S` type scale or the four-size limit (`AS-12`): check those
by hand.

```sh
node tools/craft-lint.mjs examples/2026-11-09-hallmark-bento/fixture.json          # exit 1 on errors
node tools/intake.mjs check examples/2026-11-09-hallmark-bento/fixture.json --craft
```

**Headless HTML audit.** `tools/impeccable/audit.mjs` runs Impeccable's deterministic detector (62
rules, per Impeccable: WCAG AA contrast, cramped container padding, font-size floors, layout tension) on
a `render.html` or `render-inline.html`, or on the first one it finds under a directory. It uses an `impeccable` binary from `IMPECCABLE_BIN`, `~/.impeccable/bin/` or
your PATH; without one it runs `npx --yes impeccable detect`, which downloads the package from npm.

```sh
node tools/impeccable/audit.mjs examples/2026-11-09-hallmark-bento/renders [--json]
npx impeccable detect temp/nutrition/runs/<uuid>/render-inline.html   # or call Impeccable directly
```

**Steering verbs.** `AS-13` gives four words for asking an agent to revise a recipe: `distill` (remove
boxes, borders and filler; let white space and type scale carry the layout), `bolder` (more scale
contrast, headline toward the upper 10% limit of S, stronger darks, wider margins), `quieter` (softer
colour, hairline rules, taller line height, more air) and `typeset` (snap to the `% of S` scale, at most
four sizes, cap heights on baselines, 40–60 character measure).

**Editorial assets for web apps.** `tools/export-editorial-asset.mjs` renders a whole fixture, or one
element by ID, as a transparent PNG or SVG at 1×, 2× or 3×, and prints a ready-to-use responsive
`<img>` tag. Use it for infographics, multi-panel cards and diagrams that are hard to build in CSS, then
embed them in a React, Next.js, Vite or SvelteKit app.

```sh
node tools/export-editorial-asset.mjs <fixture.json> [--element <id>] [--format png|svg] [--scale 1|2|3] [--out <path>] [--opaque]
node tools/export-editorial-asset.mjs examples/2026-11-09-hallmark-bento/fixture.json --element card_hero --scale 2 --out temp/hero-card.png
```

That example writes a 1248×1008 PNG and prints
`<img src="hero-card.png" width="624" height="504" alt="Editorial Asset" loading="lazy" decoding="async" />`.

## Reviewing finished output

`REVIEW/` is the one folder a person opens to judge finished work: `REVIEW/<project>/` holds a
project's final files and `REVIEW/index.html` lists every project, newest first. Its contents are
gitignored (except its README), because private work lands there and this repository is public;
public output still ships through `examples/`. See [`REVIEW/README.md`](REVIEW/README.md).

```sh
node tools/review.mjs <project-name> <file> [file ...]   # replace REVIEW/<project>/ with these files
node tools/review.mjs                                   # rebuild the index only
```

The diagram scripts that publish to review also write public PNG and HTML output under their example’s
`renders/` folder. See [the output conventions](SOP.md#publishing-example-renders).

## Using the engine from another repository

Modules that live in their own repository (private or third-party) use the engine through one declared
surface, `tools/plugin-api.mjs`, which `package.json` `exports` maps to the package root. Link a
checkout of this repository as a package and import by name:

```jsonc
// the other repository's package.json — then run `pnpm install` there (no network needed for a link)
{ "dependencies": { "xyz-layout-engine": "link:../XYZ-layout-engine" } }
```

```js
import { launchPlaywright, publishForReview } from 'xyz-layout-engine';

const browser = await launchPlaywright();          // the engine's own Chromium; close it when done
try { /* render pages */ } finally { await browser.close(); }
await publishForReview('my-project', ['out/page.png'], { note: 'Page 1' });
```

| Name | What it does |
|---|---|
| `launchPlaywright()` | Starts the engine's Playwright Chromium and returns the browser; the caller closes it. |
| `publishForReview(project, files, { note })` | **Replaces** `REVIEW/<project>/` in the engine checkout with copies of `files` and rebuilds `REVIEW/index.html`. That folder's contents are gitignored, so private output never enters this repository. |
| `compileHeroRecipe(fixture)` | Synchronously compiles a versioned hero recipe fixture (for example `portrait-diagonal@1.0.0`) into `{ family, recipe, version, splitAt, previewWidths, css }`, where `css` is one scoped rule of CSS custom properties. Artwork and design values must be bounded integers. A `HeroRecipeError` lists problems from the first failing stage (fixture identity and keys, field bounds, then cross-field rules). See [docs/hero-recipes.md](docs/hero-recipes.md). |

The package is ESM-only: use `import` (or `await import()` from CommonJS); synchronous
`require('xyz-layout-engine')` fails with `ERR_REQUIRE_ASYNC_MODULE`. Run `pnpm install` in the engine
checkout first; on a machine that has never run Playwright, also run
`pnpm exec playwright install chromium` there. Nothing else is public: any other engine path imported
by package name fails with `ERR_PACKAGE_PATH_NOT_EXPORTED` (only `xyz-layout-engine/package.json` is
also exported), and engine files may change without notice. A module that needs another engine
function asks for it to be added to `tools/plugin-api.mjs` (see that file's header). Loading outside
recipes into the engine's own request pipeline is not supported yet; see
`PROJECT/2-WORKING/SPECS-PRD.md` §6.5.

## Accessible PDF export

`tools/pdf.mjs` prints a recipe's scene as a tagged, single-page PDF for screen readers (WCAG 2.2 AA),
using the accessibility specs in `tools/a11y/`. The export fails unless the finished PDF passes every
check: structure tags, language and title, heading order, alt text, reading order, and text contrast.

```sh
node tools/pdf.mjs render examples/2026-10-13-nutrition-infographic/fixture.json --out temp/nutrition.pdf
node tools/pdf.mjs check temp/nutrition.pdf
```

Seven examples ship a PDF. The full check list, the committed PDFs and the known limits are in
[docs/pdf-export.md](docs/pdf-export.md).

## Recipe and design catalog

`tools/catalog.sql` is the ledger of recipe identities (`slug@semver`, bound to SHA-256 digests of
each recipe's declared files) and of recorded designs (`YYYY-MM-DD-slug`). Change it only through
`node tools/catalog.mjs`, never by hand.

```sh
node tools/catalog.mjs list              # recipes and their status
node tools/catalog.mjs show nutrition    # versions, files and outputs
node tools/catalog.mjs verify            # published versions match the files on disk
node tools/catalog.mjs design list       # recorded designs
```

Rendering does not depend on the catalog: a missing or drifted entry only marks the receipt
`verified: false`. Use `verify` when you need integrity enforced. Publishing, version-bump rules,
design records and crash recovery are in [docs/catalog.md](docs/catalog.md).

## Capabilities and limits

**Inputs**

- Fixture JSON: at most 256 KiB, and the path must be inside the working directory.
- Per image: at most 5 MiB and 16,777,216 pixels. Per scene: at most 35 MiB of encoded images,
  16,777,216 image pixels in total, and 16,777,216 pixels of render area. A whole export: at most
  64 MiB.
- Canvas: each recipe owns its size (see [Recipes](#recipes)); any other size, and any scale other
  than 1, is rejected.

**Exports**

- **PNG**: Satori + resvg by default, or Chromium with `--backend playwright`.
- **SVG**: Satori only. Embedded raster artwork stays as `image` nodes, and CSS `drop-shadow` filters
  become SVG `<feDropShadow>`.
- **HTML**: `render.html` with a local `assets/` folder keyed by SHA-256, or a self-contained
  `render-inline.html`.

**Text and fonts**

- Text that does not fit shrinks, down to 12 px, over at most 10 attempts; if it still does not fit,
  the render fails with an error.
- Bundled fonts: Inter (default), Barlow Condensed (declared by `nutrition`, `recursive-process` and
  `design-intake`) and Alegreya (used by the skill-trigger example). There is no system-font fallback.
- CJK and emoji are not covered by the bundled Latin fonts and are rejected during preflight unless a
  font covering them is pinned.

**Not supported yet**

- Hard per-stage timeouts. A JavaScript timer cannot interrupt synchronous rasterisation, so there
  is no time limit on a single render.
- Fetching remote assets, multi-tenant isolation, SSRF protection, private caches and service
  queues. These are planned for later and switched off rather than half-built.
- Recipe variants, slug renames and semver ranges in the catalog.
- Linux and Windows test/container canary compatibility. Only macOS on Apple silicon (`darwin-arm64`) is supported right now; Linux container canary compatibility is a future goal ([#119](https://github.com/HiQS-Labs/XYZ-layout-engine/issues/119)).

## Repository layout

```text
tools/
  render.mjs, request.mjs    renderer and shared input validation
  plugin-api.mjs             the public API for other repositories (package.json "exports")
  recipes/                   trusted recipes and their design contracts
  a11y/                      accessibility specs used by the PDF export
  catalog.mjs, catalog.sql   catalog CLI and its canonical dump
  intake.mjs, pdf.mjs, deck-viewer.mjs, profile.mjs, review.mjs
  craft-lint.mjs, export-editorial-asset.mjs, hallmark.mjs, impeccable/audit.mjs
  fonts/                     vendored fonts (Barlow Condensed, Alegreya)
  spike/                     GH-1 backend comparison, Inter font, and the test suite (spike/test/)
  asset-gen-spike/           optional paid asset-generation adapters (Gemini Nano Banana 3, Higgsfield, PNG pre-ingest)
examples/                    dated example bundles: fixtures, renders, provenance
skills/                      agent skills for reference intake, authoring, review and calibration
REVIEW/                      finished output for human review (contents gitignored)
docs/                        DESIGN.md sample and review, catalog and PDF references
PROJECT/                     planning documents (inbox, working, completed)
utils/pdda/                  document-governance checks
```

## Contributing

- AI agents follow the startup sequence in [`ROUTER.md`](ROUTER.md).
- Before reporting a change, run `pnpm test` and `utils/pdda/pdda.sh run`.
- [`FRONTDOOR.md`](FRONTDOOR.md) tracks onboarding health. After changing a setup-facing doc, re-run
  its check block; empty output means green.
- The test suite is capped by [`test-budget.json`](test-budget.json): one test file, four tests,
  120 seconds and one post-merge CI workflow
  ([`.github/workflows/post-merge-canaries.yml`](.github/workflows/post-merge-canaries.yml), running
  `pnpm test` on `macos-15` after pushes to `main`). Adding a test or workflow means naming a
  failure the current checks cannot catch and recording the budget raise.
- Planning lives in `PROJECT/` (`1-INBOX`, `2-WORKING`, `3-COMPLETED`), and the release ledger is
  `releases.db` (dumped to `releases.sql`). Record outcomes in
  [`CHANGELOG.md`](CHANGELOG.md) at the end of each iteration.
- Shared PDDA runtime changes belong upstream in
  [XYZ Forge](https://github.com/HiQS-Labs/XYZ-forge).

## Dependency and font notices

- **Renderer packages**: `satori` 0.36 and `@resvg/resvg-js` 2.6 (MPL-2.0); `playwright` 1.64
  (Apache-2.0).
- **Chromium**: downloaded by Playwright, not packaged or distributed by this repo. The third-party
  notices for Chrome for Testing (chrome://credits) are still under review. License evidence is in
  [tools/spike/REPORT.md](tools/spike/REPORT.md).
- **Fonts**, all under the SIL Open Font License 1.1:
  - Inter 4.0: [license](tools/spike/assets/OFL.txt), [source](tools/spike/assets/SOURCES.md)
  - Barlow Condensed Regular 400 and Bold 700: [license](tools/fonts/barlow-condensed/OFL.txt),
    [source](tools/fonts/barlow-condensed/SOURCE.md)
  - Alegreya: [`tools/fonts/alegreya/`](tools/fonts/alegreya/)
