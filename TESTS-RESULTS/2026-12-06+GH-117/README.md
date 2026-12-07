# GH-117 — Post-merge canary CI workflow: verification receipt

Commit under test: `0377f7753bab19519df7e95da59d1585f7cfdb77` (branch `feat/XYZ-layout-engine-gh117-post-merge-canaries-2026-12-06`).

## 1. Local `pnpm test` (darwin-arm64, the recorded supported host)

```
test-budget: ok — 1/1 files, 4/4 tests, 1/1 workflows, deadline 60s
...
# tests 4
# pass 4
# fail 0
test-budget: PASS — 4 canaries in 42.5s (budget 60s)
```

All 4 canaries pass; `test-budget.json` ratchet (1/1 files, 4/4 tests, 1/1 workflows) satisfied.

## 2. `utils/pdda/pdda.sh run`

`errors=0` on every check (`frontmatter`, `status-table`, `hardcoded-paths`, `roadmap`, `roadmap-coverage`, `issue-doc-sync`, `releases`, `governance`, `marathon-qa`, `changelog`). 85 pre-existing warnings (dead `ROADMAP.md` references in `ROUTER.md`/`PROJECT/PDDA.md`, offline `gh` issue-doc-sync) — none introduced by this change; `PROJECT/2-WORKING/GH-117.md` itself raises zero new findings.

## 3. Docker: does the pinned image run `pnpm test` the way the new workflow will?

Docker was running locally. Image `mcr.microsoft.com/playwright:v1.64.0-noble` ships **Node v24.21.0** (≥ the `package.json` `engines.node` requirement of `>=22.13`) on both platforms tested. Each run used a clean `git clone --local` of the committed branch (no bind-mounted `node_modules`), then inside the container: `npm install -g pnpm@10` → `pnpm install --frozen-lockfile --ignore-scripts` → `pnpm test`. `actions/checkout`-equivalent `git` operations needed `git config --global --add safe.directory /app` inside the container (the image's default `pwuser` doesn't own the bind mount); the real GitHub Actions `actions/checkout@v4` step handles this itself, so no workflow change was needed for it.

### 3a. `linux/arm64` (native on this Apple Silicon host — not GitHub's runner arch, but same OS family as `ubuntu-latest`)

**3/4 canaries FAIL.** `pass 1, fail 3`, wall time ~26s (well under the 60s budget and the workflow's 10-minute timeout).
- Canary 1 (`render pipeline breaks on a clean checkout`): FAIL — `@resvg/resvg-js-linux-arm64` optional native binding missing after `pnpm install --frozen-lockfile`.
- Canary 2 (`unintended visual or layout drift`): FAIL (cascading) — `No committed spike run found`, because canary 1 didn't produce one.
- Canary 3 (`committed evidence no longer satisfies the gate`): FAIL — `Basis: native binding record is not for this platform`.
- Canary 4 (`the verifier stops detecting tampering`): **PASS**.

### 3b. `linux/amd64` (emulated — this is GitHub-hosted `ubuntu-latest`'s actual architecture)

**3/4 canaries FAIL**, same shape, wall time ~62.5s (test-runner duration_ms 54.3s; still comfortably inside the workflow's 10-minute `timeout-minutes`, though over the *suite's own* 60s internal budget — expected under QEMU emulation, not a regression).
- Canary 1: FAIL — `saved edit did not survive rerender` (render digest mismatch vs. the darwin-recorded golden).
- Canary 2: FAIL (cascading) — `No committed spike run found`.
- Canary 3: FAIL — `Basis: native binding record is not for this platform`.
- Canary 4: **PASS**.

### Root cause — this is a known, documented, by-design limitation, not a regression from this change

`CHANGELOG.md:658` and `PROJECT/3-COMPLETED/GH-2-REGRESSION-CANARIES.md` ("Supported host") already state: *"Supported host is the recorded darwin-arm64 machine; other hosts skip digests and fail the platform-bound evidence gate by design... C3 inherits the verifier's existing check that the committed native resvg binding matches the current platform. Other hosts fail C3 by design until a platform-specific evidence run exists. That limit is stated, not hidden."*

**Consequence for this PR:** merging `.github/workflows/post-merge-canaries.yml` as specified will produce a **red check on its very first run** against current `main`, on both `linux/amd64` (the actual runner) and `linux/arm64` — because the committed spike evidence under `tools/spike/output/` is darwin-arm64-only, and canaries 1–3 are chained to it. This is exactly the "unverified Linux container target" risk the issue asked to check for before marking the PR ready, and it is now confirmed, not merely unverified.

**Out of scope for GH-117 (ponytail):** making the canary suite's committed evidence multi-platform is a separate, materially larger change (regenerating/committing Linux-specific golden evidence, or reworking the platform-bound gate) — it is not "one minimal CI workflow," and GH-117's own scope explicitly forbids touching `tools/spike/test/canaries.test.mjs` or the 4-canary design. This PR adds the trigger plumbing the issue asked for and reports the Linux result honestly; closing the gap it reveals is follow-up work for the operator to scope separately.

## Summary

| Check | Result |
|---|---|
| `pnpm test` (darwin-arm64, local) | PASS — 4/4, 42.5s |
| `utils/pdda/pdda.sh run` | PASS — 0 errors |
| `pnpm test` in pinned image, `linux/arm64` | FAIL — 1/4 (known darwin-only evidence gate) |
| `pnpm test` in pinned image, `linux/amd64` (matches `ubuntu-latest`) | FAIL — 1/4 (same, confirmed on the actual runner arch) |
