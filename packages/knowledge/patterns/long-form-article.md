---
id: long-form-article
title: Long-form article
intent: Present long reading content comfortably, with the brand's reading measure and rhythm.
components: [Container, Eyebrow, Heading, Avatar, Text, Prose]
rules: [THEME_VIA_ATTRIBUTES]
demo: patterns/LongFormArticle
variants: [react, html]
gaps: []
order: 12
---

## Recipe

```demo
patterns/LongFormArticle
```

## Guidance

- Wrap rendered Markdown or CMS HTML in `Prose`. Don't style headings and paragraphs by hand.
- Use the **Editorial** brand for reading surfaces (`<ThemeScope brand="editorial">`): serif display and body, a roomier measure.
- Metadata (reading time, author, date) goes above the title as an `Eyebrow`, and below it with an `Avatar`.
