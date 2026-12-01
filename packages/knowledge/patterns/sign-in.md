---
id: sign-in
title: Sign in
intent: Get a returning user into the product with as few fields and decisions as possible.
components: [Card, Field, Input, Alert, Button, Separator, Heading, Text]
rules: [FIELD_WIRING, ERROR_SAYS_FIX, PRIMARY_ONCE]
demo: patterns/SignIn
variants: [react, html]
gaps: []
order: 8
---

## Recipe

```demo
patterns/SignIn
```

## Guidance

- Set `autoComplete` on every field (`email`, `current-password`) so password managers work.
- A failed sign-in shows one `Alert` that doesn't reveal which field was wrong.
- "Forgot password?" is a ghost neutral button or a link, never a second primary.
