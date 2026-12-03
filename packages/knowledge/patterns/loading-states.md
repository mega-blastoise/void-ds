---
id: loading-states
title: Loading states
intent: Match the loading indicator to the size of the wait and the size of the area waiting.
components: [Button, Spinner, Progress, Card, Text]
rules: []
demo: patterns/LoadingStates
variants: [react, html]
gaps: [No Skeleton component; use Spinner in regions until one exists.]
order: 5
---

## Recipe

```demo
patterns/LoadingStates
```

## Guidance

| Wait | Use |
|---|---|
| An action the user just triggered | `Button loading`: it keeps its width and blocks double-submit |
| A region fetching data | `Spinner` with visible text, or a `label` when there's no text |
| A task with a known end (upload, import) | `ProgressField` with value text and a time hint |
| An unknown end that takes longer | `Progress value={null}` (indeterminate) plus text |
