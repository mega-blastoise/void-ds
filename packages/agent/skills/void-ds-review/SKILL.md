---
name: void-ds-review
description: Review a diff or pull request for Void DS compliance in an app that uses Void DS. Use when asked to review UI changes, before merging front-end work, or to audit a screen against the design system.
---

# Review a change against Void DS

## 1. Run the checker

```sh
npx void-ds check --changed --format json   # or: check <paths>; SARIF with --format sarif
```

Every finding has a rule ID, a line and a fix. With the MCP server, `void_validate` does the same per file, and `void_rules ids:[…]` explains a rule.

## 2. Check what the linter can't

These rules need judgement. Read the changed screens and check each:

- **PRIMARY_ONCE**: one primary `Button` per view, counting dialogs and tabs as their own views.
- **DESTRUCTIVE_CONFIRM**: irreversible actions go through `AlertDialog`; the confirm button names the action and the object ("Delete project").
- **LABEL_VERB_FIRST** and **ERROR_SAYS_FIX**: labels are verbs; errors say what happened and how to fix it.
- **IMPORT_NOT_REIMPLEMENT**: nothing rebuilds a Void component by hand (tables, dialogs, menus, tabs, buttons). Suggest the component (`void_search`).
- **USE_TONE_NOT_COLOR**: status is a `tone`, not a colour; colour is never the only signal.
- Empty, loading and error states exist for every data region (`EmptyState`, `Skeleton`, `Alert`).
- Keyboard: every interactive element is reachable and named; custom triggers use `UnstyledButton`, not a `div`.
- Theme robustness: nothing assumes one brand or mode (no colours picked to "look right" in light only).

## 3. Report

```
Blocking (must fix)
- path:line · RULE_ID · what is wrong → the fix
Suggestions
- …
Gaps
- needs Void DS doesn't meet (file them; don't block on them)
```

Cite rule IDs. Don't restate findings the author can already see from `void-ds check` output; group them by rule.
