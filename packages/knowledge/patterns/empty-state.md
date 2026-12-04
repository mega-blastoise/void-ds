---
id: empty-state
title: Empty state
intent: Turn "nothing here" into the obvious next step.
components: [EmptyState, Button]
rules: [PRIMARY_ONCE, LABEL_VERB_FIRST]
demo: patterns/EmptyState
variants: [react, html]
gaps: []
order: 4
---

## Recipe

```demo
patterns/EmptyState
```

## Guidance

- Say what will appear here and why it's useful, in one sentence.
- Offer one primary action that creates the first item.
- For empty *search results*, say what was searched for and offer to clear the filters. Don't offer a create button.
- Inside a table or panel use `size="sm"`; for a whole page, `size="lg"`. `EmptyStateTitle level` keeps the heading outline right.
