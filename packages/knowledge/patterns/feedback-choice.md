---
id: feedback-choice
title: Toast or alert?
intent: Choose feedback that matches how long the message matters and whether the user must act.
components: [Toast, Alert, Button]
rules: [PROVIDERS_AT_ROOT, USE_TONE_NOT_COLOR]
demo: patterns/FeedbackChoice
variants: [react]
gaps: []
order: 11
---

## Recipe

```demo
patterns/FeedbackChoice
```

## Decide

| The message… | Use |
|---|---|
| Confirms something just happened ("Link copied") | `Toast` |
| Follows a reversible action | `Toast` with an **Undo** action, instead of a confirmation dialog |
| Describes a problem that persists on this page | `Alert` |
| Needs a decision before anything else can happen | `AlertDialog` |
