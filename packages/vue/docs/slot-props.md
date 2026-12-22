# Slot props

Build what each slot of a cell gets, for a renderer of your own that walks the table layout.

A cell of your own still needs its text, its format, a way to select its row or to save an edit. The `*Props` builders of `@ui-sdk-table/core` make those objects from the [table layout](./table-layout.md) and the state of the parts, the same objects that the reference `Table` hands its slots. Use them in a renderer of your own; with the reference `Table`, its slots already get them.

```vue title="picking.vue"
<script setup lang="ts">
import { usePart, usePrimitive } from '@ui-sdk/vue/primitive'
import {
	cellProps,
	structureSnapshot,
	table,
	tableLayout,
	type BodyLayoutCell,
	type ColumnDef,
	type DataLayoutRow,
	type PartState,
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

type Pick = { id: string; item: string; qty: number }

const picks: Pick[] = [
	{ id: 'p1', item: 'Desk lamp', qty: 2 },
	{ id: 'p2', item: 'Office chair', qty: 1 },
	{ id: 'p3', item: 'Monitor arm', qty: 4 },
	{ id: 'p4', item: 'Cable tray', qty: 6 },
	{ id: 'p5', item: 'Footrest', qty: 3 },
]

const columns: ColumnDef[] = [
	{ id: 'item', header: 'Item' },
	{ id: 'qty', header: 'Qty', format: 'integer' },
	{ id: 'status', header: 'Status', value: () => '' },
]

const handle = usePrimitive(table, () => ({ rows: picks, columns, selection: 'multiple' as const }))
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
const rows = computed(() =>
	layout.value.body.filter((row): row is DataLayoutRow => row.kind === 'row'),
)

// The states come from the slots of the parts, so a new selection renders the row and no other.
const slot = (
	row: DataLayoutRow,
	cell: BodyLayoutCell,
	rowState: PartState,
	cellState: PartState,
) => cellProps(api, row, cell, rowState, cellState)
</script>

<template>
	<Root aria-label="Picking list">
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
			<TableRow
				v-for="row in rows"
				:key="row.key"
				v-slot="{ state: rowState }"
				:value="row.value"
				:index="row.index"
			>
				<TableCell
					v-for="cell in row.cells"
					:key="cell.key"
					v-slot="{ state: cellState }"
					:value="cell.value"
					:row="cell.row"
					:col="cell.col"
				>
					<label v-if="cell.column.id === 'status'">
						<input
							type="checkbox"
							:checked="slot(row, cell, rowState, cellState).selected"
							@change="slot(row, cell, rowState, cellState).toggleSelected()"
						/>
						{{ slot(row, cell, rowState, cellState).selected ? 'Picked' : 'Waiting' }}
					</label>
					<template v-else>{{ slot(row, cell, rowState, cellState).text }}</template>
				</TableCell>
			</TableRow>
		</TableBody>
	</Root>
</template>

<style scoped>
/* The checkbox and its word sit on one line, centered on each other. */
label {
	display: inline-flex;
	align-items: center;
	gap: 6px;
}
:deep(tr[data-selected]) {
	background: light-dark(#e8f5e9, #1a3a2a);
}
</style>
```

Tick the box in the Office chair row: that row turns green and its status reads Picked. Tick it again: the row goes back to Waiting.

## What it does

- **One builder per slot.** `headerProps`, `letterProps`, `cellProps`, `editorProps`, `rowHeaderProps`, `detailProps`, `groupProps`, `groupTotalProps` and `footProps` each build the props of one kind of cell.
- **State as arguments.** A builder takes the state of the row part and the cell part (`PartState`) as arguments, so the reactivity of your framework decides what renders again: a new selection renders the row, a new format the cell.
- **Actions included.** The props hold functions such as `toggleSort`, `toggleSelected`, `save` and `setAggregate`, already bound to their column or row.
- **The same objects as the reference.** The reference `Table` calls these builders for its slots, so a slot of the reference and a cell of your own read the same props.
- **Plain data.** A builder renders nothing and holds no subscription; call it when a cell renders.

## Use it

### Walk the layout

Read the plan with `tableLayout(api)` and render each row and cell with its part, as [Table layout](./table-layout.md) shows.

### Pass the state of the parts

A row part and a cell part hand their state to their content: a scoped slot in Vue, a function as children in React and Solid, a `children` snippet in Svelte, the `state` signal of the directive in Angular. Pass those states to the builder:

```ts
import { cellProps } from '@ui-sdk-table/core'

// In the content of the cell part, with `rowState` of the row part and `cellState` of the cell part:
const props = cellProps(api, row, cell, rowState, cellState)
// props.text, props.selected, props.toggleSelected(event), props.format, ...
```

`PartState` holds `selected` and `expanded` for a row, and `editing`, `checking`, `error`, `fillHandle`, `format` and `formula` for a cell. A builder reads only what it needs; pass `{}` for a state you do not have.

### Show the props

Render the text, a control or anything else from the props. A control in a cell calls the function of the props. Pass the event of a press or a key, such as a `click`: the table reads Shift and the other keys from it. Call it without an event from a `change` of a checkbox, which is no press.

## Header cells

`headerProps(api, cell)` takes a header cell of the layout and gives `column`, `label`, `leaf`, `sort`, `sortIndex`, `pin`, `formula`, and the functions `toggleSort(event)` and `selectColumn(event)`. `sort` and `sortIndex` are `undefined` for a header group.

A header group holds columns and no cells. `selectColumn` of a header group throws, as `api.selectColumnCells(id)` does for the id of a group: "is a header group and holds no cells. Select the cells of one of its columns." Give a control to select only to a header with `leaf`, or catch the error. `selectColumn` also throws without `cellSelection`.

```vue title="header.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { ref } from 'vue'

type Week = { id: string; name: string; mon: number; tue: number; wed: number }

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{
		id: 'days',
		header: 'Days',
		columns: [
			{ id: 'mon', header: 'Mon', format: 'decimal', sortable: true },
			{ id: 'tue', header: 'Tue', format: 'decimal', sortable: true },
			{ id: 'wed', header: 'Wed', format: 'decimal', sortable: true },
		],
	},
]

const rows: Week[] = [
	{ id: 'w1', name: 'Ada', mon: 7.5, tue: 8, wed: 6 },
	{ id: 'w2', name: 'Ben', mon: 8, tue: 7.5, wed: 8 },
	{ id: 'w3', name: 'Cleo', mon: 6, tue: 6, wed: 7.5 },
]

const message = ref('')
// `selectColumn` throws for a header group, which holds no cells.
const select = (selectColumn: (event?: Event) => void, event: Event) => {
	try {
		selectColumn(event)
		message.value = ''
	} catch (error) {
		message.value = (error as Error).message
	}
}
</script>

<template>
	<Table :rows="rows" :columns="columns" cell-selection aria-label="Hours by day">
		<template #header="{ label, leaf, sort, toggleSort, selectColumn }">
			<button v-if="leaf" type="button" @click="toggleSort($event)">
				{{ label }} {{ sort === 'asc' ? '↑' : sort === 'desc' ? '↓' : '' }}
			</button>
			<template v-else>{{ label }}</template>
			<button type="button" :aria-label="`Select ${label}`" @click="select(selectColumn, $event)">
				▾
			</button>
		</template>
	</Table>
	<p data-testid="message">{{ message }}</p>
</template>

<style scoped>
:deep(td[data-selected]) {
	background: light-dark(#dbeafe, #223758);
}
</style>
```

Press the arrow next to Mon: the cells of Mon are selected. Press the arrow next to Days: the line under the table shows the error, because a header group holds no cells.

`letterProps(api, cell)` does the same for a cell of the row of letters: `column`, `letter`, `corner` and `selectColumn(event)`, which selects what a press on the letter selects.

## Body cells

`cellProps(api, row, cell, rowState, cellState)` takes a data row and one of its cells and gives:

- `row`, the row object of the owner, `node`, its place in the row model, and `column`.
- `value`, and `text` with the format of the cell, else of its column. `format` is the format of the cell of its own, from `cellState`.
- `selected` and `expanded` from `rowState`, `expandable`, `level` and `pinned`.
- `toggleSelected(event)` and `toggleExpanded(event)`, for a checkbox or a button in the cell.
- `formula`, with formulas: the formula of the cell as a person reads it, and its error.

For a cell with `rowHeader` (`rowNumberColumn()`), `rowHeaderProps(api, row, cell)` gives `row`, `node`, `column`, `number` (from 1, counted over the pages) and `selectRow(event)`. The cell is a `header-cell` part.

## Editors

When `cellState.editing` is true, the cell shows its editor. `editorProps(api, row, cell, cellState)` gives `value`, `text` (the plain value, without a format), `error` and `checking` from the cell state, `mode` (`replace` when a typed character opened it, else `edit`), `typed`, `formula`, `inputMode`, and `save(value, event)` and `cancel()`.

A refused value keeps the editor open, and `error` says why. `editorValue(row, cell)` is the `value` of the `editor` and `edit-error` parts of the cell, for a renderer that uses those parts.

```vue title="editor.vue"
<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Part = { id: string; name: string; qty: number }

// A refused value keeps the editor open, and the slot gets its message as `error`.
const wholeQty: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: (value) =>
			Number.isInteger(value) && Number(value) >= 0
				? { value }
				: { issues: [{ message: 'Type a whole number of 0 or more.' }] },
	},
}

const columns: ColumnDef<Part>[] = [
	{ id: 'name', header: 'Part', editable: false },
	{
		id: 'qty',
		header: 'Quantity',
		format: 'integer',
		schema: wholeQty,
	},
]

const rows = shallowRef<Part[]>([
	{ id: 'p1', name: 'Hinge', qty: 40 },
	{ id: 'p2', name: 'Bracket', qty: 12 },
	{ id: 'p3', name: 'Wood screw', qty: 250 },
	{ id: 'p4', name: 'Shelf pin', qty: 64 },
])

// The field starts with the text once and keeps what the person typed, also after a refusal.
const started = new WeakSet<HTMLInputElement>()
const start = (el: unknown, text: string | undefined) => {
	if (!(el instanceof HTMLInputElement) || started.has(el)) return
	started.add(el)
	el.value = text ?? ''
	queueMicrotask(() => el.select())
}
// `save` takes a value, not a text: the schema checks a number.
const number = (event: Event) => Number((event.target as HTMLInputElement).value)
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		editable
		aria-label="Parts in stock"
		@cell-edit="(edits: readonly CellEdit<Part>[]) => (rows = applyEdits(rows, edits))"
	>
		<!-- What the slot gets is `editorProps`: the text, the error and the way to save. -->
		<template #edit-qty="{ text, error, mode, typed, save, cancel }">
			<input
				:ref="(el) => start(el, mode === 'replace' ? typed : text)"
				aria-label="Quantity"
				:aria-invalid="error ? 'true' : undefined"
				@keydown.enter.stop.prevent="save(number($event), $event)"
				@keydown.escape.stop.prevent="cancel()"
				@keydown.stop
			/>
			<small v-if="error" class="error">{{ error }}</small>
		</template>
	</Table>
</template>

<style scoped>
.error {
	display: block;
	color: light-dark(darkred, #f08a8a);
}
</style>
```

Double-press the quantity of Bracket, type 2.5 and press Enter: the editor stays open with the reason under it. Type 15 and press Enter: the cell shows 15.

## Groups and totals

- `groupProps(api, row, cell)` takes the label cell of a group row and gives `group`, `column`, `text`, `expanded`, `level`, `totals`, `totalTexts`, `path`, `covered` and `toggleExpanded(event)`.
- `coveredTotalTexts(api, row, cell)` gives the texts of the totals of the columns that the label covers, when the totals sit under their columns. Those totals have no cell of their own, so the label must say them.
- `groupTotalProps(api, row, cell)` takes a cell of a group row under one column and gives `group`, `column`, `value`, `text`, `totals`, `aggregate`, `expanded`, `level` and `path`.
- `footProps(api, cell)` takes a cell of the footer and gives `column`, `value`, `text`, `totals`, `aggregate`, and `setAggregate(name, event)` for a picker. `null` takes the total away; `undefined` gives back the `aggregate` of the definition.

```vue title="totals.vue"
<script setup lang="ts">
import { Table, type AggregateName, type ColumnDef } from '@ui-sdk-table/vue'

type Sale = { id: string; region: string; rep: string; amount: number }

const sales: Sale[] = [
	{ id: 's1', region: 'North', rep: 'Ada Lindqvist', amount: 12400 },
	{ id: 's2', region: 'North', rep: 'Leo Brandt', amount: 5300 },
	{ id: 's3', region: 'South', rep: 'Tomas Reyes', amount: 18750 },
	{ id: 's4', region: 'South', rep: 'Maya Okafor', amount: 9100 },
	{ id: 's5', region: 'South', rep: 'Nina Sato', amount: 2200 },
]

const columns: ColumnDef<Sale>[] = [
	{ id: 'region', header: 'Region' },
	{ id: 'rep', header: 'Rep' },
	{ id: 'amount', header: 'Amount', format: 'integer', aggregate: 'sum' },
]

const choices: AggregateName[] = ['sum', 'mean', 'min', 'max', 'count']
</script>

<template>
	<Table
		:rows="sales"
		:columns="columns"
		:group-by="['region']"
		:default-expanded="['group/region=North', 'group/region=South']"
		:default-column-visibility="{ region: false }"
		locale="en-US"
		aria-label="Sales by region"
	>
		<!-- `groupProps`: the text of the group, whether it is open, and the way to open it. -->
		<template #group="{ text, expanded, toggleExpanded, group }">
			<button type="button" @click="toggleExpanded">{{ expanded ? '▾' : '▸' }} {{ text }}</button>
			({{ group.leaves.length }} reps)
		</template>
		<!-- `footProps`: the total, its function, and the way to choose another. -->
		<template #foot-amount="{ text, aggregate, setAggregate }">
			<select
				aria-label="Total of Amount"
				:value="aggregate"
				@change="setAggregate(($event.target as HTMLSelectElement).value as AggregateName)"
			>
				<option v-for="name in choices" :key="name" :value="name">{{ name }}</option>
			</select>
			{{ text }}
		</template>
	</Table>
</template>
```

Pick mean in the footer under Amount: the footer and both group rows show the average. Press South to close its group.

`detailProps(api, row)` takes a detail row and gives `row`, `node` and `toggleExpanded(event)`, which closes it.

## Examples

### Expenses with row numbers

The number of each row is a button that selects the cells of its row, from `rowHeaderProps`.

```vue title="numbers.vue"
<script setup lang="ts">
import { rowNumberColumn, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Expense = { id: string; item: string; jan: number; feb: number }

const columns: ColumnDef<Expense>[] = [
	rowNumberColumn(),
	{ id: 'item', header: 'Item' },
	{ id: 'jan', header: 'Jan', format: 'integer' },
	{ id: 'feb', header: 'Feb', format: 'integer' },
]

const rows: Expense[] = [
	{ id: 'e1', item: 'Rent', jan: 1800, feb: 1800 },
	{ id: 'e2', item: 'Power', jan: 210, feb: 185 },
	{ id: 'e3', item: 'Internet', jan: 60, feb: 60 },
	{ id: 'e4', item: 'Travel', jan: 430, feb: 120 },
	{ id: 'e5', item: 'Software', jan: 95, feb: 95 },
]
</script>

<template>
	<Table :rows="rows" :columns="columns" cell-selection aria-label="Expenses">
		<!-- `rowHeaderProps`: the number of the row, and a way to select its cells. -->
		<template #row-header="{ number, selectRow }">
			<button type="button" :aria-label="`Select row ${number}`" @click="selectRow($event)">
				{{ number }}
			</button>
		</template>
	</Table>
</template>

<style scoped>
:deep(td[data-selected]) {
	background: light-dark(#dbeafe, #223758);
}
</style>
```

Press 2: the cells of the Power row are selected. Press 4 with Shift: the rows from Power to Travel are selected.

### Orders with details

A button in the first cell opens the detail row, from `cellProps`, and the detail row closes itself, from `detailProps`.

```vue title="orders.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Order = { id: string; customer: string; total: number; items: string[] }

const orders: Order[] = [
	{ id: '1041', customer: 'Leo Martin', total: 84, items: ['Desk lamp', 'Bulb'] },
	{ id: '1042', customer: 'Ada Okafor', total: 249, items: ['Office chair'] },
	{ id: '1043', customer: 'Tomas Novak', total: 37, items: ['Cable tray', 'Clips', 'Ties'] },
	{ id: '1044', customer: 'Maya Chen', total: 120, items: ['Monitor arm'] },
]

const columns: ColumnDef<Order>[] = [
	{ id: 'id', header: 'Order' },
	{ id: 'customer', header: 'Customer' },
	{ id: 'total', header: 'Total', format: 'decimal' },
]

const hasDetail = () => true
</script>

<template>
	<Table :rows="orders" :columns="columns" :has-detail="hasDetail" aria-label="Orders">
		<!-- `cellProps`: whether the row can open, whether it is open, and the way to open it. -->
		<template #col-id="{ text, expandable, expanded, toggleExpanded }">
			<button v-if="expandable" type="button" :aria-expanded="expanded" @click="toggleExpanded">
				{{ expanded ? '▾' : '▸' }} {{ text }}
			</button>
		</template>
		<!-- `detailProps`: the row object, and the way to close the detail row. -->
		<template #detail="{ row, toggleExpanded }">
			{{ row.items.join(', ') }}
			<button type="button" @click="toggleExpanded">Close</button>
		</template>
	</Table>
</template>
```

Press 1043: its detail row lists Cable tray, Clips and Ties. Press Close in the detail row to close it.

## API reference

### Functions

| Function | What it builds |
| --- | --- |
| `headerProps(api, cell)` | The props of a header cell |
| `letterProps(api, cell)` | The props of a cell of the row of letters |
| `cellProps(api, row, cell, rowState, cellState)` | The props of a body cell |
| `editorProps(api, row, cell, cellState)` | The props of the editor of a cell |
| `editorValue(row, cell)` | The `value` of the `editor` and `edit-error` parts: the id of the cell |
| `rowHeaderProps(api, row, cell)` | The props of the number of a row |
| `detailProps(api, row)` | The props of a detail row |
| `groupProps(api, row, cell)` | The props of the label of a group row |
| `coveredTotalTexts(api, row, cell)` | The texts of the totals that the label of a group row covers |
| `groupTotalProps(api, row, cell)` | The props of a total in a group row |
| `footProps(api, cell)` | The props of a total in the footer |

### Names

- **Types:** `HeaderSlotProps`, `LetterSlotProps`, `CellSlotProps`, `EditorSlotProps`, `RowHeaderSlotProps`, `DetailSlotProps`, `GroupSlotProps`, `GroupTotalSlotProps`, `FootSlotProps`, `PartState`, `PartAttrs`.

Every name is an export of `@ui-sdk-table/core`. The slot-prop types and the [layout types](./table-layout.md#types) live there; `@ui-sdk-table/core/reference` re-exports the slot-prop types for existing code.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).
