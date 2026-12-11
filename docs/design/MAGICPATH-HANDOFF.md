# MagicPath homepage handoff

## Session
- Private personal MagicPath project: `ARVICA Health IR — Approved Homepage`
- Project ID: `482134546494664704`
- Created and opened on 2026-12-11. Sharing and public listing are disabled.
- The existing project `ARVICA — AI-native Laboratory Website` was inspected and left untouched; it has an English dark visual direction that differs from these Persian references.
- This project now contains an editable prototype and support canvases:

| Canvas | Component ID | Latest revision |
|---|---:|---:|
| Homepage — Responsive (desktop frame) | `482139923051319296` | `482146182324436992` |
| Homepage — Tablet 768 | `482147265096589312` | `482147265096589313` |
| Homepage — Mobile 390 | `482147275267784704` | `482147275267784705` |
| Character Library — ARVICA | `482149106647703552` | `482152107428954112` |
| Design System — ARVICA IR | `482149095360827392` | `482149095360827393` |
- The first homepage is a shared responsive React component; tablet/mobile canvases use the same source and CSS breakpoints.

## Reference pack
Source: user-provided `ARVICA-MagicPath-Design-Handoff.zip`.

- [Approved character hero](references/01-approved-character-hero.png): character identity, lab hub, atmosphere.
- [Two-product homepage](references/02-two-product-homepage.png): desktop hierarchy and both product areas.
- [Responsive mobile reference](references/03-responsive-mobile-reference.png): mobile stacking and hierarchy; its product labels are explicitly not authoritative.
- [Patient character crop](references/04-patient-character-reference.png), [reception character crop](references/05-reception-character-reference.png), [manager character crop](references/06-manager-character-reference.png): detail references, not isolated production assets.
- [Generated agent lineup](references/07-generated-agent-lineup.png): ImageGen reconstruction conditioned on the three character crops. It is one transparent sprite sheet used as three CSS crops, not an exact extraction or three separate source files.

## Guardrails for the session
- The attached handoff asks for reference-led reproduction, not a new concept round. Its assertion that the visual direction is approved came from the document; the founder has asked to prepare a MagicPath session, but has not separately confirmed product copy or factual claims in chat.
- Use the references for visual identity only. Keep labels and claims provisional until verified. In particular, do not claim a full LIS, NanoLab as the commercial name, live integrations, clinical advice, performance results, customer outcomes, or deployed features without evidence.
- Both products should receive equal visual weight: a laboratory digital platform and multi-role AI assistants. Confirm actual capabilities before stating them as facts.
- Treat the palette and Persian RTL direction in the handoff as design guidance, not verified brand tokens. Keep healthcare claims careful and include human review where consequential.
- No production code, deployment, public sharing, or external form submission is authorized by this handoff. The MagicPath project is private; do not invite collaborators or enable public access.
- Product, character, and design-system canvases use conceptual copy and references; confirm factual capabilities before publishing language.

## Verification evidence and limits
- MagicPath returned `completed` for all five component builds. `view_component` rendered the desktop homepage, character library, and design-system canvas; the desktop hero overlap found in the first render was corrected and re-rendered.
- The tablet/mobile component build previews returned the same 1200×600 viewport image as the desktop preview. This does not verify layout at 768px or 390px. Responsive breakpoints are in code, but need a true viewport test.
- The rendered view shows only the initial viewport, not full-page screenshots. The React role selector and mobile menu are implemented but were not clicked in a browser. No accessibility audit or runtime interaction test was completed.
- The reference PNGs remain in this repository; the generated lineup was uploaded as a component asset. No original full-page reference screenshot was uploaded to MagicPath.

## Next session
Continue the prototype in the named private project, clearly labeling conceptual content and unverified product details. Use browser/device emulation to validate the actual 1440, 768, 390 and 320px layouts and the role/menu interactions before presenting it as responsive-ready.
