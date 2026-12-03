---
id: error-page
title: Error page
intent: Explain what went wrong in plain words and give a way forward.
components: [Container, Eyebrow, Heading, Text, Button]
rules: [ERROR_SAYS_FIX, PRIMARY_ONCE]
demo: patterns/ErrorPage
variants: [react, html]
gaps: []
order: 6
---

## Recipe

```demo
patterns/ErrorPage
```

## Guidance

- The status code goes in the eyebrow. The heading says what it means for the user.
- Offer the most likely next step as the primary action, and support as the secondary.
- Never show stack traces or internal IDs. Log them instead.
