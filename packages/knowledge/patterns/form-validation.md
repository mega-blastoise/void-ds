---
id: form-validation
title: Form with validation
intent: Catch input problems at submit, explain each one where it happened, and let the user fix them without losing work.
components: [Field, Input, Alert, Button, Stack]
rules: [FIELD_WIRING, ERROR_SAYS_FIX, PRIMARY_ONCE, LABEL_VERB_FIRST]
demo: patterns/FormValidation
variants: [react, html]
gaps: []
order: 1
---

## Recipe

```demo
patterns/FormValidation
```

## Guidance

- Validate **on submit**, not on every keystroke. Re-validate a field as the user corrects it.
- Each error goes in that field's `FieldError`. `Field invalid` sets `aria-invalid` and wires the message for you.
- With more than one error, add an `Alert tone="danger"` summary above the form that counts the problems.
- Errors say how to fix the problem ("Use lowercase letters, numbers and dashes"), not just that it's wrong.
- Keep exactly one primary button. Name it after the outcome ("Create project"), not "Submit".
