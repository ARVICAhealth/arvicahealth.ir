---
name: arvica-localization
description: Implement or review Persian/English content and RTL/LTR behavior on ARVICA pages. Use for language, typography, direction, or mixed-script work; skip for locale-neutral changes.
---

# Localization
Input: approved translations/content, locales, routes, and affected screens.
1. Confirm language strategy and content source; do not treat Persian-first or bilingual as approved until confirmed.
2. Set correct `lang` and `dir` at the appropriate scope; use CSS logical properties and natural reading order.
3. Check Persian font coverage/licensing, mixed Latin terms and numerals, punctuation, dates, metadata, and localized links.
4. Inspect real Persian and English content at relevant mobile/desktop sizes; check wrapping, alignment, focus order, and overflow.
5. Report missing translations, assumptions, and actual browser evidence.
