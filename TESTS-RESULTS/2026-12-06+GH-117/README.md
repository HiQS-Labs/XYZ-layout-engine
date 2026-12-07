# GH-117 — Post-merge canary CI workflow: verification receipt

Branch: `feat/XYZ-layout-engine-gh117-post-merge-canaries-2026-12-06` (pivoted to `runs-on: macos-latest` on 2026-12-07).

## 1. Local `pnpm test` (`darwin-arm64`, the sole supported host)

```text
test-budget: ok — 1/1 files, 4/4 tests, 1/1 workflows, deadline 60s
# C2 geometry: 216 boxes compared within 0.5 px
# C2 digests: 12/12 artifacts byte-identical (darwin/arm64/24.6.0/156.0.8078.4 vs darwin/arm64/24.6.0/156.0.8078.4)
# tests 4
# pass 4
# fail 0
test-budget: PASS — 4 canaries in 44.1s (budget 60s)
```

All 4 canaries pass; `test-budget.json` ratchet (`1/1 files, 4/4 tests, 1/1 workflows, deadline 60s`) satisfied.

## 2. `FRONTDOOR.md` deterministic checks (after `README.md` update)

Ran the full deterministic check block from `FRONTDOOR.md` from the repository root:

- Output: empty (`stdout=""`, `stderr=""`, exit `0`) — all green (`FD-01`..`FD-10`, secrets, one front door, and relative links in `README.md`, `docs/catalog.md`, `docs/pdf-export.md`).

## 3. `utils/pdda/pdda.sh run`

- Result: exit `0`, `errors=0` on every check (`frontmatter`, `status-table`, `hardcoded-paths`, `roadmap`, `roadmap-coverage`, `changelog`, `stale-working-docs`, `issue-doc-sync`, `releases`, `governance`, `marathon-qa`, `doc-ready`).
- Pre-existing warnings (43 warnings across pre-existing `ROUTER.md`/`PROJECT/PDDA.md` `ROADMAP.md` pointers and closed issues `#74/#85/#100/#102/#104/#105`); zero new warnings introduced by this branch.

## 4. Platform scope note (Linux deferred)

This repository supports **macOS on Apple silicon (`darwin-arm64`) only** right now; we are not supporting two test platforms. Earlier exploratory Linux container runs against `mcr.microsoft.com/playwright:v1.64.0-noble` failed `tools/spike/verify.mjs:245` (darwin-arm64 native-binding check, by design today) and hit a Linux-side Canary 1 `saved edit did not survive rerender` mismatch (`tools/spike/test/canaries.test.mjs:218-226`, comparing two fresh in-container SVG digests rather than darwin goldens). Linux container canary compatibility is explicitly deferred as a future goal in [#119](https://github.com/HiQS-Labs/XYZ-layout-engine/issues/119).

## Summary

| Check | Result |
|---|---|
| `pnpm test` (`darwin-arm64`, local) | PASS — 4/4 in 44.1s (budget 60s) |
| `FRONTDOOR.md` deterministic checks | PASS — empty output (all green) |
| `utils/pdda/pdda.sh run` | PASS — 0 errors |
| Workflow YAML (`.github/workflows/post-merge-canaries.yml`) | `macos-latest`, `push` to `main` + `workflow_dispatch`, `permissions: { contents: read }`, `timeout-minutes: 10` |
