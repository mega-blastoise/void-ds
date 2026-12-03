---
id: dashboard-header
title: Dashboard header
intent: Orient the user (where am I, what is this) and expose the page's one primary action.
components: [Breadcrumb, Heading, Badge, Text, Button, Grid, Card, Progress]
rules: [PRIMARY_ONCE, USE_TONE_NOT_COLOR]
demo: patterns/DashboardHeader
variants: [react, html]
gaps: []
order: 9
---

## Recipe

```demo
patterns/DashboardHeader
```

## Guidance

- The breadcrumb comes first, then the title with a status `Badge`, then one line of metadata.
- Actions sit on the right: secondary ones first, the primary last.
- Stat cards sit in a `Grid` and share one structure: label, value, trend.
