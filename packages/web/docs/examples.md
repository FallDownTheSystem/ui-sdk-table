# Web Components examples

Start with the [Web Components parts](./web-components.md). Each link opens a complete example source file. Examples that import the adapter's `/reference` entry demonstrate the opt-in complete table. Install any packages the file imports directly, including `ui-sdk-table-core` if present.

Use a TypeScript bundler for these modules. Save the [first table](./first-table.md) as `people.ts`. Put an element with `id="people"` on the page, then call the module’s default export with that element:

```ts
import mount from './people'

const host = document.getElementById('people')
if (host) mount(host)
```

If an example returns a cleanup function, call it before you remove the host. For a standalone HTML page without npm imports, follow the [Web Components guide](./web-components.md).

## First table

- [first-table/people](./first-table.md)
- [first-table/styled](./first-table.md)

## Table components

- [table-components/parts](./table-components.md)

## Selection and keyboard

- [selection-and-keyboard/select](./selection-and-keyboard.md)

## Editing

- [cell-editing/prices](./cell-editing.md)
- [cell-editing/entry](./cell-editing.md)

## Range, copy and paste

- [range-copy-and-paste/range](./range-copy-and-paste.md)

## Fill

- [fill/fill](./fill.md)

## History

- [history/undo](./history.md)

## Column definitions

- [column-definitions/formats](./examples-column-definitions.md#formats)
- [column-definitions/layout](./examples-column-definitions.md#layout)

## Cells and slots

- [cells-and-slots/slots](./cells-and-slots.md)

## A styled table for an app

- [styled-table/toolbar](./styled-table.md)

## Styling

- [styling/sticky](./examples-styling.md#sticky)

## State and events

- [state-and-events/controlled](./state-and-events.md)

## Controller and view

- [controller-and-view/outside](./controller-and-view.md)

## Sort, filter and search

- [sort-filter-and-search/sort](./sort-filter-and-search.md)
- [sort-filter-and-search/search](./sort-filter-and-search.md)
- [sort-filter-and-search/facets](./sort-filter-and-search.md)

## Groups and totals

- [groups-and-totals/groups](./groups-and-totals.md)

## Pages and server mode

- [pages-and-server-mode/pages](./pages-and-server-mode.md)
- [pages-and-server-mode/server](./pages-and-server-mode.md)

## Rows

- [rows/tree](./rows.md)
- [rows/detail](./rows.md)
- [rows/pinned](./rows.md)
- [rows/window](./rows.md)

## Export

- [export/files](./export.md)

## The sheet options

- [sheet-options/sheet](./sheet-options.md)
- [sheet-options/totals](./sheet-options.md)

## Formats

- [formats/formats](./formats.md)

## Row numbers and letters

- [row-numbers-and-letters/letters](./row-numbers-and-letters.md)

## Formulas

- [sheet-formulas/column](./sheet-formulas.md)
- [sheet-formulas/cells](./sheet-formulas.md)

## A formula writer

- [formula-writer/writer](./examples-formula-writer.md#writer)

## An Excel file with formulas

- [excel-formulas/file](./excel-formulas.md)

## Agents

- [agents/agent](./examples-agents.md#agent)
