# GH-115 smoke (docs-only, manual; no suite added)

Date: 2026-12-06. Base: 61c2dfa.

Main path (consumer entry: an agent reading `SYSTEM-INSTRUCTIONS.md` -> `SOP.md` -> `skills/higgsfield-cli/SKILL.md`):
- `rg -c` shows AS-15, AS-16 and the stop-and-touchup rule each appear once, in their canonical file only.
- `derivedFrom` is defined in `SOP.md` only; skill rows 6, 8, 9 and 10 link to AS-15, AS-16 and SOP; row 7 owns the distinct-roles pattern.
- Trap 4's upload-consent requirement is preserved (wording clarified to name `cost` and `create`) and reached from AS-16, SOP steps 3 and 7, skill step 2 and the note above the trap table.

Adjacent path (existing rail): `utils/pdda/pdda.sh run` -> no errors; no warning names a touched file; `hardcoded-paths` clean.
`releases roadmap pickup` row for GH-115 read back (rated 45/25/50/90); `releases check` clean.

Neutrality: no client, brand or private-asset names in the added text.
Verdict: pass.

Round-1 fix re-check: SOP step 3 and skill step 2 point to the step 7 preflight before any quote; trap 4 covers `cost` and `create`.
Round-2 fix re-check: SOP step 3 requires a finite positive price and step 6 requires PNG plus real alpha, matching the skill.
