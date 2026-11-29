# GH-108 style calibration — approved; final QA in progress

Plan review: Agy approved 7455c892640424c125325f2cfb0edf1eeaa6cabb, [review](t3-thread://v2/db6aa116-1535-467d-980c-c14ffbf45c9e/thread:delegated-task:command%3Amcp%3Af1dff1d1-7717-4b92-9eac-4c6c0993621c%3Adelegate-task%3A1a4f4c80-ce25-496c-8172-d446a1935e4c). The operator approved the actual rule, recipe, comparison and disclosed limitations for catalog publication and final QA; see the publication checkpoint below.

## Proposed frozen standard

Before comparison: primary text foreground pixels in the 13 named role boxes, excluding backgrounds and artwork, classified within RGB distance 40 of the declared control colors; denominator is classified control-color pixels. Botanical share target >=95%, rust share <=5%, improvement >=80 percentage points. Unclassified pixels are reported. Both backends evaluated separately. Require identical geometry and text sizes, all text >=18px, contrast >=4.5:1 (3:1 large), valid publication and schema, no unexplained non-target change. Repeat outputs must hash identically on the same backend; no cross-backend byte comparison. Two independent judges must prefer candidate in both orders on each backend; absent judgments are inconclusive. Budget: one candidate. Holdout cannot be invented from duplicate reference bytes.

## Local execution and unresolved gates

Base snapshot: `b9a7ee187b9325f207346c62e7da963783931582`; Node 22.22.3; lock SHA-256 `11e05de4ca67c7014f2d3ec8825d4f8cd5f8842744c0c644f1539737f62ef364`. Reference SHA-256 `c4a7c925096c886ae61de95c7800e1977b33966348286bf309e40b43e52f212b`. Comparison fixture SHA-256 `f0d9127f20469bc2559d1dc0c2d945c3529ae230ec24f9a00900361bc55ea036`; transfer `c992148e0fe293722ebe4f3c77012a7a203b89c3fadb1c05d8c4e3a369ae4226`; override `08edc85e9d89b300145c94aed8fdc13ff0bc546e29ac5ef6cce3a01fa2213cf0`. The transfer reuses the same artwork and palette and changes copy; it is not an independent reference or a holdout.

Commands: `node tools/render.mjs <fixture> --backend <satori|playwright> --format png,html,html-inline --out <output>` (baseline and candidate Satori additionally included svg). `verifyPublication(root)` returned valid for baseline, candidate, transfer and override on both backends. Each render reported fit, minimum final size 19px. Candidate is catalog-unverified as expected. Baseline/candidate PNG SHA-256: Satori `a857f7502b62e70fe2d84ac93da1dc6e0a30c86a7c5709dda805237684d53cd8` / `958e55246dcbcdee3a5fa606e6a47bf5639cd982c0885fcad2d85a35f62fb8fd`; Playwright `e6683fe209ee1650d79922af36fee960d6878ba64997fa66ec9042d34ca2e12b` / `35155a4c7201a0a75e730a016e715832f5d6283e292476017f387665bce46f23`. Repeated baseline and candidate PNGs match on each backend. Override PNG equals baseline PNG on both backends. This demonstrates override effect for these inputs, not full palette-mask validation or full artifact reproducibility.

`node tools/review.mjs gh108-style-calibration temp/gh108-stage/*.png` published eight images to REVIEW. Preliminary full-size Satori inspection shows the snack instruction is ambiguous next to the prohibition illustration; fix copy before acceptance. AS-2, AS-3, AS-6, AS-11 and AS-12 reference exceptions remain in the family guide. Both backend full-size and 400px independent visual reviews remain outstanding.

`node tools/catalog.mjs verify` fails because 5.0.0 is unpublished; `node tools/catalog.mjs export --check` passes. `pnpm test` fails 3 of 4 canaries: catalog verification, missing committed spike run, and a clean-checkout guard. `utils/pdda/pdda.sh run` reported no errors and 44 warnings. No catalog publication occurred.

**Incomplete:** no measured text-box masks, foreground coverage, background-specific contrast, geometry comparison or full artifact reproducibility; no two independent blinded judgments, sealed holdout, or operator approval. The threshold is proposed, not validated; no acceptance claim is made. The transfer is a copy variation and does not prove independent transfer. Do not publish or treat this candidate as accepted until these gates, the illustration/copy mismatch, and failing checks are resolved. The baseline snapshot remains local under `/tmp`; rerun from the pinned commit if it disappears.

## Continuation: canary diagnosis and copy revision

On `ab9b456`, `pnpm test` reproduced three failures. C1 stops at the expectation that the current recipe is catalog-verified; C2 then lacks the fresh spike run C1 would have created; C3 independently rejects the unpublished catalog version. To test the cascade, a temporary local probe changed only C1's `firstReceipt.catalog.verified` expectation from `true` to `false`, ran `pnpm test`, and restored the original test file. C1 passed, C2 compared 216 boxes within 0.5px and 12/12 artifacts matched, C4 passed, and C3 remained red on unpublished `nutrition@5.0.0`. This probe is diagnostic, not a passing gate or a change to its contract. No catalog publication was performed.

The three calibration fixtures now name the soda, chips and doughnuts depicted by the prohibition illustration. This changes frozen inputs: all comparison, override and transfer measurements and hashes above refer to the **previous copy** and must be rerun, not treated as evidence for the revised inputs. A preliminary `node tools/render.mjs examples/2026-10-13-nutrition-infographic/calibration/fixture.json --backend satori --format png --out temp/gh108-copy-check` succeeded with fit and minimum final size 19px; PNG SHA-256 `3a1c1b94587b4106490844bdf5aa0cc00b68fc2518f0eaf22b2231a5c8d7d361`. This does not establish visual acceptance or the other backend's fit. The full measurement, transfer, repeatability, review publication and independent judging work remains outstanding.

## Corrected-fixture local replay at 8fbb0eb

This replay is incomplete, not an approval or acceptance. The corrected comparison, transfer and override SHA-256 values are respectively `a5846f39a5e212deb354add51f1adde8ac1ad8c6aa3c7755fc975c79afee5ccf`, `ba5b370c03c52f64d06b4522ddc60a6b6e4c634ff83c09ac31d8129a875b5343`, and `6777c03c8f948f899279c97923171b60276ae6603afada34a3f5f8e25bf0e136`. Node 22.22.3; shared node_modules; the baseline nutrition module matches `b9a7ee187b9325f207346c62e7da963783931582` SHA-256 `5c189d46b12d4590af0b1aede5ea0fba64aa22871cc449cdf96d5826f09b013f`. The snapshot's remaining files have not been independently verified against that commit.

`node temp/gh108-current/run.mjs <fixture|transfer|override> <satori|playwright> <1|2>` called processRequest, publishArtifacts and verifyPublication. Run from each checkout root with copies of the same fixtures; override only applies to candidate because baseline rejected `primaryOverride` as an unknown field. All completed renders passed publication verification, fitting and validation; minimum fitted size 19px. For comparison and transfer, both runs per side and backend had identical artifact digests, bounds and textBoxes, and baseline/candidate bounds, textBoxes and final sizes matched. Override images equal baseline comparison images on both backends. Candidate remains catalog-unverified.

A diagnostic `python3 temp/gh108-current/measure.py` used the union of the 13 named text boxes rounded outward, intersected with pixels changed between baseline and candidate; RGB Euclidean distance <=40 from rust #8a3b20 or green #2f5d27 classified changed pixels, with the rest unclassified. Counts below are rust / green / unclassified. This change-derived mask is not an independent foreground mask: unchanged colored pixels are omitted, and outside-box changed pixels remain unexplained. Therefore these counts do not establish the frozen acceptance denominator, threshold or non-target gate.

| Fixture/backend | Box pixels | Changed inside | Baseline | Candidate | Changed outside boxes |
| --- | ---: | ---: | --- | --- | ---: |
| Comparison/Satori | 82194 | 25591 | 18672 / 0 / 6919 | 0 / 18601 / 6990 | 2 |
| Comparison/Playwright | 82667 | 29014 | 20260 / 0 / 8754 | 0 / 20031 / 8983 | 3 |
| Transfer/Satori | 75970 | 24865 | 17273 / 0 / 7592 | 0 / 17191 / 7674 | 3 |
| Transfer/Playwright | 77120 | 28382 | 19059 / 0 / 9323 | 0 / 18753 / 9629 | 4 |

`node tools/review.mjs gh108-style-calibration temp/gh108-current/stage/*.png` published ten uniquely named comparison, transfer and override PNGs to REVIEW. `node tools/catalog.mjs export --check` passed; `node tools/catalog.mjs verify` failed because nutrition 5.0.0 is unpublished. `utils/pdda/pdda.sh run` exited 0 with 44 warnings. Full test suite was not rerun in this replay. Background-specific contrast, independent mask/control validation, unexplained outside-box changes, full snapshot verification, visual judgments and operator decision remain outstanding. No holdout or cloud judgment is claimed.

## Additional local evidence

`GH108_BG_ROOT=/tmp/gh108-background/temp/gh108-current python3 -B examples/2026-10-13-nutrition-infographic/calibration/evidence/verify-baseline.py /tmp/gh108-baseline-7455-56100` compared all 1,596 regular files in `git archive b9a7ee187b9325f207346c62e7da963783931582` byte-for-byte with the snapshot: zero mismatches. This checks archived tracked bytes, not the shared dependencies, extra files, file modes or the historical state at render time. The snapshot has extra temporary inputs and a shared `node_modules` symlink; therefore this is not proof the entire execution environment equaled the pinned base.

`GH108_BG_ROOT=/tmp/gh108-background/temp/gh108-current python3 -B examples/2026-10-13-nutrition-infographic/calibration/evidence/measure.py` classifies each image independently within the same 13 boxes, rather than deriving the denominator from changed pixels. Baseline rust/green and candidate rust/green respectively: comparison Satori 18672/0 and 0/18601; comparison Playwright 20260/0 and 0/20031; transfer Satori 17273/0 and 0/17191; transfer Playwright 19059/0 and 0/18753. The script checks the two exact control colors and white synthetically. This is still a color-filtered box, not a validated foreground segmentation: artwork or unrelated control-colored pixels could contaminate it, and antialiased pixels outside the tolerance are excluded. Real rendered red/green controls remain required before applying the threshold.

The outside-box changes all occur at y=132, immediately below the reported subtitle box: comparison Satori x=648–649, Playwright x=649–651; transfer Satori x=651–653, Playwright x=653–656. Their colors shift in the same direction as the text; this is consistent with subtitle glyph rasterization extending below its reported box, but has not been independently isolated. No other outside-box pixels changed in these comparisons.

Background-specific contrast remains open. Sampling the modal unclassified box colors produces candidate ratios approximately 6.59–7.21:1 against green, but the backgrounds vary and these samples do not establish the actual background behind every glyph. Do not use those estimates as the contrast gate. Render controls, foreground isolation, exact local contrast, snapshot extras/dependencies, independent judges and approval remain unresolved. Scripts operate on local temporary artifacts; `render.mjs` expects fixture copies in `temp/gh108-current` and runs from the relevant checkout root.

## Control probe at a6253eb

Commands, from the checkout root, with the existing local `temp/gh108-current` directory:

```sh
GH108_BG_ROOT=/tmp/gh108-background/temp/gh108-current python3 -B examples/2026-10-13-nutrition-infographic/calibration/evidence/controls.py
for color in red green; do
  for backend in satori playwright; do
    node examples/2026-10-13-nutrition-infographic/calibration/evidence/render.mjs "$color" "$backend" 1
  done
done
GH108_BG_ROOT=/tmp/gh108-background/temp/gh108-current python3 -B examples/2026-10-13-nutrition-infographic/calibration/evidence/controls.py --measure > temp/gh108-current/controls-report.txt
pnpm install --offline --frozen-lockfile --ignore-scripts
```

Each control render passed publication verification. The independent box/color probe found positive pixels in all 13 boxes and zero opposite-color pixels for both controls and backends; see `examples/2026-10-13-nutrition-infographic/calibration/evidence/controls-report.txt`. These strict saturated-color masks omit antialiased edges and do not validate the original rust/green classification denominator. At the reported subtitle spill coordinates, neither strict control predicate detected a pixel: antialiasing remains plausible but unproved, and padding is not justified by this probe. The all-pixel minimum contrast values (1.906–1.934) are conservative but include foreground, so they cannot establish actual background contrast. These are not evidence of a contrast failure either.

The offline frozen install reported the lockfile up to date and skipped resolution; it did not independently hash installed packages or establish their historical state. The baseline snapshot shares this checkout's `node_modules` symlink. Therefore dependency byte integrity, foreground segmentation, subtitle isolation, contrast and the acceptance gates remain open. No candidate acceptance is claimed.

## Control-pair diagnostic at acfcab7

Run from the checkout root with the previously produced `temp/gh108-current` controls and stage images:

```sh
GH108_BG_ROOT=/tmp/gh108-background/temp/gh108-current python3 -B examples/2026-10-13-nutrition-infographic/calibration/evidence/pair-mask.py > examples/2026-10-13-nutrition-infographic/calibration/evidence/pair-mask-report.txt
```

The diagnostic verifies publication and matching control text-box geometry, then uses all RGB differences of at least two levels as a fixed mask, independent of the baseline/candidate differences. The threshold retains visible antialiasing but cannot detect coverage quantized below two levels. Both controls change only within two pixels of the named boxes; every box has support. Playwright has channel-dependent differences, so the uniform-alpha check does not validate its compositing model. The fixed mask contains 25,593 Satori and 28,907 Playwright pixels. Rust/green counts within it are 18,672/0 and 0/18,601 for Satori, 20,260/0 and 0/20,031 for Playwright; remaining pixels are edge or unclassified, not proven opposite-color text. The subtitle support extends to y=132: two pixels outside its box on Satori and three on Playwright. These independent controls support the spill diagnosis for the comparison fixture; transfer controls were not produced and cannot establish its spill.

This diagnostic does not establish the acceptance gate: it does not prove that every difference is glyph coverage, and the strict color classification does not classify antialiased pixels. The prior contrast probe includes foreground and remains invalid; no text-absent background render or reliable per-position contrast minimum is available here. Transfer masks, local contrast, independent judgments and actual approval remain open. The raw report includes hashes of its input images; those temporary inputs are not committed, so reproducing it requires the local artifacts described above.

## Text-absent background and transfer controls at 967171a

The minimum sampled WCAG ratios for solid rust `#8a3b20` / green `#2f5d27` are 6.498 / 6.524 (comparison Satori), 6.455 / 6.482 (comparison Playwright), and 6.397 / 6.423 (transfer on each backend). The full per-role minima, locations, RGB samples, independent color counts and image hashes are in `calibration/evidence/background-report.txt`. All 13 roles have control support. Transfer red/green masks contain 24,868 Satori and 28,263 Playwright pixels, with no support beyond two pixels outside the named boxes. Counts are classified within RGB distance 40; unclassified edge pixels remain explicit, so these are not proof of the proposed acceptance denominator.

The background is a fresh `git archive b9a7ee187b9325f207346c62e7da963783931582` with only the four `color: palette.primary` expressions in its nutrition recipe replaced by `color: 'transparent'`. Same fixture, backend and local dependencies were used. All four background and control publications verified; bounds and textBoxes equal candidate/control geometry. Compared with the original baseline image, Satori differs only inside the independent control mask; Playwright has 110 comparison and 124 transfer pixels outside the >=2-level mask, all within padded text boxes and each differing by at most one channel level. Thus no pixel changes occur outside the padded target regions; this supports unchanged non-target imagery and geometry at raster resolution, but does not prove the identity of pixels hidden beneath glyphs independently of the scene. The mask excludes sub-two-level control differences, and may include other color-dependent effects within the padded boxes. The minima are for sampled mask positions and solid intended colors, not antialiased foreground pixels or a complete accessibility audit. Shared dependency bytes and independent visual judgments remain unverified; no approval or acceptance is claimed.

Reproduce locally from the repository root with Node 22.22.3, installed locked dependencies and Python 3. The following creates a disposable archive under ignored `/tmp/gh108-background`; use a fresh directory if it exists. Preserve the original archived baseline and stage PNGs from the earlier replay, or regenerate them with the same fixture/backend using the unmodified archive and `render.mjs` runner. `temp/gh108-current/{fixture,transfer}.json` are copies of the committed calibration fixtures; `stage/{baseline,candidate}-{fixture,transfer}-{satori,playwright}.png` are the prior replay images. The receipt hashes detect mismatched inputs.

```sh
mkdir -p temp/gh108-current/stage
cp examples/2026-10-13-nutrition-infographic/calibration/{fixture,transfer}.json temp/gh108-current/
sed "s#../../../../tools/render.mjs#../../tools/render.mjs#" examples/2026-10-13-nutrition-infographic/calibration/evidence/render.mjs > temp/gh108-current/run.mjs
mkdir -p /tmp/gh108-background
git archive b9a7ee187b9325f207346c62e7da963783931582 | tar -x -C /tmp/gh108-background
ln -s "$PWD/node_modules" /tmp/gh108-background/node_modules
mkdir -p /tmp/gh108-background/temp/gh108-current
cp temp/gh108-current/{fixture,transfer}.json /tmp/gh108-background/temp/gh108-current/
cp temp/gh108-current/run.mjs /tmp/gh108-background/temp/gh108-current/
# Render the unmodified baseline and the candidate first.
(cd /tmp/gh108-background && for f in fixture transfer; do for b in satori playwright; do node temp/gh108-current/run.mjs "$f" "$b" 1; done; done)
for f in fixture transfer; do for b in satori playwright; do
  node temp/gh108-current/run.mjs "$f" "$b" 1
  cp /tmp/gh108-background/temp/gh108-current/"$f"-"$b"-1/runs/*/render.png temp/gh108-current/stage/baseline-"$f"-"$b".png
  cp temp/gh108-current/"$f"-"$b"-1/runs/*/render.png temp/gh108-current/stage/candidate-"$f"-"$b".png
done; done
python3 -c "from pathlib import Path; p=Path('/tmp/gh108-background/tools/recipes/nutrition.mjs'); s=p.read_text(); assert s.count('color: palette.primary') == 4; p.write_text(s.replace('color: palette.primary', \"color: 'transparent'\"))"
(cd /tmp/gh108-background && for f in fixture transfer; do for b in satori playwright; do node temp/gh108-current/run.mjs "$f" "$b" bg; done; done)
GH108_BG_ROOT=/tmp/gh108-background/temp/gh108-current python3 -B examples/2026-10-13-nutrition-infographic/calibration/evidence/controls.py
python3 -c "import json,pathlib; p=pathlib.Path('temp/gh108-current'); d=json.loads((p/'transfer.json').read_text()); [(p/f'transfer-{n}.json').write_text(json.dumps({**d,'theme':{**d['theme'],'palette':{**d['theme']['palette'],'primaryOverride':c}}},indent=2)+'\\n') for n,c in [('red','#ff0000'),('green','#00ff00')]]"
for f in red green transfer-red transfer-green; do for b in satori playwright; do node examples/2026-10-13-nutrition-infographic/calibration/evidence/render.mjs "$f" "$b" 1; done; done
GH108_BG_ROOT=/tmp/gh108-background/temp/gh108-current python3 -B examples/2026-10-13-nutrition-infographic/calibration/evidence/background-contrast.py > temp/gh108-current/background-report.txt
```

`run.mjs` is identical to `calibration/evidence/render.mjs` except its import points to `../../tools/render.mjs`; copy that committed runner and adjust its import when reconstructing `temp/gh108-current/run.mjs`. Do not run this procedure against production or publish the temporary recipe.

## Blind visual evaluation at 961fda3

Two independent T3 judges were instructed to inspect only the room brief and images, individually, at native and 400px. The question was which image better matches the reference's use of color across typography. Judge 1 (Agy, gemini-4-neon) reported inspecting both sizes; judge 2 (Codex, gpt-6.1-terra) received that instruction but did not explicitly confirm both sizes in its final ballot. Their separate ballots were:

| Judge | Satori order 1 | Satori order 2 | Playwright order 1 | Playwright order 2 |
| --- | --- | --- | --- | --- |
| 1 | B | A | A | B |
| 2 | B | A | A | B |

The private mapping resolves every selection to the candidate. Both judges consistently selected the same candidate after reversal on both backends; this is evidence on the named color criterion, not general visual acceptance. Both cited green typography as closer to the reference than rust, across headline and labels; judge 1 also cited subtitle, sidebar and footer. Both observed the reference's “SKIP THE SPIKE” heading is gray; the candidate's corresponding heading is green, so the match is not exact. Independence describes separate instructed sessions; it cannot prove compliance with isolation beyond their records.

The room receipt in `examples/2026-10-13-nutrition-infographic/calibration/evidence/blind-rooms-receipt.json` records all 28 room-file hashes and source hashes. On this host all 28 matched, all eight mapped native images matched their corresponding staged source hashes, and the reference source hash matched. First order was randomized, second reversed. Native PNG critical chunks were retained and 400px images made with macOS `sips`; reference native hash differs from its source because metadata was stripped. The two session records are [judge 1](t3-thread://v2/db6aa116-1535-467d-980c-c14ffbf45c9e/thread:delegated-task:command%3Amcp%3Af1dff1d1-7717-4b92-9eac-4c6c0993621c%3Adelegate-task%3Ae5ee5723-700a-4ead-901b-6ca898bbff6b) and [judge 2](t3-thread://v2/db6aa116-1535-467d-980c-c14ffbf45c9e/thread:delegated-task:command%3Amcp%3Af1dff1d1-7717-4b92-9eac-4c6c0993621c%3Adelegate-task%3A1aa6e6ed-c750-440d-a7a1-35b8b5333051). The mapping file is not committed, but the source reference is tracked and the receipt source hashes reveal the mapping after the ballot was locked.

### Operator review packet

Review the prior measurement sections and the images in `REVIEW/gh108-style-calibration/`; these local, ignored images and the tracked reference must remain available. The audited rooms currently reside in `/tmp/visual-evaluation-rooms`, with mapping in `/tmp/gh108-eval-private/mapping.json`; temporary directories can disappear. To reconstruct source renders use the commands in the preceding section at candidate commit `961fda37d963e0b5139a17f7fb085fc69382809d` and baseline `b9a7ee187b9325f207346c62e7da963783931582`. With those staged images and the tracked reference available, `GH108_BG_ROOT=/tmp/gh108-background/temp/gh108-current python3 -B examples/2026-10-13-nutrition-infographic/calibration/evidence/blind-rooms.py` creates fresh rooms only when `/tmp/visual-evaluation-rooms` does not already exist; it randomizes new mapping and overwrites the private receipt, so preserve the original private directory first. New order and platform-dependent resized hashes need not match the original. The committed receipt identifies the original images; it cannot restore a missing reference or prove the judges saw unmodified files at judgment time.

Open: the foreground denominator and antialiased coverage remain unproven; sampled contrast is not a complete accessibility audit; shared dependencies and historical execution environment are not fully verified; transfer is a copy variant, not a holdout; catalog verification and canaries remain blocked by unpublished 5.0.0; judge 2's size inspection is not explicitly confirmed. The guide, rule and comparison still require an operator decision, and no publication or acceptance is asserted. Earlier statements that judging remains outstanding describe the state at those earlier checkpoints.

### Independent review follow-up (partial)

At `6f2da23` the independent review requested changes. The clean-room builder now creates its private directory, tested with both output directories absent under a fresh temporary parent. The reference and mapping disclosure above is corrected, and the GH-108 changelog entries are in their dated section. These changes do not close the review: C1 coverage, exclusive mask assignment, full-mask denominator, muted-text contrast, guide linkage, and evidence-script consolidation still need work. The existing distance-40 classified-core result does not establish the >=95% target over the full foreground mask; the rubric remains frozen and acceptance remains incomplete. Judge 2 did not explicitly confirm both sizes. Operator decisions and publication remain outstanding.

### QA measurement follow-up

The control-pair diagnostic now assigns each >=2-level mask pixel to exactly one role: nearest unpadded box, with declaration order breaking ties; it asserts that assigned counts sum to the mask size and that every pixel has a padded-box owner. The background comparison also asserts that every baseline difference outside that mask is at most one channel level and lies inside a padded box. Reports contain per-role counts, solid-color contrast minima, locations and image hashes for both fixtures and backends. Primary sizes/weights are 66/700 headline, 36/400 subtitle, 23/700 titles and footer, and 19/700 benefits, in pixels. The seven muted roles are 19px/400. Their separate text-absent render gives sampled minima in `calibration/evidence/muted-report.txt`; all exceed 4.5:1. This uses changed pixels, including one-level changes, under the seven padded boxes; it asserts exclusive ownership, nonempty support, and that any differences outside those boxes are at most one level. It does not establish unseen glyph coverage or constitute a complete accessibility audit.

The original full-foreground denominator cannot be recovered rigorously after seeing these results: the >=2 control mask omits subthreshold edges, and distance-40 classification excludes edge pixels. No post-hoc denominator is substituted for the frozen gate and no acceptance is claimed. The shared PNG decoder replaces executable source slicing; older diagnostics remain for the historical claims they reproduce.

To reproduce muted measurements, first follow the background procedure above and retain its original baseline stages. In the disposable baseline archive, restore the four primary expressions, then replace the two `color: palette.muted` expressions with `color: 'transparent'`; render both fixtures on both backends with run name `muted`, then run `GH108_BG_ROOT=/tmp/gh108-background/temp/gh108-current python3 -B examples/2026-10-13-nutrition-infographic/calibration/evidence/muted-contrast.py`. The report hashes identify the input images. The archive and dependencies are local and no catalog publication is involved.

### Classified-core v2 draft — operator decision pending

This is a post-hoc proposal, not an approved or frozen replacement for v1. The intended target is unchanged: primary typography should move from rust to botanical green while geometry and non-target content remain unchanged. V1's full-foreground gate remains unproven; v2 measures only classified interior cores, so the two denominators and their scores are not interchangeable. No acceptance is claimed.

Run `GH108_BG_ROOT=/tmp/gh108-background/temp/gh108-current python3 -B examples/2026-10-13-nutrition-infographic/calibration/evidence/core-v2.py > examples/2026-10-13-nutrition-infographic/calibration/evidence/core-v2-report.txt` after the background reconstruction above. The report records image hashes and all 13 roles for both fixtures and backends. A >=2 channel difference between red and green rendered controls defines support; each pixel is assigned to its closest unpadded role box, ties in declaration order. Each role must have at least 10 support pixels, 10 classified pixels in each rendered control and each scored image; controls must have zero opposite-color classifications and the text-absent background zero target-color classifications. Ten prevents empty or trivial support, but is a provisional floor, not a statistical confidence guarantee. RGB distance <=40 selects a core near either intended color; >=95% green and >=80 percentage-point improvement are the original numeric targets applied to this narrower denominator. These are deliberately strict exploratory thresholds, selected after seeing data, and require explicit operator approval and future validation. An unchanged baseline fails the same improvement predicate. A 90% retention floor relative to the smaller saturated control core limits third-color exclusion; this remains a post-hoc diagnostic.

All four comparisons pass these draft assertions per role; exact counts and excluded unclassified pixels are in the report. Exclusions include antialiased or other pixels outside distance 40, sub-two-level control differences, and pixels outside target support. The control and background checks reduce contamination risk but cannot prove complete glyph coverage or uncover same-color content hidden under glyphs. Transfer changes copy only, shares artwork and palette, and is not a holdout. Sampled contrast and visual ballots retain the limitations recorded above.

Public-safe ballot detail: judge 1 was Agy/gemini-4-neon and judge 2 Codex/gpt-6.1-terra; both selected B/A on Satori orders 1/2 and A/B on Playwright orders 1/2, all resolving to candidate. Both cited green typography; the reference's gray “SKIP THE SPIKE” heading differs from the candidate. Judge 2 did not explicitly confirm both sizes. Room hashes and source mapping evidence are in `calibration/evidence/blind-rooms-receipt.json`; these are actual recorded ballots, not operator approval.

AS checklist: AS-1/4/5/7/8 concern content, hierarchy, system and subject; corrected snack copy and existing fixture supply the evidence, but no new comprehensive visual audit is claimed. AS-2/3/6/11/12 retain the reference exceptions in the family guide. AS-9 is not applicable to this color-only diagnostic; no image prompt was changed. AS-10 remains qualified by judge 2's unconfirmed sizes. AS-13 is optional steering; AS-14 and the full AS-12 measurements require separate visual review, not inference from this pixel test. Operator approval of rubric and comparison remains outstanding.

Verification of this draft: core-v2 completed successfully on all four combinations. `pnpm test` reported 1 pass and 3 failures, consistent with the unpublished catalog/canary cascade documented above; this is not a passing suite. `utils/pdda/pdda.sh run` completed with zero errors and 43 warnings. The temporary background archive was moved out of the checkout after scoring because its duplicate test files otherwise exceed the test budget; reconstruct it using the documented procedure.

The transfer headline spans 34.7–35.0% of the canvas width, an AS-12.6 exception requiring operator review. All four blind rooms were judged in the same session, so order isolation is limited; judge 2 did not confirm 400px inspection.

Earlier `measure.py` and `controls.py` probes and their reports are retained solely as historical diagnostics; their color-filtered denominator and contrast values are superseded by the background, muted, and core-v2 reports. Do not use them as acceptance evidence. Set `GH108_BG_ROOT` to the archived background render directory when using the current scripts.

### Isolated-order rerun and review packet

Separate Codex sessions `d7aed771-1fdd-4d84-b5b3-d57978dc31e6` and `42fa20ca-0795-4ecd-a720-bd86b5eec4e6` chose candidate B/A (Satori orders 1/2) and A/B (Playwright orders 1/2), and confirmed native and 400px inspection. Separate Agy sessions `2e6558df-f4fc-4e7d-a4ba-bedc67e294ba` and `2f27c081-c4f1-4abf-b555-65feb0a51bc4` abstained: a pre-tool hook denied image access outside the allowed workspace; neither inspected images. This rerun does not pass the two-judge isolation gate. The original ballots' same-session order limitation remains as recorded above.

### Recovered Agy isolated-order ballots

The parent reports that fresh, separate Agy sessions recovered the missing ballots: [order 1](t3-thread://v2/db6aa116-1535-467d-980c-c14ffbf45c9e/thread:delegated-task:command%3Amcp%3Af1dff1d1-7717-4b92-9eac-4c6c0993621c%3Adelegate-task%3A78cffc51-34eb-4dd0-8e7e-3ba198e99c19) selected Satori B and Playwright A; [order 2](t3-thread://v2/db6aa116-1535-467d-980c-c14ffbf45c9e/thread:delegated-task:command%3Amcp%3Af1dff1d1-7717-4b92-9eac-4c6c0993621c%3Adelegate-task%3A1571aa64-f5a8-4032-9650-05a04025f25c) selected Satori A and Playwright B. All four map to the candidate. Each confirmed inspection at native and 400px and cited the green headline and subtitle, labels, and the gray reference warning as an exception. The parent verified all 28 staged files had equal SHA-256 hashes before and after, the key was not staged, the images were public, and each session received only its respective rooms and no history. These thread records were unavailable to re-read when updating this receipt; the recovered results and checks are reported from the parent. The earlier Agy abstentions remain abstentions and the isolated Codex ballots above remain unchanged. Together the reported recovered Agy and existing Codex ballots provide two-judge isolated-order preference evidence for the named color criterion, subject to the stated provenance limitation; they do not confer operator approval or general visual acceptance.

Agy candidate QA returned **Approved for presentation** at `d17b422` ([review thread](t3-thread://v2/db6aa116-1535-467d-980c-c14ffbf45c9e/thread:delegated-task:command%3Amcp%3Af1dff1d1-7717-4b92-9eac-4c6c0993621c%3Adelegate-task%3A7dda42d7-8f4a-4f61-99cf-e89ba71e4eae)). The thread was unavailable to re-read when this receipt was updated; the link follows the existing delegated-thread format. This is a presentation QA verdict, not operator approval or candidate acceptance.

**Decisions for operator review:** decide whether to approve the proposed rule and comparison, including the post-hoc classified-core v2 denominator and thresholds; review the transfer headline's AS-12.6 exception and the reference exceptions in the family guide. V1's full-foreground gate remains unproven, v2 excludes unclassified and subthreshold pixels, contrast is sampled, and transfer is not a holdout. The recovered isolated-order ballots are reported above with their provenance limitation; catalog verification and canaries remain blocked by unpublished 5.0.0. No catalog publication or acceptance is claimed.

### Operator approval and local publication — 2026-11-28

The operator explicitly approved the presented nutrition candidate for catalog publication and final QA, including the revised family DESIGN.md, nutrition@5.0.0, the classified-core v2 comparison and its disclosed limitations. Earlier pending statements record historical checkpoints. This approval does not establish the unproven v1 full-foreground gate, complete accessibility, a transfer holdout, or independent final QA. The reference gray warning, transfer headline AS-12.6 exception, sampled contrast, exclusions and ballot provenance limitations remain as described above.

Before `node tools/catalog.mjs publish nutrition 5.0.0`, SHA-256 was `0872b57a096615e21b41ebf2a2e0f4e1e9bdc098e03ac77d7c00e8925537f34d` for the recipe, `45047955ccae551722c80beac08922a49f31a3a4870cc0d9558b9a6e45435375` for the finalized guide, and `08fd3338e13e7e20fbf5ef3a0d0d514266c7a974d52188a3422885c8e1f8ad24` for the blind-room receipt; all three matched after publication. Catalog content digest is `f9ad016635f5d59314f5ba94deea26a5b3323a72d58638d801e769d9704f2558`. `verify` returned valid and `export --check` canonical. Two renders per fixture/override/transfer and backend had identical output digests, verified publications and `catalog.verified: true`; fixture and transfer candidate and baseline PNGs matched the previously staged images, and override matched its prior render. Historical baseline was archived from `b9a7ee187b9325f207346c62e7da963783931582`. The full test suite passed 4/4 (44.8s); PDDA reported zero errors and 43 warnings. Local raw evidence remains in `temp/gh108-current/` and `/tmp/gh108-final-baseline/`.

Reproduce the current smoke from the repository root after installing locked dependencies:

```sh
mkdir -p temp/gh108-current
cp examples/2026-10-13-nutrition-infographic/calibration/{fixture,transfer}.json temp/gh108-current/
python3 -c 'import json,pathlib; p=pathlib.Path("temp/gh108-current"); d=json.loads((p/"fixture.json").read_text()); d["theme"]["palette"]["primaryOverride"]="#8a3b20"; (p/"override.json").write_text(json.dumps(d,indent=2)+"\n")'
for f in fixture override transfer; do for b in satori playwright; do for n in smoke1 smoke2; do node examples/2026-10-13-nutrition-infographic/calibration/evidence/render.mjs "$f" "$b" "$n"; done; done; done
node tools/catalog.mjs verify
node tools/catalog.mjs export --check
```

Compare `request.digests` and `request.catalog.verified` in each generated `*-evidence.json`; use the earlier baseline reconstruction commands for the archived baseline. Independent final QA and PR publication remain for the parent; no merge is authorized.

### Follow-up smoke on illustration reuse

Apply the [design-intake visual sign-off check](../../skills/design-intake/SKILL.md) when transferring a calibrated recipe to fresh copy. The picnic smoke illustrates why publication and palette evidence alone cannot approve a new composition.

| Pair | Pictured meaning | Review |
| --- | --- | --- |
| `skip_spike` with “LEAVE ROOM / Choose treats after packing lunch.” | A red slash crosses soda, chips and a doughnut. | Failed. The copy encourages an action the illustration discourages. |
| Same asset with “SKIP THESE EXTRAS / Leave soda, chips and doughnuts at home.” | Same prohibition and same three foods. | Passed visual inspection of the corrected callout. Both Satori and Playwright publications verified. |
| Benefit icons paired with “LAYER / PORTION / ROLL / FILL” | Lightning, brain, shield and smile symbols give no clear instruction for those preparation steps. | Pending. The picnic composition as a whole is not signed off. Use preparation-specific artwork if those labels are retained. |

The changed callout was editable test copy. For a fixed editorial message, change the illustration instead. This follow-up records a semantic review of the transfer example and leaves the approved nutrition calibration measurements intact.
