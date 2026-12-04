# Owned attributes

Know which attributes of a row or cell are the table's, and drop them from what your own code passes.

The table shows its roles and its state as attributes: `role`, `tabindex`, `aria-selected`, `data-selected`, `data-active` and many more. A caller that could set them could show a row as selected that is not, or give two rows one place. `tableOwnedAttrs` from `@ui-sdk-table/core` names them, and `callerAttrs(attrs)` drops them from an object of attributes. The reference `Table` passes the answers of `rowAttrs`, `cellAttrs` and `sectionAttrs` through it; a renderer of your own can do the same.

```vue title="stock.vue"
<script setup lang="ts">
import { callerAttrs } from '@ui-sdk-table/core'
import { Table, type CellAttrsContext, type ColumnDef } from '@ui-sdk-table/vue'

type Item = { id: string; name: string; stock: number }

const items: Item[] = [
	{ id: 'i1', name: 'Desk lamp', stock: 14 },
	{ id: 'i2', name: 'Office chair', stock: 2 },
	{ id: 'i3', name: 'Monitor arm', stock: 9 },
	{ id: 'i4', name: 'Footrest', stock: 1 },
	{ id: 'i5', name: 'Cable tray', stock: 23 },
]

const columns: ColumnDef<Item>[] = [
	{ id: 'name', header: 'Item' },
	{ id: 'stock', header: 'In stock', format: 'integer' },
]

// A cell with little stock asks for a class and a label, and tries to look selected.
const lowStock = {
	class: 'low',
	'aria-label': 'Low stock',
	'aria-selected': 'true',
	'data-selected': '',
}
const cellAttrs = (context: CellAttrsContext<Item>) =>
	context.kind === 'cell' && context.column.id === 'stock' && Number(context.value) < 5
		? lowStock
		: undefined

// The table passes every answer through `callerAttrs`: these are the names that reach the cell.
const kept = Object.keys(callerAttrs(lowStock) ?? {})
</script>

<template>
	<Table :rows="items" :columns="columns" :cell-attrs="cellAttrs" aria-label="Stock of the store" />
	<p data-testid="kept">Kept: {{ kept.join(', ') }}</p>
</template>

<style scoped>
:deep(td.low) {
	color: light-dark(darkred, #f08a8a);
	font-weight: 600;
}
:deep([data-selected]) {
	outline: 2px solid royalblue;
}
</style>
```

Look at Office chair and Footrest: their stock is red, from the class that cellAttrs gave, and has no blue outline, because callerAttrs dropped aria-selected and data-selected. The line under the table lists the names that were kept.

## What it does

- **One list.** `tableOwnedAttrs` is a `ReadonlySet` of the names that belong to the table: the props of its parts, `role`, `tabindex`, and the `aria-*` and `data-*` attributes that carry its state.
- **One filter.** `callerAttrs(attrs)` gives the attributes without those names. It compares names in lower case, so `Aria-Selected` is dropped too.
- **No copy when nothing is dropped.** An object that holds no owned name comes back as it is, so most answers (a class, a `data-*` name of your own) cost nothing.
- **Names stay yours.** `aria-label` and `aria-hidden` are not on the list: they name a cell or hide it, and say nothing of its state.
- **A cut cell.** `aria-colspan` is not on the list either: the table writes it only on a cell that spans columns that the [column window](./row-window.md#a-window-over-the-columns) leaves out. `callerAttrs(attrs, true)` drops it too; the reference passes `true` for such a cell, the one that has `span` in [the layout](./table-layout.md#the-column-window).
- **Used by the reference.** `rowAttrs`, `cellAttrs` and `sectionAttrs` of the reference `Table` go through `callerAttrs` before the table spreads its own attributes, in every adapter.

## Use it

### Give attributes to the reference table

Return a class, a `data-*` name of your own or an `aria-label` from `rowAttrs` or `cellAttrs`, as [Cells and slots](./cells-and-slots.md#attributes-of-rows-and-cells) shows. Anything owned is left out without a word.

### Filter attributes in a renderer of your own

Pass the attributes that come from outside your renderer through `callerAttrs` before you spread them on a part:

```ts
import { callerAttrs } from '@ui-sdk-table/core'

const attrs = callerAttrs(themeAttrs) // undefined stays undefined
```

### Show state with the table's attributes

To style a selected row, an active cell or an edited cell, read the attributes that the table sets (`[data-selected]`, `[data-active]`, `[data-editing]`), not attributes of your own.

## Rows

`rowAttrs(context)` runs for each row the table renders, with `context.kind` and the row. A `data-*` name of your own passes, so a style can read a value of the data; a name of the table, such as `data-selected`, is dropped.

```vue title="rows.vue"
<script setup lang="ts">
import { Table, type ColumnDef, type RowAttrsContext } from '@ui-sdk-table/vue'

type Task = { id: string; title: string; state: 'todo' | 'doing' | 'done' }

const tasks: Task[] = [
	{ id: 't1', title: 'Write the brief', state: 'done' },
	{ id: 't2', title: 'Book the venue', state: 'doing' },
	{ id: 't3', title: 'Send invitations', state: 'todo' },
	{ id: 't4', title: 'Order catering', state: 'todo' },
	{ id: 't5', title: 'Print badges', state: 'done' },
]

const columns: ColumnDef<Task>[] = [
	{ id: 'title', header: 'Task' },
	{ id: 'state', header: 'State' },
]

// A `data-*` name of your own passes; `data-selected` would be dropped.
const rowAttrs = (context: RowAttrsContext<Task>) =>
	context.kind === 'row' ? { 'data-state': context.row.state } : undefined
</script>

<template>
	<Table
		:rows="tasks"
		:columns="columns"
		:row-attrs="rowAttrs"
		selection="multiple"
		aria-label="Tasks for the launch"
	/>
</template>

<style scoped>
:deep(tr[data-state='done']) {
	color: light-dark(#71717a, #a1a1aa);
	text-decoration: line-through;
}
:deep(tr[data-state='doing']) {
	background: light-dark(#fef9c3, #453817);
}
:deep(tr[data-selected]) {
	outline: 2px solid royalblue;
}
</style>
```

Done tasks are struck through and Book the venue is yellow, from data-state of rowAttrs. Press Send invitations and then Space to select it: the blue outline comes from data-selected, which only the table sets.

## Sections

`sectionAttrs` gives attributes to the `thead`, `tbody` and `tfoot` elements. A `role` there is the table's too and is dropped.

```vue title="sections.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Line = { id: string; item: string; amount: number }

const lines: Line[] = [
	{ id: 'l1', item: 'Design', amount: 1200 },
	{ id: 'l2', item: 'Development', amount: 4800 },
	{ id: 'l3', item: 'Hosting', amount: 240 },
	{ id: 'l4', item: 'Support', amount: 600 },
]

const columns: ColumnDef<Line>[] = [
	{ id: 'item', header: 'Item' },
	{ id: 'amount', header: 'Amount', format: 'integer', aggregate: 'sum' },
]

// `role` is the table's and is dropped. The classes pass.
const sectionAttrs = {
	head: { class: 'head' },
	body: { class: 'body', role: 'presentation' },
	foot: { class: 'foot' },
}
</script>

<template>
	<Table
		:rows="lines"
		:columns="columns"
		:section-attrs="sectionAttrs"
		locale="en-US"
		aria-label="Quote"
	/>
</template>

<style scoped>
:deep(thead.head) {
	background: #1e293b;
}
/* The header cells, not only the section: a cell's own color would win over one it inherits. */
:deep(thead.head th) {
	color: white;
}
:deep(tbody.body tr:nth-child(even)) {
	background: light-dark(#f1f5f9, #262625);
}
:deep(tfoot.foot) {
	font-weight: 700;
	border-block-start: 2px solid light-dark(#1e293b, #cbd5e1);
}
</style>
```

The head is dark and the body striped, from the classes of sectionAttrs. The body keeps its role rowgroup, because the role presentation of sectionAttrs was dropped.

## A renderer of your own

The parts of the table keep their own roles, `tabindex` and state attributes whatever you pass, so a renderer of your own needs `callerAttrs` for attributes that come from outside it, such as a theme or a caller of your component. Then the names are dropped in one place, as in the reference, and not left to the part.

```vue title="own.vue"
<script setup lang="ts">
import { usePart, usePrimitive } from '@ui-sdk/vue/primitive'
import {
	callerAttrs,
	structureSnapshot,
	table,
	tableLayout,
	type ColumnDef,
} from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRow,
} from '@ui-sdk-table/vue'
import { computed, defineComponent, onBeforeUnmount, shallowRef } from 'vue'

type Room = { id: string; name: string; seats: number }

const rooms: Room[] = [
	{ id: 'r1', name: 'Atlas', seats: 12 },
	{ id: 'r2', name: 'Birch', seats: 4 },
	{ id: 'r3', name: 'Cedar', seats: 8 },
	{ id: 'r4', name: 'Dune', seats: 20 },
]

const columns: ColumnDef[] = [
	{ id: 'name', header: 'Room' },
	{ id: 'seats', header: 'Seats' },
]

// Attributes that a theme of your app hands every cell: one of them is the table's.
const theme = { class: 'cell', 'data-theme': 'calm', tabindex: '0' }
const cellAttrs = callerAttrs(theme)

const handle = usePrimitive(table, () => ({ rows: rooms, columns }))
const api = handle.api
const Root = defineComponent({
	inheritAttrs: false,
	setup: () => usePart(handle, 'root', undefined, undefined, 'table'),
})
const snapshot = structureSnapshot(handle.instance)
const structure = shallowRef(snapshot())
onBeforeUnmount(handle.instance.subscribe(() => (structure.value = snapshot())))
const layout = computed(() => {
	void structure.value
	return tableLayout(api)
})
</script>

<template>
	<Root aria-label="Meeting rooms">
		<TableHead>
			<TableHeaderRow
				v-for="row in layout.head"
				:key="row.key"
				:value="row.value"
				:index="row.index"
			>
				<TableHeaderCell
					v-for="cell in row.cells"
					:key="cell.key"
					:value="cell.value"
					:row="cell.row"
					:col="cell.col"
					header
				>
					{{ cell.column.header }}
				</TableHeaderCell>
			</TableHeaderRow>
		</TableHead>
		<TableBody>
			<template v-for="row in layout.body" :key="row.key">
				<TableRow v-if="row.kind === 'row'" :value="row.value" :index="row.index">
					<!-- The answer of the theme goes through `callerAttrs` first, so `tabindex` stays the table's. -->
					<TableCell
						v-for="cell in row.cells"
						v-bind="cellAttrs"
						:key="cell.key"
						:value="cell.value"
						:row="cell.row"
						:col="cell.col"
					>
						{{ api.text(row.node.row, cell.column, row.flat.id) }}
					</TableCell>
				</TableRow>
			</template>
		</TableBody>
	</Root>
	<p data-testid="kept">Kept: {{ Object.keys(cellAttrs ?? {}).join(', ') }}</p>
</template>

<style scoped>
:deep(td.cell[data-theme='calm']) {
	color: light-dark(#1e3a8a, #a5b4fc);
}
</style>
```

Press a room and move with the arrow keys: one cell holds the tab stop at a time, because tabindex of the theme was dropped. The class and data-theme of the theme reach every cell.

## What changed

Before this version, the table owned fewer names. These names now belong to the table, and a caller can no longer set them through `rowAttrs`, `cellAttrs` or `sectionAttrs`:

- `aria-description` and `aria-errormessage`: a cell with a formula error carries the words of the error as `aria-description`, and the editor names its refusal with `aria-errormessage`.
- `aria-orientation`, `aria-valuemax`, `aria-valuemin`, `aria-valuenow` and `aria-valuetext`: the resizer of a column says its width with them.
- `data-formula`, `data-formula-column`, `data-formula-error` and `data-formulas`: the state of [formulas](./sheet-formulas.md).
- `data-pick`, `data-pick-edge` and `data-picked`: the state of the [pick mode](./formula-writer.md).

`aria-label` and `aria-hidden` stay settable. If your app set one of the new names, give the cell an `aria-label` instead of an `aria-description`, and move a `data-*` mark to a name of your own, such as `data-hint`.

## Examples

### Overdue invoices

`rowAttrs` marks overdue rows with a name of the app, and `cellAttrs` gives their due date an `aria-label` that says so, which passes.

```vue title="invoices.vue"
<script setup lang="ts">
import {
	Table,
	type CellAttrsContext,
	type ColumnDef,
	type RowAttrsContext,
} from '@ui-sdk-table/vue'

type Invoice = { id: string; client: string; due: string; amount: number; paid: boolean }

const today = '2026-12-03'

const invoices: Invoice[] = [
	{ id: 'INV-201', client: 'Northwind', due: '2026-11-20', amount: 1450, paid: true },
	{ id: 'INV-202', client: 'Contoso', due: '2026-11-28', amount: 980, paid: false },
	{ id: 'INV-203', client: 'Fabrikam', due: '2026-12-15', amount: 2300, paid: false },
	{ id: 'INV-204', client: 'Tailspin', due: '2026-11-30', amount: 640, paid: false },
	{ id: 'INV-205', client: 'Litware', due: '2026-12-20', amount: 1120, paid: false },
]

const columns: ColumnDef<Invoice>[] = [
	{ id: 'id', header: 'Invoice' },
	{ id: 'client', header: 'Client' },
	{ id: 'due', header: 'Due' },
	{ id: 'amount', header: 'Amount', format: 'integer' },
]

const overdue = (invoice: Invoice) => !invoice.paid && invoice.due < today

// The row gets a mark of the app; the due date gets a name that a screen reader reads.
const rowAttrs = (context: RowAttrsContext<Invoice>) =>
	context.kind === 'row' && overdue(context.row) ? { 'data-overdue': '' } : undefined
const cellAttrs = (context: CellAttrsContext<Invoice>) =>
	context.kind === 'cell' && context.column.id === 'due' && overdue(context.row)
		? { 'aria-label': `${context.row.due}, overdue` }
		: undefined
</script>

<template>
	<Table
		:rows="invoices"
		:columns="columns"
		:row-attrs="rowAttrs"
		:cell-attrs="cellAttrs"
		aria-label="Open invoices"
	/>
</template>

<style scoped>
:deep(tr[data-overdue]) {
	background: light-dark(#fee2e2, #4c2527);
}
:deep(tr[data-overdue] td:first-child::before) {
	content: '⚠ ';
}
</style>
```

INV-202 and INV-204 are red with a warning sign. Their Due cell has the aria-label overdue, which a screen reader reads in place of the date alone.

### Audit a theme

A list of the names that a theme sets on cells, with what `tableOwnedAttrs` says of each, and a field to check any other name with `callerAttrs`.

```vue title="audit.vue"
<script setup lang="ts">
import { callerAttrs, tableOwnedAttrs } from '@ui-sdk-table/core'
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { computed, ref } from 'vue'

type Check = { id: string; name: string }

// Names that a theme or an older version of an app may still set on cells.
const candidates = [
	'class',
	'title',
	'aria-label',
	'aria-hidden',
	'aria-description',
	'aria-valuenow',
	'aria-selected',
	'data-formula',
	'data-pick',
	'data-hint',
]
const rows = candidates.map((name) => ({ id: name, name }))
const columns: ColumnDef<Check>[] = [
	{ id: 'name', header: 'Attribute' },
	{
		id: 'verdict',
		header: 'Verdict',
		value: (row) => (tableOwnedAttrs.has(row.name) ? 'Dropped' : 'Kept'),
	},
]

const typed = ref('data-checking')
const verdict = computed(() =>
	callerAttrs({ [typed.value]: '' })?.[typed.value] === undefined ? 'Dropped' : 'Kept',
)
</script>

<template>
	<Table :rows="rows" :columns="columns" aria-label="Attributes of a theme" />
	<label>
		Check a name
		<input v-model="typed" />
	</label>
	<output data-testid="verdict">{{ verdict }}</output>
</template>
```

Read the Verdict column: aria-label, class and data-hint are kept, aria-description and data-formula are dropped. Type data-color in the field: the verdict reads Dropped.

## API reference

### Functions

| Name | What it does |
| --- | --- |
| `tableOwnedAttrs` | The names that belong to the table, as a `ReadonlySet<string>` in lower case |
| `callerAttrs(attrs)` | The attributes without those names. `undefined` gives `undefined`; an object without an owned name comes back as it is |

### Names

- **Types:** `PartAttrs`, the attributes of a part. `RowAttrsContext` and `CellAttrsContext` are the contexts of `rowAttrs` and `cellAttrs`.

`tableOwnedAttrs` and `callerAttrs` are exports of `@ui-sdk-table/core`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).
