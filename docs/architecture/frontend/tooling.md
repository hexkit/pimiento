# Frontend tooling

The storefront uses the same tools as the backend packages, configured from the same shared configs: TypeScript from `@inversifyjs/foundation-typescript-config`, oxlint from `@inversifyjs/foundation-oxlint-config`, oxfmt from `@inversifyjs/foundation-oxfmt-config`, and vitest. This page lists every place the storefront differs, and why.

## Scripts

| Script | What it runs |
| --- | --- |
| `build` | `next typegen && tsc && next build`. `typegen` writes the route types `tsc` needs, then `tsc` typechecks, then Next.js bundles. |
| `lint` | `oxlint ./src` |
| `format` | `oxfmt --write ./src` |
| `start` | `next start`, with `.env` loaded by dotenvx. |
| `start:dev` | `next dev`, with `.env` loaded by dotenvx. Turbo first starts `@pimiento/backend-docker#start:dev` for Redis. Start the HTTP service too, with `pnpm start:dev` from the root. |
| `test`, `test:unit`, `test:integration`, `test:uncommitted`, `test:coverage` | vitest, as in the backend packages. |

## TypeScript

- **Imports use the source extension (`.ts`, `.tsx`), not `.js`.** Backend packages are compiled by `tsc` into Node ESM, where a relative import must name the emitted `.js` file. The storefront is bundled by Turbopack, which resolves the real file and cannot map `.js` to `.tsx`. `allowImportingTsExtensions` lets TypeScript accept the source extension. The rule stays the same in spirit: every relative import names its file, and `require-extensions/require-extensions` still checks it.
- **`tsc` typechecks, and `next build` skips its own check (`typescript.ignoreBuildErrors`).** The repository uses TypeScript 7, which ships the native compiler without the JavaScript API that `next build` calls to typecheck. The `build` script runs `tsc` first, so a type error still fails the build.
- `jsx`, `lib` (DOM), `isolatedModules` and `noEmit` are set for a bundled React app. Declarations, decorators and source maps are off because nothing is emitted.

## Lint

The storefront extends the backend's oxlint config and keeps every backend rule. It adds:

- the `react` plugin: hooks rules, keys, `button-has-type`, `no-danger`, `no-unstable-nested-components` and the other rules that catch React bugs;
- the `jsx-a11y` plugin: labels, roles, alt text, `no-autofocus`;
- the `nextjs` plugin: `no-img-element`, `no-html-link-for-pages`, `no-async-client-component` and the other Next.js rules;
- the backend's spec-file rules (vitest rules, magic numbers allowed) for `*.spec.tsx` as well as `*.spec.ts`.

It relaxes one rule, in one file:

- **`require-extensions/require-extensions` is off in `src/app/layout.tsx`.** That file must import `./globals.css`: Next.js only accepts global stylesheets imported from a layout. The rule only knows script extensions, so it asks for `.js` on a stylesheet.

Rules that only make sense for one style of React, such as `react/jsx-props-no-spreading`, `react/no-multi-comp` and the `react_perf` rules, stay off. They ban ordinary code without catching bugs.

## Format

oxfmt with the shared config, plus `sortTailwindcss` pointed at `src/app/globals.css`, so class names in `className` come out in Tailwind's order with the custom theme known.

## Tests

`vitest.config.ts` replaces the shared vitest config because the storefront needs three things the backend does not:

- the jsdom environment and the React plugin, to render components;
- `*.spec.tsx` files in the `Unit` and `Integration` projects;
- an alias that maps `server-only` to its empty module, because outside the React server build that package throws on import.

The project names and scripts stay the same, so `pnpm run test:unit` and the CI matrix work unchanged. [Component testing](../../testing/component-testing.md) describes how to test components.
