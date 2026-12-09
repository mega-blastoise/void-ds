# Void DS

[![ci](https://github.com/mega-blastoise/void-ds/actions/workflows/ci.yml/badge.svg)](https://github.com/mega-blastoise/void-ds/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@void-ds/react?label=%40void-ds%2Freact)](https://www.npmjs.com/package/@void-ds/react)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

A design system for React, web components and plain HTML: design tokens, framework-free CSS, three brands in light and dark, and a contrast gate that won't let a palette ship below WCAG AA. It's written to be read by coding agents as well as people.

**📖 Documentation: [mega-blastoise.github.io/void-ds](https://mega-blastoise.github.io/void-ds/)**

## Quick start

```bash
npm install @void-ds/react @void-ds/css @void-ds/tokens react react-dom
```

```tsx
import '@void-ds/css'; // once, at the root of your app
import { Button } from '@void-ds/react';

export function App() {
  return <Button>Hello, Void</Button>;
}
```

Theming, fonts and the theme script are covered in [Installation](https://mega-blastoise.github.io/void-ds/get-started/installation/).

## Packages

| Package | What it is |
|---|---|
| [`@void-ds/tokens`](packages/tokens) | Design tokens: CSS variables for every brand and mode, typed JS, JSON |
| [`@void-ds/css`](packages/css) | Framework-free component CSS: one stylesheet styles React, elements and HTML |
| [`@void-ds/react`](packages/react) | React components on Radix primitives |
| [`@void-ds/elements`](packages/elements) | Light-DOM custom elements (`<void-button>`, `<void-tabs>`…), no framework |
| [`@void-ds/lint`](packages/lint) | ESLint plugin, Stylelint config and the rule engine behind `void-ds check` |
| [`@void-ds/agent`](packages/agent) | The `void-ds` CLI: set up coding agents, check code, report and migrate |
| [`@void-ds/mcp`](packages/mcp) | A local MCP server that gives coding agents components, patterns, rules and previews |
| [`@void-ds/prev`](packages/prev) | Void DS fragments for `@bundt/prev` generative UI |

All packages release together at one version.

## Using it with coding agents

```bash
npx void-ds init
```

That sets up Claude Code, Codex or Cursor with Void DS's rules, MCP server and skills. See [Working with agents](https://mega-blastoise.github.io/void-ds/get-started/agents/).

## Developing

Requires [Bun](https://bun.sh) 1.3.14 or later.

```bash
bun install
bun run build      # every package, then the Storybooks
bun run test
bun run check      # tokens, manifest, generated docs and Void's own rules
bun run docs:dev   # the docs site, locally
```

Every change to a published package needs a changeset (`bunx changeset`). Conventions for people and agents working in this repo are in [AGENTS.md](AGENTS.md).

## License

[MIT](LICENSE)
