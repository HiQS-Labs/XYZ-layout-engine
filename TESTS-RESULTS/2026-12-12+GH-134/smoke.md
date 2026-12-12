# GH-134 · Manual skill walkthrough

2026-12-12, macOS, skill revision 09376f8. I followed README → design-judge
and the step 4 handoff from style-calibration. This checks the written workflow.
No judge was dispatched, no images were transmitted and no live verdict, model
availability, rendering, operator approval or completed calibration is claimed.

## Entry and local evidence

- `git show 5bb6a5d:skills/design-judge/SKILL.md` fails (missing path).
  `git grep -n design-judge README.md skills/style-calibration` now finds
  README line 310 and calibration line 10. Both lead to the same instructions.
  Skill quick_validate.py returned “Skill is valid!” and Python pathlib checks
  resolved the Markdown links in both skills.
- Read the PNG header dimensions and SHA-256 with Python struct and hashlib.
  Under `examples/2026-11-23-forge-scroll-v3/runs/`, neon, opus and sol
  each have desktop-first.png (1440 × 900) and mobile-first.png (390 × 844).
  Used as paired scope examples only. They are independent page studies.
- For a genuine revision used the nutrition example's Playwright render.png
  in renders-v4 and renders-v4.1 (SHA-256 prefixes 8de9c4b63999 and
  f06223e0e8c2). Kept the same layout-engine-reference.png (c4a7c925096c)
  and central leaf height at a common 1000 × 1000 viewing size.
  `examples/2026-10-13-nutrition-infographic/verification-v4.1.json` reports
  172 → 541 px against 541 px. These are existing measurements, not a rescore.
  A temporary copy of v4 under a new name compared byte-identical in Python.

## Expected and observed decisions

| Case | Expected | Observed while following the skill |
|---|---|---|
| Scope omitted, then both views selected | Ask first and keep separate evidence | §1 asks all three options. Both screen pairs reach capture checks. Removing mobile requires the pair or explicit narrowing. |
| Two routes to one lab, or permission for A only | No two-judge result | §2 counts one lab once and holds B. Permission for old files also holds the revision pending new approval. |
| Initial critique and real nutrition revision | Two iterations, same anchor | §3 collects region-specific fixes first. Visible leaf change qualifies for fresh critique and four blind ballots per changed backend. Neither the measurement nor the order swap completes a cycle. |
| Renamed v4 copy | No second iteration credit | §3 requires visible change. Identical copy stays pending even if preferences are supplied. |
| #108 replay, only judge 2 omits the 400px inspection, all orders isolated and regional evidence present | Inconclusive | On the amended §1 list, native 1000 × 1000 covers just one size. §3 rejects the absent 400px confirmation even with stable picks. |
| All required sizes explicitly confirmed, but orders share context | Inconclusive | §3 rejects shared sessions independently of the size check. |
| Fully isolated and confirmed, regional evidence present, only one judge picks A twice | Inconclusive | In this hypothetical example the first A is the revision and the second A is the prior output. Decoded picks conflict. |
| Same example, both judges pick A then B at each required size | Preference only | Both choices now identify the revision. With all other conditions met, §3 supports preference, leaving acceptance separate. |
| Existing recipe calibration | Preserve its gates | Calibration directs the frozen pair to the blind comparison. §4 retains guide, recipe and operator checks. |

The FRONTDOOR.md shell block emitted one baseline pattern alert. Running its
grep with filenames only on 5bb6a5d and 09376f8 matched the same unchanged
`tools/asset-gen-spike/node/nano-banana.mjs` line 934. Its C4 mask-edit
test label contains the matched substring. This is a false positive.

After final review round 1, repeated the ballot walkthrough above using
the amended prompts and position keys, holding all other inputs constant.
The original prompts allowed native dimensions to stand in for inspection
and left label reassignment implicit. The revised instructions reject each
omission independently. Skill quick_validate.py passed again.

## Round 2 controls on the amended instructions

Repeated the manual walkthrough and skill validation (valid). These are
hypothetical votes, with separate sessions, full size confirmation and regional
evidence unless stated.

- Direct calibration. Expected preference without standalone critiques.
  In §3 the frozen Satori pair goes to Blind comparison after §§1–2.
  With B then A mapping to the candidate, B/A from each judge covers all
  four ballots. The direct coverage rule admits that preference with zero
  critiques and returns to step 4. Missing a required size still fails.
- Both views, desktop alone changed. Expected desktop preference and mobile
  unchanged. With complete critiques by both judges for both iterations,
  four consistent desktop ballots cover only the desktop rows. The pixel-identical
  mobile pair gets the regression recheck and no ballot. The reconciliation
  rule accounts for both. Omitting a required desktop size makes desktop
  inconclusive while preserving the mobile finding.
