# Installation

Choose the table package for your framework.

Using a coding agent? [Copy the setup prompt](./introduction.md#quick-start) instead. To install by hand, choose your framework and package manager below. If behaviors and primitives are new to you, the [UI SDK docs](https://ui-sdk.dev/docs) explain how they fit together.

## Add the packages

Run the command for the framework your app uses. An unversioned package name installs the latest release by default. The adapter brings `@ui-sdk-table/core` with it.

```bash setup-install
npm install @ui-sdk-table/vue
```

The React package is `@ui-sdk-table/react`. Use `@ui-sdk-table/vue`, `@ui-sdk-table/svelte`, `@ui-sdk-table/solid`, `@ui-sdk-table/angular` or `@ui-sdk-table/web` for the other frameworks. Then build your first table in [React](./react.md), [Vue](./vue.md), [Svelte](./svelte.md), [Solid](./solid.md), [Angular](./angular.md) or [Web Components](./web-components.md).

These commands target released packages. If you use docs from an unreleased branch, use the workspace packages until the matching release reaches npm.

With npm, use `npm install` instead of `pnpm add`. For a plain HTML page without a bundler, see [Web Components](./web-components.md).

## Peer dependencies

The adapter and your app must share one compatible copy of UI SDK. npm and pnpm normally install missing peers automatically. If your project disables automatic peer installation, check the adapter’s `peerDependencies` and install the listed peers. Resolve any conflict before you continue.

## JavaScript and types

The packages ship JavaScript with type declarations (`.d.ts`). Any bundler can use them, and the compiler options of your app, strict or loose, do not reach into the library. TypeScript reads the declarations with `moduleResolution` set to `bundler`, as a Vite project has it. The Svelte package ships its components as `.svelte` files, which the Svelte plugin of your bundler compiles. The Angular package is compiled in the partial mode of a library, which the Angular CLI finishes for your version of Angular.

The code uses ES2023 built-ins, such as `toSorted`, so it runs in browsers that have them.

## Size

Each entry whole, minified and compressed with gzip, as a bundler adds it to your app. An adapter counts the code of `@ui-sdk-table/core` that it uses. UI SDK and your framework do not count: your app has them already. A bundler that drops unused exports adds less than the whole entry. The `/browser` entries of the Web package hold UI SDK too, for a page without a bundler, and count as the file ships.

| Entry | Minified | Gzip |
| --- | --- | --- |
| `@ui-sdk-table/angular` | 191.2 kB | 61.9 kB |
| `@ui-sdk-table/angular/reference` | 212.2 kB | 67.5 kB |
| `@ui-sdk-table/core` | 185.7 kB | 62.5 kB |
| `@ui-sdk-table/core/elements` | 0.3 kB | 0.2 kB |
| `@ui-sdk-table/core/reference` | 185.6 kB | 61.9 kB |
| `@ui-sdk-table/core/export` | 22.3 kB | 8.5 kB |
| `@ui-sdk-table/core/formulas` | 69.3 kB | 23.2 kB |
| `@ui-sdk-table/react` | 174.6 kB | 58.7 kB |
| `@ui-sdk-table/react/reference` | 187.1 kB | 62.5 kB |
| `@ui-sdk-table/solid` | 174.6 kB | 58.7 kB |
| `@ui-sdk-table/solid/reference` | 187.6 kB | 62.7 kB |
| `@ui-sdk-table/svelte` | 174.6 kB | 58.7 kB |
| `@ui-sdk-table/svelte/reference` | 191.4 kB | 63.7 kB |
| `@ui-sdk-table/vue` | 197.4 kB | 66.0 kB |
| `@ui-sdk-table/vue/reference` | 189.8 kB | 63.3 kB |
| `@ui-sdk-table/vue/export` | 22.3 kB | 8.5 kB |
| `@ui-sdk-table/vue/formulas` | 70.3 kB | 23.6 kB |
| `@ui-sdk-table/web` | 174.6 kB | 58.6 kB |
| `@ui-sdk-table/web/browser` | 268.1 kB | 91.7 kB |
| `@ui-sdk-table/web/reference` | 189.2 kB | 63.3 kB |
| `@ui-sdk-table/web/reference/browser` | 282.7 kB | 96.3 kB |

## Package entries

Use the adapter’s main entry to compose native parts. Its `/reference` entry provides an optional [complete composition](./reference-implementation.md). The [formula engine](./sheet-formulas.md) and [file writers](./export.md) are separate from the parts; import them only when you use them:

```ts
import { createFormulaEngine } from '@ui-sdk-table/core/formulas'

// In the download handler:
const { toCsv } = await import('@ui-sdk-table/core/export')
```

## Vue entries

See the [Vue guide](./vue.md) for Vue-specific imports.

<!-- framework:vue -->
`@ui-sdk-table/vue` exports the parts, `createTableController` and the Vue helpers. `@ui-sdk-table/vue/formulas` also exports `useFormulaBar`; `@ui-sdk-table/vue/export` re-exports the file writers. If your app already uses the name `Table`, alias the reference component:

```ts
import { Table as ReferenceTable } from '@ui-sdk-table/vue/reference'
```
<!-- /framework -->
