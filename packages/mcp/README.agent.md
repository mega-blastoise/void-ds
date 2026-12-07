# @void-ds/mcp: agent notes

- Start with `void_overview` once, then `void_search` with what you're building. Prefer a pattern (`void_pattern`) over composing from scratch.
- Read `void_component` before using a component; pass only the prop values it lists (MANIFEST_PROPS).
- Pick colours with `void_choose_token`; use `tone` on components instead of colour variables.
- Run `void_validate` on every file you write and fix each `error`.
- Then `void_preview` the screen (your brand and mode; it adds a contrasting theme). Fix every axe violation, untokened colour and runtime error, and preview again until it says Clean.
- If Void DS has no component for the job, say so and name the gap; don't re-create one from raw elements.
