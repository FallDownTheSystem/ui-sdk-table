---
name: ui-sdk-table
description: Builds accessible data grids and editable sheets with ui-sdk-table in React, Vue, Svelte, Solid, Angular and native Web Components, including standalone HTML. Use when a project has a ui-sdk-table adapter or needs a sortable, filterable, selectable or editable UI SDK table. Covers composing native parts, learning from the opt-in reference Table, and testing keyboard, focus and agent access.
---

# Build with ui-sdk-table

For a short, static list of facts, use a plain HTML table. For an interactive grid, build the table your app needs from its framework’s **parts**. If the app already has a table built from them, use or extend that component first.

## Choose the adapter before reading docs

Look in the **target app** (not just the workspace root): check its `package.json` dependencies, framework config and the files around the table. JSX alone does not distinguish React from Solid. Prefer the adapter already used there; if the framework and the installed adapter disagree, or the target is ambiguous, ask rather than adding a second renderer.

| App | Parts entry | Compose and connect |
| --- | --- | --- |
| React / Next.js (`react`, `react-dom`) | `@ui-sdk-table/react` | JSX under `TableRoot`; `TableBody` child function; `selected` + `onSelectedChange`. |
| Vue / Nuxt (`.vue`) | `@ui-sdk-table/vue` | Compose `TableRoot`, head, body, rows and cells in the template. The complete Vue `Table` is **not** the parts root. |
| Svelte / SvelteKit (`.svelte`) | `@ui-sdk-table/svelte` | `TableRoot`, a `TableBody` children snippet, keyed `{#each}` and `bind:selected`. |
| Solid (`solid-js`, Solid JSX compiler) | `@ui-sdk-table/solid` | JSX under `TableRoot`, a keyed `For` over the body model; keep signal and index reads reactive. |
| Angular (`@angular/core`) | `@ui-sdk-table/angular` | Directives on your own elements: `uiTable` on the `table`, `@for` over `table.body().rows`, `[(selected)]` with a signal, `(before…Change)` to refuse. |
| Custom elements / DOM in a bundled app | `@ui-sdk-table/web` | Call `defineTableElements()` on the client; supply `ui-table` and its child tags. Use properties for data and DOM events for changes. |

**Installed project:** read `node_modules/@ui-sdk-table/<adapter>/docs/llms.txt` in that app first (`<adapter>` is `react`, `vue`, `svelte`, `solid`, `angular` or `web`); follow its local framework guide. For imports, native parts, events and types, follow the **API reference** link in that index. For example, the Web package ships `docs/api-web-components.md`; it does not use Vue’s prop or event list. Open `docs/examples.md` in the same adapter for native source by topic. Choose the parts example for custom markup or a feature example for one behavior. Keep imports from `/reference` explicit when studying the complete table. For Vue parts, read `docs/table-components.md` in the **Vue adapter**. For controls beside the grid, use the `ui-sdk` skill and the matching `node_modules/@ui-sdk/<adapter>/docs/llms.txt`. Do not install or read another adapter to find instructions. If the selected adapter is missing, add only that adapter using the app’s package manager and satisfy its declared peers. For older releases, check the installed `package.json` exports and types before relying on a documented entry.

For skill installation or discovery, point the developer to `docs/skills.md` in the installed adapter. A skill helps an agent write the app; to connect an agent to a running table, follow the connection guide linked there. For an agent in a terminal that must use a table open in a browser, read `docs/webmcp.md`.

**Standalone HTML, no bundler:** read the [Web Components guide](https://ui-sdk-table.fdts.dev/docs/frameworks/web-components.md). Serve the table project’s standalone `table.js` as a module (copy `dist/table.js` from `@ui-sdk-table/web` to pin the version). It registers the table parts; do not also call `defineTableElements()` or write npm imports in that HTML. UI SDK’s own `web.js` does **not** register these table elements. There is no Vue mount or `node_modules` lookup on the page.

## Build the app's table

1. **Start with native parts from the main entry.** Give the grid an accessible name. Compose the header, body, rows and cells. Render the current row model, not the input array when sorting, filtering or paging; key data rows by stable id, and compute grid coordinates from visible positions including headers. Keep the primitive’s ARIA, keyboard handlers and focus on the parts.
2. **Learn from a complete composition when needed.** Each adapter has an opt-in `@ui-sdk-table/<adapter>/reference` entry for its complete `Table`. Read its source and follow its imports to see how it composes headers, body rows and editors: in the installed adapter, the `sourcesContent` of the source maps in `dist`, starting at `dist/reference.js` (Svelte ships `.svelte` files in `dist/reference`), or the framework source on `docs/reference-implementation.md`. Adapt the pieces your app needs. The reference is teaching source, **not the default import or the app’s final component**. A `Table` alias in the main entry does not mean the same thing in every adapter. For example, `import { Table } from '@ui-sdk-table/react/reference'` loads the complete React example. The Web equivalent is a custom element, not a JSX component: register `ui-reference-table` with `defineReferenceTable()` from `@ui-sdk-table/web/reference`, or use the separate standalone `table-reference.js` for that example. The default `table.js` is the parts bundle.
3. **Add only requested features.** For an app-wide wrapper, filters, menus or styles, read [Build the styled table](references/styled-table.md). For edits, ranges, history or formulas, read [Build a data sheet](references/data-sheet.md). Check the chosen adapter’s own exports; Vue slots, composables and convenience presets are not portable APIs.
4. **Test the composition** with the app’s renderer and real browser: [Test a table](references/testing.md).

## Rules for every adapter

- Supply stable row ids (`getRowId` if needed) and column ids. Replace data when changing it; do not mutate caller-owned rows. Keep column definitions and callbacks stable across renders.
- Start with `default<Key>` when the table owns state. To control it, accept the proposed value into app state via the framework’s callback, binding or event. Refuse synchronously (`details.cancel()`; `$event.cancel()` of `(before…Change)` in Angular; `event.preventDefault()` on the Web root).
- Style the part’s `data-slot`, `data-*`, `aria-*` and CSS variables. Sticky cells need an opaque background and a visible focus ring. Use named UI SDK controls around the grid, not imitation ARIA widgets.
- Type-check with the target app’s actual compiler (`vue-tsc`, `svelte-check`, `ngc` or the app's TS/JSX check). Test both a visible result and a refused action; report what ran and what remains unchecked.
