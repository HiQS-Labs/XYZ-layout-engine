# GH-108 Choice B draft receipt

Status: the operator approved this exact guide hash for handoff after the holdout evaluation. The previously failed exactly-two blind clustering result remains failed. The four reserved holdout groups were consumed on the frozen draft before approval; see holdout-receipt.json and do not reuse them as unseen evidence.

The continuation used the ten selected derivation descriptions. An initial checkpoint structure inspection inadvertently displayed descriptions for two additional derivation IDs; these were not used in the guide. This exposure limits the isolation claim for this continuation. No original deck guide, source deck files or custodian/holdout material were intentionally opened. The custodian receipt was not read because its name indicates custodian material and the instruction prohibits custodian access; its claims are not verified here.

Guide SHA-256: `bfd12ffb40650b0617c7613b0cb4fadc7e9abe32c5878cdfb707c259942de76f`. Choice B is local to reference intake. Fixture colors and geometry are provisional and not reference measurements. S = 800; fixture display 64 px (8% S), body 16 px (2% S). Header > process > detail is the intended hierarchy; the fixture is an incomplete preflight probe, not an export. Rectangles represent process stages, not decoration. No artwork, effects or images were generated. Exact font, color, geometry and visual fidelity remain unknown.

Commands and observed exits:

- `node tools/intake.mjs capabilities` — 0; adapter 1.0.6.
- `node tools/intake.mjs check docs/gh108-reference-intake/fixture.json --backend satori --format png,html --craft` — 1; palette and font fidelity, connectors, and the unimplemented deck header/footer reported unsupported; craft reports ok, no pending artwork. See `preflight.json`.
- `utils/pdda/pdda.sh hardcoded-paths` — 0, no findings.
- `python3 .xyz/utils/py/releases_app.py roadmap list` — 2, overlay script absent; no ledger write.

The initial draft author did not render or evaluate holdouts. Subsequently, the local single-use recognition check was performed before operator approval of this same guide hash; see holdout-receipt.json. Preflight does not establish semantic completeness, glyph coverage, fit, accessibility or fidelity. Resolve the reported gaps before a supported render. The holdouts have been consumed and are not a sealed downstream handoff.
