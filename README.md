# ui-sdk-table

[![CI](https://img.shields.io/github/actions/workflow/status/FallDownTheSystem/ui-sdk-table/ci.yml?branch=master&label=CI)](https://github.com/FallDownTheSystem/ui-sdk-table/actions/workflows/ci.yml) [![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/LICENSE)

[Docs](https://ui-sdk-table.fdts.dev/) · [npm](https://www.npmjs.com/org/ui-sdk-table) · [GitHub](https://github.com/FallDownTheSystem/ui-sdk-table) · [Changelog](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/CHANGELOG.md)

A library of composable table and data grid behaviors for React, Vue, Svelte, Solid, Angular and Web Components. People use the keyboard or pointer; agents can operate the same primitive through its actions.

Start with the [UI SDK docs](https://ui-sdk.dev/docs) to learn about reusable interaction behaviors. UI SDK Table adds row and column logic, then connects it to those behaviors. It is an independent extension, not an official UI SDK or Vercel project. See [Installation](https://ui-sdk-table.fdts.dev/docs/installation) to choose an adapter.

## Packages

| Package | Version | What it is |
| --- | --- | --- |
| [`@ui-sdk-table/core`](https://www.npmjs.com/package/@ui-sdk-table/core) | [![npm](https://img.shields.io/npm/v/@ui-sdk-table/core)](https://www.npmjs.com/package/@ui-sdk-table/core) | The framework-free table primitive, its behaviors and the row helpers. |
| [`@ui-sdk-table/vue`](https://www.npmjs.com/package/@ui-sdk-table/vue) | [![npm](https://img.shields.io/npm/v/@ui-sdk-table/vue)](https://www.npmjs.com/package/@ui-sdk-table/vue) | Vue parts, slots, `v-model` and controllers. |
| [`@ui-sdk-table/react`](https://www.npmjs.com/package/@ui-sdk-table/react) | [![npm](https://img.shields.io/npm/v/@ui-sdk-table/react)](https://www.npmjs.com/package/@ui-sdk-table/react) | React parts. |
| [`@ui-sdk-table/svelte`](https://www.npmjs.com/package/@ui-sdk-table/svelte) | [![npm](https://img.shields.io/npm/v/@ui-sdk-table/svelte)](https://www.npmjs.com/package/@ui-sdk-table/svelte) | Svelte parts. |
| [`@ui-sdk-table/solid`](https://www.npmjs.com/package/@ui-sdk-table/solid) | [![npm](https://img.shields.io/npm/v/@ui-sdk-table/solid)](https://www.npmjs.com/package/@ui-sdk-table/solid) | Solid parts. |
| [`@ui-sdk-table/angular`](https://www.npmjs.com/package/@ui-sdk-table/angular) | [![npm](https://img.shields.io/npm/v/@ui-sdk-table/angular)](https://www.npmjs.com/package/@ui-sdk-table/angular) | Angular directives. |
| [`@ui-sdk-table/web`](https://www.npmjs.com/package/@ui-sdk-table/web) | [![npm](https://img.shields.io/npm/v/@ui-sdk-table/web)](https://www.npmjs.com/package/@ui-sdk-table/web) | Custom elements and a standalone browser module. |

## What it gives

The logic of a data table, and no looks:

- A real `<table>` with the roles, the keyboard and the state of a grid: sort with one or several columns, a search with a pause, column filters with facets, groups with totals under their columns, a footer with totals, tree rows, detail rows, pages, row selection, a row window for large lists, sticky and pinned rows, hidden, moved, resized and pinned columns, cell editing, cell ranges with copy and paste, rows from a server, a CSV and Excel export, and the rules of a data sheet as options (sheet keys, clear and cut, undo and redo, row numbers, a fill handle with series, a summary of the selected cells, totals whose function changes at run time, and formats of cells as data).
- Compose your app's table with the native parts. Each adapter also exposes a complete table through `/reference`. This is an example implementation to inspect or adapt, not a finished product or the recommended default.
- Plain data for the controls around a table: `getView`, `getFacets`, `getTotals`, `subscribe`.

The styled table is the work of the consumer. The library renders elements with `data-slot`, `data-*` and `aria-*` attributes and a few CSS variables, and a consumer gives them the looks and the controls of its own design system: a toolbar, a search field, filter controls, a column menu, the pages. The pages [Styling](https://ui-sdk-table.fdts.dev/docs/guides/styling) and [A styled table for an app](https://ui-sdk-table.fdts.dev/docs/guides/styled-table) of the docs say what a styled table builds on.

## Layout

| Folder | What it is |
| --- | --- |
| `packages/core` | Framework-free: the table primitive, behaviors and pure row helpers. Depends on `@ui-sdk/core` only. |
| `packages/vue` | Vue parts for the primitive: slots, `v-model`, controllers. |
| `packages/react`, `packages/svelte`, `packages/solid`, `packages/angular` | Native table parts for each framework, built with its UI SDK renderer. |
| `packages/web` | Custom elements and a standalone browser module. |
| `apps/docs` | The docs site: the pages of the docs, the sink page, test pages with plain CSS, the benchmark page and browser tests. |
| `docs/proof` | A frozen copy of the feasibility proof for UI SDK behaviors on a real `<table>`. |

## Docs

The docs live at <https://ui-sdk-table.fdts.dev/>. Cloudflare builds pushes to `master` with `pnpm docs:build` from the repository root. It deploys the site and both standalone Web Components modules using `apps/docs/wrangler.jsonc`. Publishing docs does not publish an npm version.

Run `vp run dev` to preview the site locally. The guide sources are in `apps/docs/src/docs/pages`, and the examples are in `apps/docs/src/docs/examples` and `apps/docs/src/docs/framework-examples`. Run `pnpm docs:write` to update the Markdown and `llms.txt` files shipped with the adapters.

To add a page:

1. Write `apps/docs/src/docs/pages/<id>.md`: `# Title`, an empty line, one sentence that says what the page is for, then the text.
2. Add the id to a group in `apps/docs/src/docs/nav.ts`.
3. For an example, write `apps/docs/src/docs/examples/<id>/<name>.vue` with its own data, and put `<Example name="<id>/<name>" caption="What to try." />` on a line of its own in the page.
4. Run `pnpm docs:write`, then `vp test`.

## Skill

`skills/ui-sdk-table` is the skill for a project that builds tables with the library: when to use the table, the order of the work, the rules that are easy to break, and which page of the docs to read. It goes with the `ui-sdk` skill of UI SDK. A project adds it with `npx skills@latest add FallDownTheSystem/ui-sdk-table --skill ui-sdk-table`.

## Sink page

The sink page (`/sink`) shows many small tables in a grid of tiles. Each tile is one working table that shows one thing the library does, such as "Sort by two columns." or "Totals under their columns.", and under it stand the names of the library that its code uses. Press a name to see every tile that uses it; the address keeps the choice (`?uses=sort,multiSort&mode=all`), and `?only=edit` or `?only=edit-price` shows one group or one tile.

The page is also the proof that a consumer can style the table: its one table style in `apps/docs/src/sink.css` is written against `data-slot`, `data-*` and `aria-*` attributes only, and works on seven tones.

To add a tile:

1. Write the demo as `apps/docs/src/sink/tiles/<group>/<Name>.vue`: one `Table` with an `aria-label`, in a `<div class="demo">` with a `<div class="sink-frame">` around the table. Controls beside the table are UI SDK components.
2. Add its copy to `apps/docs/src/sink/tiles/<group>.ts`: the id (`edit-price` for `edit/EditPrice.vue`), a title of one to four words with a period, a blurb of one sentence, a size and a tone.
3. Run `vp test`. The names under the tile are read from its code, and the test holds them against the library.

## Versions and contributing

[Versions and stability](https://ui-sdk-table.fdts.dev/docs/guides/versioning) explains what a new version can change. [CONTRIBUTING.md](./CONTRIBUTING.md) explains how to report a problem and send a change.

## Commands

```bash
vp install        # install dependencies
vp run dev        # docs app on http://localhost:5180
pnpm docs:write   # write packages/vue/docs from the docs pages
vp check          # format, lint and type-aware lint
vp run type-check # vue-tsc --build
vp test           # unit tests of the packages
vp run test:e2e   # browser tests of the demo app
vp run build      # build the packages
```
