# @void-ds/prev

## 0.1.1

### Patch Changes

- 4967ba0: Fix installing from npm: 0.1.0 of `@void-ds/css`, `@void-ds/mcp`, `@void-ds/agent` and `@void-ds/prev` was published with `workspace:*` dependency ranges, which npm can't resolve. Every internal dependency now names a real version. Use 0.1.1 or later.
- Updated dependencies [4967ba0]
  - @void-ds/css@0.1.1
  - @void-ds/react@0.1.1

## 0.1.0

### Minor Changes

- 5904312: New package `@void-ds/prev`: Void DS for `@bundt/prev` frames. Ten data-bound fragments built from `@void-ds/react` (data table, stat group, detail card, record form, list, activity feed, alert banner, empty state, tabs panel, article) with defaulted Zod props and validated data, a Void layout map (`VoidFrame`, `frame.css`), frame theming (`voidFragments({ brand, mode, css })`, `renderVoidFrame`), shell states, and a fragment catalog (`fragments.json`). `@void-ds/mcp`: `void_preview` renders prev compositions (`prev` input), and `void://catalog` lists the fragments.

### Patch Changes

- 72b13fc: Ship an MIT LICENSE in every package and add `repository`, `homepage` and `bugs` fields. Docs links (lint rule help, SARIF, CLI help, schema `$id`s) now point at https://mega-blastoise.github.io/void-ds/. All `@void-ds/*` packages now release at one shared version.
- Updated dependencies [4e6fd20]
- Updated dependencies [2e09693]
- Updated dependencies [714e010]
- Updated dependencies [b9fbf04]
- Updated dependencies [6a16c0a]
- Updated dependencies [e6ffd32]
- Updated dependencies [209a4ed]
- Updated dependencies [dff2b93]
- Updated dependencies [72b13fc]
- Updated dependencies [0d592e3]
- Updated dependencies [26596eb]
  - @void-ds/react@0.1.0
  - @void-ds/css@0.1.0
