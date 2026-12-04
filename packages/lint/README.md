# @void-ds/lint

Void DS guardrails: one rule engine for coding agents, editors and CI (SPEC-AGENTIC §5).

| Entry | What it is |
|---|---|
| `@void-ds/lint` | The check engine: `checkSource(code, file)`, `checkProject(files)`, formatters (pretty, JSON, SARIF), `applyFixes`. Used by `void-ds check` and MCP `void_validate`. |
| `@void-ds/lint/eslint` | `eslint-plugin-void`: the JSX/TS rules for apps that already run ESLint. `export default [voidPlugin.configs.recommended]` |
| `@void-ds/lint/stylelint-app` | Stylelint config for app CSS that consumes Void (raw colours, unknown tokens, private vars, ref overrides, role mismatches, raw spacing, forked component CSS). |
| `@void-ds/lint/stylelint` | Internal: the config for Void's own component CSS. |

Every finding names a **rules v2 ID** (`NO_RAW_COLOR`, `MANIFEST_PROPS`…), the same IDs as `DESIGN.md`, the docs rules page and the MCP server. JSX rules run on [oxc-parser](https://oxc.rs) (TS/TSX without a `typescript` dependency) or inside ESLint with any parser. Silence one finding with `// eslint-disable-next-line void/<rule> -- reason` (CSS: `stylelint-disable-next-line`).

Most people want the CLI: `bunx void-ds check` (`@void-ds/agent`).
