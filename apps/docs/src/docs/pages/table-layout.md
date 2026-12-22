# Table layout

Walk the rows and cells of a table as data, to render them with parts of your own.

The reference `Table` is one renderer of the table. To write your own, for markup it does not give or a framework it does not have, read the plan that it reads: `tableLayout(api)` from `@ui-sdk-table/core` says which rows and cells there are, where each sits in the grid and which props its part takes. Each adapter's `/reference` code is built on it.

<Example name="table-layout/plan" caption="Press Price per kg: the rows sort by price, because the renderer reads the plan again when the rows change. Press it again to sort the other way." />

## What it does

- **A plain plan.** `tableLayout(api)` returns `{ columns, head, body, foot }`: arrays of rows with their cells, and no elements. Your renderer loops over them with its own lists.
- **Part props included.** Each row has the `key`, `value` and `index` of its part, and each cell its `key`, `value`, `row`, `col` and spans, so the grid roles, focus and `aria-*` indexes come out right.
- **Every kind of row.** The row of letters, header rows, data rows, group rows, detail rows, the empty row and the footer each have a `kind`, so a `switch` picks the part.
- **The row window.** Rows far from the scroll frame give way to spacer rows with a `size` in pixels.
- **Cells on demand.** Data rows and group rows make their `cells` when they are first read, so a row your renderer skips costs nothing.
- **When to read again.** `structureSnapshot(instance)` gives a new array only when the rows or the columns changed, so your renderer knows when to call `tableLayout` again.

## Use it

### Get the api

`tableLayout` takes the api of a table instance. A renderer of its own creates the instance with the root of its framework, as the hero does: `usePrimitive(table, options)` of `@ui-sdk/<framework>/primitive` gives a handle with `api` and `instance`, and `usePart(handle, 'root', …)` renders the root element. Web Components get the instance in the `render` hook of a root defined with `createParts(table, { root: { render } })`.

<!-- framework:vue -->
The Vue `Table` also exposes `api` through a template ref (`tableRef.value.api`). It is typed as `TableController`; at run time it is the api of the primitive.
<!-- /framework -->

### Read the plan

```ts
import { tableLayout } from '@ui-sdk-table/core'

const layout = tableLayout(handle.api)
// layout.columns: the columns in view, in order
// layout.head:    the row of letters, if any, and the header rows
// layout.body:    the rows of the body, in order
// layout.foot:    the footer row, or undefined
```

### Render it again when the structure changes

The api is not reactive. Follow `subscribe` of the instance, and read the plan again when `structureSnapshot` gives a new array (see [Follow changes](#follow-changes)).

## Rows

Each row of the plan has a `kind` and a `key` that tells it apart from the other rows of its section. Every row but a spacer has `index`, the `index` prop of its part: its row in the grid from 0, with the row of letters and the header rows first.

| `kind` | Part | Where | What else it holds |
| --- | --- | --- | --- |
| `letters` | `header-row` | `head`, with `columnLetters` | `value`, `cells` of kind `letter` |
| `header` | `header-row` | `head` | `value`, `position` among the header rows, `cells` of kind `header` |
| `row` | `row` | `body` | `value`, `position` among the body rows, `flat`, `node`, lazy `cells` of kind `cell` |
| `group` | `row` | `body` | `value`, `position`, `flat`, `group`, `path`, lazy `cells` of kind `group-label` and `group-total` |
| `detail` | `row` | `body` | `value`, `position`, `flat`, `node`, one cell of kind `detail` |
| `spacer` | `spacer` | `body`, with `rowWindow` | `value` and `size` in pixels; no `index` |
| `empty` | `plain-row` | `body`, when no row passes | one cell of kind `empty` |
| `foot` | `plain-row` with `footer` | `foot`, when a column has a total | `cells` of kind `foot` |

`value` of a data row is its row id. `position` counts the rows of the body from 0, as `rowAttrs` does; `index` counts the grid.

## Cells

Each cell has `kind`, `key` (unique in its row, the column id for most kinds), `value` (unique in the table, the `value` prop of its part), and `row` and `col` in the grid from 0. The rest depends on the kind:

- **`header`**: `column`, `leaf` (false for a header group, which holds columns and no cells), `colspan`, `rowspan` and `pin`. Render it as a `header-cell` part with `header`.
- **`letter`**: `column`, `letter` (`undefined` for a column that leads) and `corner`.
- **`cell`**: `column` and `rowHeader`. A cell with `rowHeader` holds the number of the row and is a `header-cell` part.
- **`group-label`**: `colspan`, `covered` (the columns it spans) and `totalsInColumns`. **`group-total`**: `column`.
- **`detail`** and **`empty`**: `colspan`, the width of the table. **`foot`**: `column`.

The key of a header cell is its column, so the element stays with its column when the order changes. What goes inside a cell is yours; [Slot props](./slot-props.md) builds what each slot of the reference gets.

<Example name="table-layout/kinds" caption="Press North to close its group, then press Close all: the list of rows under the table follows, with the kind, key and index that the plan gives each row." />

## The row window

With `rowWindow`, the body holds the rows pinned to the top, the rows near the scroll frame with spacer rows between them, and the rows pinned to the bottom. Render a spacer as a `spacer` part with its `value` and `size`. The part sets `--table-spacer-size` to the height of the rows it stands for; your CSS gives it that height:

```css
[data-slot='table-spacer'] {
	block-size: var(--table-spacer-size);
}
```

The frame of the window needs a height of its own and `overflow: auto`, as on [Row window](./row-window.md).

<Example name="table-layout/window" caption="Scroll the list of 500 orders: the line under it counts the rows in the plan, which stays at a few dozen of the 500, and shows the size of each spacer in pixels." />

## The column window

With `columnWindow`, render what each row has in `parts`, not in `cells`, and the `colgroup` from `cols`, not from `columns`. `cells` and `columns` always hold every column, so a renderer that does not know the column window renders the whole table.

- **`cols`**: a `col` part for each column in the page, keyed and valued by the column id (`kind: 'column'`), and a `col-spacer` part with its `value` and `size` for each run of columns that is not rendered (`kind: 'spacer'`). A run that a header group crosses into is two spacers, split where the group ends, so the header of the group covers no column of another group. Without the column window, a `col` part for each of `columns`.
- **`parts`** of a row: its cells in the page and a cell of kind `spacer` in each gap: a `cell-spacer` part with its `key`, `value` and `size`. Without the column window, `parts` is the same array as `cells`.
- **`span`**: a cell that spans into columns that are left out has `span`, the columns of the markup it covers. Pass it to the part with `colspan`: the part writes `span` as the `colspan` of the element, and `colspan` as `aria-colspan`.

The first spacer of the last header row has the `value` `gap-0`: it marks where the columns that scroll start, as the first spacer row does for the rows. Keep it in the page, also when its `size` is 0.

## Follow changes

`structureSnapshot(instance)` returns a function. Call it from the `subscribe` of the instance: it gives the same array while each key of `tableStructureKeys` holds the same value, and a new array after one changed. A new selection, an active cell or a step of a resize give the same array, so they render no row; the parts render their own state.

`tableStructureKeys` are `revision`, `presentation`, `sort`, `filter`, `groupBy`, `page`, `expanded`, `columnVisibility`, `columnOrder`, `columnPinning`, `columnDrag`, `rowPinning`, `rowWindow`, `columnWindow` and `columnAggregates`. `referenceStructureKeys` of `@ui-sdk-table/core/reference` is the same array under its old name.

An option changes the snapshot too. So the snapshot is the one signal to plan again.

- `revision` changes with an option that changes which rows show, in what order or how many: `rows`, `columns`, `getChildren`, `searchMode`, `fuzzyThreshold`, `sortChildren`, `manualSort`, `manualFilter`, `formulas`, `manualPage`, `rowCount`, `loading`, `hasMore` and `locale`.
- `presentation` changes with any other option that is no state and no callback, such as `columnLetters`, `stickyHeader` or `messages`, and so do `columns`, `getChildren`, `formulas`, `manualPage`, `rowCount`, `loading`, `hasMore` and `locale` of the list above: they count for both.
- `getRowId` and `canGroup` change neither: each must give the same answer for the same row. `controller`, `multiSort`, `alwaysSorted`, `searchDebounce`, `history` and `facets` change neither too: only an action, a timer or a read of the view uses them, and each reads the option of the moment.

An option counts as changed when it is another value or another object, and a new function is a change: a new `getChildren` builds every row again. Pass functions and objects that stay the same from render to render.

<!-- framework:react -->
The snapshot fits `useSyncExternalStore` as it is. This is what the reference `Table` does:

```tsx
const handle = usePrimitive(table, options)
const structure = useMemo(() => structureSnapshot(handle.instance), [handle.instance])
useSyncExternalStore(handle.instance.subscribe, structure, structure)
const layout = tableLayout(handle.api)
```
<!-- /framework -->

<!-- framework:vue -->
Keep the snapshot in a `shallowRef` and read it where the plan is made. This is what the reference `Table` does:

```ts
const snapshot = structureSnapshot(handle.instance)
const structure = shallowRef(snapshot())
onBeforeUnmount(handle.instance.subscribe(() => (structure.value = snapshot())))
const layout = computed(() => {
	void structure.value
	return tableLayout(handle.api)
})
```
<!-- /framework -->

<!-- framework:svelte -->
Keep the snapshot in `$state.raw` and read it in a `$derived.by`. The reference `Table` does the same in `Content.svelte`:

```ts
const snapshot = structureSnapshot(handle.instance)
let structure = $state.raw(snapshot())
onDestroy(handle.instance.subscribe(() => (structure = snapshot())))
const layout = $derived.by(() => {
	void structure
	return tableLayout(handle.api)
})
```
<!-- /framework -->

<!-- framework:solid -->
Keep the snapshot in a signal, which compares by identity, and read it in a memo:

```ts
const snapshot = structureSnapshot(handle.instance)
const [structure, setStructure] = createSignal(snapshot())
onCleanup(handle.instance.subscribe(() => setStructure(snapshot())))
const layout = createMemo(() => {
	structure()
	return tableLayout(handle.api)
})
```
<!-- /framework -->

<!-- framework:angular -->
Find the root with `viewChild`, keep the snapshot in a signal, which compares by identity, and read it in a `computed`. The root has its inputs after the first render, so subscribe in `afterRenderEffect`:

```ts
readonly grid = viewChild.required(TableRoot)
readonly structure = signal<readonly unknown[]>([])
readonly layout = computed(() => {
	this.structure()
	return tableLayout(this.grid().handle.api)
})

constructor() {
	afterRenderEffect((onCleanup) => {
		const { instance } = this.grid().handle
		const snapshot = structureSnapshot(instance)
		const changed = () => this.structure.set(snapshot())
		onCleanup(instance.subscribe(changed))
		untracked(changed)
	})
}
```
<!-- /framework -->

<!-- framework:web-components -->
Compare the snapshot yourself in the listener and render again when it changed. The reference element does the same in `reference-dom.ts`, and batches the render in a microtask:

```ts
const read = structureSnapshot(instance)
let seen = read()
const stop = instance.subscribe(() => {
	const next = read()
	if (next !== seen) render()
	seen = next
})
```
<!-- /framework -->

<Example name="table-layout/renders" caption="Press a few cells and move with the arrow keys: the count of plans stays. Press Sort by name: the count goes up by one." />

## Examples

### Grouped sales with totals

A renderer of its own for group rows: the label cell of a group spans the first columns and the totals sit under their columns, all from the plan.

<Example name="table-layout/groups" caption="Press South to close its group: its rows leave the plan, and the group row keeps its total of 30,050. Press it again to open it." />

### Cards on a phone

The same plan, rendered as a list of cards for each data row, with the table parts for focus and roles. The plan does not care how a row looks.

<Example name="table-layout/cards" caption="Press Name to sort the people. Each card is a row part, so the arrow keys move from card to card." />

## API reference

### Functions

| Function | What it does |
| --- | --- |
| `tableLayout(api)` | The plan of the table now: `{ columns, cols, head, body, foot }` |
| `structureSnapshot(instance)` | A function that gives a new array only after a key of `tableStructureKeys` changed |
| `tableStructureKeys` | The keys of the state that decide which rows and columns the table has |

### Types

- **Plan:** `TableLayout`, `TableApi` (the api that `tableLayout` takes), `TableStructureKey`, `LayoutCol` for an entry of `cols`, `ColumnWindowPart` for a part of `api.columnParts()`.
- **Rows:** `LettersLayoutRow`, `HeaderLayoutRow`, `DataLayoutRow`, `GroupLayoutRow`, `DetailLayoutRow`, `SpacerLayoutRow`, `EmptyLayoutRow`, `FootLayoutRow`, and `BodyLayoutRow` for any row of the body.
- **Cells:** `LetterLayoutCell`, `HeaderLayoutCell`, `BodyLayoutCell`, `GroupLabelLayoutCell`, `GroupTotalLayoutCell`, `DetailLayoutCell`, `EmptyLayoutCell`, `FootLayoutCell`, and `SpacerLayoutCell` for a spacer of the column window.

Every name is an export of `@ui-sdk-table/core`. `referenceStructureKeys` stays an export of `@ui-sdk-table/core/reference`, as an alias of `tableStructureKeys`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

<AdapterReference />
