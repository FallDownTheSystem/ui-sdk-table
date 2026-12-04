# Table layout

Walk the rows and cells of a table as data, to render them with parts of your own.

The reference `Table` is one renderer of the table. To write your own, for markup it does not give or a framework it does not have, read the plan that it reads: `tableLayout(api)` from `@ui-sdk-table/core` says which rows and cells there are, where each sits in the grid and which props its part takes. Each adapter's `/reference` code is built on it.

```vue title="plan.vue"
<script setup lang="ts">
import { usePart, usePrimitive } from '@ui-sdk/vue/primitive'
import { structureSnapshot, table, tableLayout, type ColumnDef } from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRow,
} from '@ui-sdk-table/vue'
import { computed, defineComponent, onBeforeUnmount, shallowRef } from 'vue'

type Fruit = { id: string; name: string; price: number }

const fruit: Fruit[] = [
	{ id: 'apples', name: 'Apples', price: 2.4 },
	{ id: 'cherries', name: 'Cherries', price: 9.5 },
	{ id: 'figs', name: 'Figs', price: 6.8 },
	{ id: 'pears', name: 'Pears', price: 3.1 },
	{ id: 'plums', name: 'Plums', price: 4.25 },
]

const columns: ColumnDef[] = [
	{ id: 'name', header: 'Fruit', sortable: true },
	{ id: 'price', header: 'Price per kg', format: 'decimal', sortable: true },
]

// The renderer owns the primitive, so it has the api that `tableLayout` reads.
const handle = usePrimitive(table, () => ({ rows: fruit, columns }))
const api = handle.api
const Root = defineComponent({
	inheritAttrs: false,
	setup: () => usePart(handle, 'root', undefined, undefined, 'table'),
})

// A new array only when the rows or the columns changed: a sort, not a focus move.
const snapshot = structureSnapshot(handle.instance)
const structure = shallowRef(snapshot())
onBeforeUnmount(handle.instance.subscribe(() => (structure.value = snapshot())))
const layout = computed(() => {
	void structure.value
	return tableLayout(api)
})
</script>

<template>
	<Root aria-label="Fruit prices">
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
					<button type="button" @click="api.toggleSort(cell.column.id, { event: $event })">
						{{ cell.column.header }}
					</button>
				</TableHeaderCell>
			</TableHeaderRow>
		</TableHead>
		<TableBody>
			<!-- This table has no groups, detail rows or row window: each body row is a data row. -->
			<template v-for="row in layout.body" :key="row.key">
				<TableRow v-if="row.kind === 'row'" :value="row.value" :index="row.index">
					<TableCell
						v-for="cell in row.cells"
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
</template>
```

Press Price per kg: the rows sort by price, because the renderer reads the plan again when the rows change. Press it again to sort the other way.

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

The Vue `Table` also exposes `api` through a template ref (`tableRef.value.api`). It is typed as `TableController`; at run time it is the api of the primitive.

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

```vue title="kinds.vue"
<script setup lang="ts">
import { tableLayout, type TableApi, type TableLayout } from '@ui-sdk-table/core'
import { Table, type ColumnDef, type TableController } from '@ui-sdk-table/vue'
import { onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue'

type Sale = { id: string; region: string; rep: string; amount: number }

const sales: Sale[] = [
	{ id: 's1', region: 'North', rep: 'Ada Lindqvist', amount: 12400 },
	{ id: 's2', region: 'North', rep: 'Leo Brandt', amount: 5300 },
	{ id: 's3', region: 'South', rep: 'Tomas Reyes', amount: 18750 },
	{ id: 's4', region: 'South', rep: 'Maya Okafor', amount: 9100 },
]

const columns: ColumnDef<Sale>[] = [
	{ id: 'region', header: 'Region' },
	{ id: 'rep', header: 'Rep' },
	{ id: 'amount', header: 'Amount', format: 'integer', aggregate: 'sum' },
]

const grid = useTemplateRef<{ api: TableController }>('grid')
const layout = shallowRef<TableLayout>()
let api: TableApi | undefined
let stop = () => {}
onMounted(() => {
	// At run time the exposed api is the api of the primitive, which `tableLayout` takes.
	api = grid.value?.api as unknown as TableApi
	layout.value = tableLayout(api)
	stop = api.subscribe(() => (layout.value = tableLayout(api!)))
})
onBeforeUnmount(() => stop())
</script>

<template>
	<Table
		ref="grid"
		:rows="sales"
		:columns="columns"
		:group-by="['region']"
		:default-expanded="['group/region=North', 'group/region=South']"
		:default-column-visibility="{ region: false }"
		locale="en-US"
		aria-label="Sales by region"
	/>
	<button type="button" @click="api?.collapseAll()">Close all</button>
	<ol v-if="layout" data-testid="plan">
		<li
			v-for="row in [...layout.head, ...layout.body, ...(layout.foot ? [layout.foot] : [])]"
			:key="row.kind + row.key"
		>
			<code>{{ row.kind }}</code> {{ row.key
			}}<template v-if="'index' in row">, index {{ row.index }}</template>
		</li>
	</ol>
</template>
```

Press North to close its group, then press Close all: the list of rows under the table follows, with the kind, key and index that the plan gives each row.

## The row window

With `rowWindow`, the body holds the rows pinned to the top, the rows near the scroll frame with spacer rows between them, and the rows pinned to the bottom. Render a spacer as a `spacer` part with its `value` and `size`. The part sets `--table-spacer-size` to the height of the rows it stands for; your CSS gives it that height:

```css
[data-slot='table-spacer'] {
	block-size: var(--table-spacer-size);
}
```

The frame of the window needs a height of its own and `overflow: auto`, as on [Row window](./row-window.md).

```vue title="window.vue"
<script setup lang="ts">
import { tableLayout, type TableApi } from '@ui-sdk-table/core'
import { Table, type ColumnDef, type TableController } from '@ui-sdk-table/vue'
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

type Order = { id: string; customer: string; total: number }

const CUSTOMERS = ['Ada', 'Ben', 'Cleo', 'Dan', 'Eva', 'Finn', 'Gil', 'Hana']
const orders: Order[] = Array.from({ length: 500 }, (_, i) => ({
	id: `o${i + 1}`,
	customer: CUSTOMERS[i % CUSTOMERS.length] ?? '',
	total: 20 + ((i * 37) % 180),
}))

const columns: ColumnDef<Order>[] = [
	{ id: 'id', header: 'Order' },
	{ id: 'customer', header: 'Customer' },
	{ id: 'total', header: 'Total', format: 'decimal' },
]

const grid = useTemplateRef<{ api: TableController }>('grid')
const planned = ref('')
let stop = () => {}
onMounted(() => {
	// At run time the exposed api is the api of the primitive, which `tableLayout` takes.
	const api = grid.value?.api as unknown as TableApi
	const read = () => {
		const body = tableLayout(api).body
		const rows = body.filter((row) => row.kind === 'row').length
		const spacers = body.flatMap((row) => (row.kind === 'spacer' ? [`${row.size}px`] : []))
		planned.value = `${rows} of 500 rows in the plan, spacers: ${spacers.join(', ') || 'none'}`
	}
	read()
	stop = api.subscribe(read)
})
onBeforeUnmount(() => stop())
</script>

<template>
	<div class="frame">
		<Table
			ref="grid"
			:rows="orders"
			:columns="columns"
			:row-height="32"
			row-window
			aria-label="Orders"
		/>
	</div>
	<p data-testid="planned">{{ planned }}</p>
</template>

<style scoped>
.frame {
	block-size: 240px;
	overflow: auto;
}
:deep([data-slot='table-spacer']) {
	block-size: var(--table-spacer-size);
}
</style>
```

Scroll the list of 500 orders: the line under it counts the rows in the plan, which stays at a few dozen of the 500, and shows the size of each spacer in pixels.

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

```vue title="renders.vue"
<script setup lang="ts">
import { usePart, usePrimitive } from '@ui-sdk/vue/primitive'
import { structureSnapshot, table, tableLayout, type ColumnDef } from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRow,
} from '@ui-sdk-table/vue'
import { computed, defineComponent, onBeforeUnmount, shallowRef } from 'vue'

type Book = { id: string; title: string; year: number }

const books: Book[] = [
	{ id: 'b1', title: 'Middlemarch', year: 1871 },
	{ id: 'b2', title: 'Beloved', year: 1987 },
	{ id: 'b3', title: 'Dune', year: 1965 },
	{ id: 'b4', title: 'Emma', year: 1815 },
	{ id: 'b5', title: 'Kindred', year: 1979 },
]

const columns: ColumnDef[] = [
	{ id: 'title', header: 'Title' },
	{ id: 'year', header: 'Year' },
]

const handle = usePrimitive(table, () => ({ rows: books, columns }))
const api = handle.api
const Root = defineComponent({
	inheritAttrs: false,
	setup: () => usePart(handle, 'root', undefined, undefined, 'table'),
})

const snapshot = structureSnapshot(handle.instance)
const structure = shallowRef(snapshot())
onBeforeUnmount(handle.instance.subscribe(() => (structure.value = snapshot())))
// Counts each plan: a focus move gives the same snapshot and makes none.
let plans = 0
const plan = computed(() => {
	void structure.value
	return { layout: tableLayout(api), count: ++plans }
})
</script>

<template>
	<Root aria-label="Books">
		<TableHead>
			<TableHeaderRow
				v-for="row in plan.layout.head"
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
			<template v-for="row in plan.layout.body" :key="row.key">
				<TableRow v-if="row.kind === 'row'" :value="row.value" :index="row.index">
					<TableCell
						v-for="cell in row.cells"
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
	<button type="button" @click="api.sortBy('title')">Sort by name</button>
	<p data-testid="plans">Plans made: {{ plan.count }}</p>
</template>

<style scoped>
:deep([data-active]) {
	outline: 2px solid royalblue;
}
</style>
```

Press a few cells and move with the arrow keys: the count of plans stays. Press Sort by name: the count goes up by one.

## Examples

### Grouped sales with totals

A renderer of its own for group rows: the label cell of a group spans the first columns and the totals sit under their columns, all from the plan.

```vue title="groups.vue"
<script setup lang="ts">
import { usePart, usePrimitive } from '@ui-sdk/vue/primitive'
import {
	footProps,
	groupProps,
	groupTotalProps,
	structureSnapshot,
	table,
	tableLayout,
	type ColumnDef,
} from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableFoot,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TablePlainRow,
	TableRow,
} from '@ui-sdk-table/vue'
import { computed, defineComponent, onBeforeUnmount, shallowRef } from 'vue'

type Sale = { id: string; region: string; rep: string; amount: number }

const sales: Sale[] = [
	{ id: 's1', region: 'North', rep: 'Ada Lindqvist', amount: 12400 },
	{ id: 's2', region: 'North', rep: 'Leo Brandt', amount: 5300 },
	{ id: 's3', region: 'South', rep: 'Tomas Reyes', amount: 18750 },
	{ id: 's4', region: 'South', rep: 'Maya Okafor', amount: 9100 },
	{ id: 's5', region: 'South', rep: 'Nina Sato', amount: 2200 },
]

const columns: ColumnDef[] = [
	{ id: 'region', header: 'Region' },
	{ id: 'rep', header: 'Rep' },
	{ id: 'amount', header: 'Amount', format: 'integer', aggregate: 'sum' },
]

const handle = usePrimitive(table, () => ({
	rows: sales,
	columns,
	groupBy: ['region'],
	defaultExpanded: ['group/region=North', 'group/region=South'],
	defaultColumnVisibility: { region: false },
	locale: 'en-US',
}))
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
	<Root aria-label="Sales by region">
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
				<TableRow v-if="row.kind === 'group'" :value="row.value" :index="row.index">
					<template v-for="cell in row.cells" :key="cell.key">
						<!-- The label spans the columns before the first total. -->
						<TableCell
							v-if="cell.kind === 'group-label'"
							:value="cell.value"
							:row="cell.row"
							:col="cell.col"
							:colspan="cell.colspan"
						>
							<button type="button" @click="api.toggleExpanded(row.flat.id, $event)">
								{{ row.flat.expanded ? '▾' : '▸' }} {{ groupProps(api, row, cell).text }}
							</button>
						</TableCell>
						<TableCell v-else :value="cell.value" :row="cell.row" :col="cell.col">
							{{ groupTotalProps(api, row, cell).text }}
						</TableCell>
					</template>
				</TableRow>
				<TableRow v-else-if="row.kind === 'row'" :value="row.value" :index="row.index">
					<TableCell
						v-for="cell in row.cells"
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
		<TableFoot v-if="layout.foot">
			<TablePlainRow :index="layout.foot.index" footer>
				<TableCell
					v-for="cell in layout.foot.cells"
					:key="cell.key"
					:value="cell.value"
					:row="cell.row"
					:col="cell.col"
				>
					{{ footProps(api, cell).text }}
				</TableCell>
			</TablePlainRow>
		</TableFoot>
	</Root>
</template>

<style scoped>
:deep(tr[data-kind='group']) {
	background: light-dark(#f4f4f5, #262625);
	font-weight: 600;
}
</style>
```

Press South to close its group: its rows leave the plan, and the group row keeps its total of 30,050. Press it again to open it.

### Cards on a phone

The same plan, rendered as a list of cards for each data row, with the table parts for focus and roles. The plan does not care how a row looks.

```vue title="cards.vue"
<script setup lang="ts">
import { usePart, usePrimitive } from '@ui-sdk/vue/primitive'
import { structureSnapshot, table, tableLayout, type ColumnDef } from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRow,
} from '@ui-sdk-table/vue'
import { computed, defineComponent, onBeforeUnmount, shallowRef } from 'vue'

type Person = { id: string; name: string; role: string; city: string }

const people: Person[] = [
	{ id: 'p1', name: 'Mara Ilves', role: 'Designer', city: 'Tallinn' },
	{ id: 'p2', name: 'Jonas Berg', role: 'Engineer', city: 'Malmö' },
	{ id: 'p3', name: 'Aiko Mori', role: 'Researcher', city: 'Osaka' },
	{ id: 'p4', name: 'Lucas Ferreira', role: 'Engineer', city: 'Porto' },
	{ id: 'p5', name: 'Elena Russo', role: 'Manager', city: 'Turin' },
]

const columns: ColumnDef[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'role', header: 'Role', sortable: true },
	{ id: 'city', header: 'City' },
]

const handle = usePrimitive(table, () => ({ rows: people, columns }))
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
	<Root aria-label="Team" class="cards">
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
					<button
						v-if="cell.column.sortable"
						type="button"
						@click="api.toggleSort(cell.column.id, { event: $event })"
					>
						{{ cell.column.header }}
					</button>
					<template v-else>{{ cell.column.header }}</template>
				</TableHeaderCell>
			</TableHeaderRow>
		</TableHead>
		<TableBody>
			<template v-for="row in layout.body" :key="row.key">
				<!-- Each card is a row part: the grid keys move between cards. -->
				<TableRow v-if="row.kind === 'row'" :value="row.value" :index="row.index">
					<TableCell
						v-for="cell in row.cells"
						:key="cell.key"
						:value="cell.value"
						:row="cell.row"
						:col="cell.col"
					>
						<small>{{ cell.column.header }}</small>
						{{ api.text(row.node.row, cell.column, row.flat.id) }}
					</TableCell>
				</TableRow>
			</template>
		</TableBody>
	</Root>
</template>

<style scoped>
.cards,
.cards :deep(tbody) {
	display: block;
}
.cards :deep(thead tr) {
	display: flex;
	gap: 8px;
}
.cards :deep(tbody) {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
	gap: 8px;
	margin-block-start: 8px;
}
.cards :deep(tbody tr) {
	display: grid;
	padding: 8px 12px;
	border: 1px solid light-dark(#d4d4d8, #52525b);
	border-radius: 8px;
}
.cards :deep(tbody td) {
	display: block;
}
.cards :deep(small) {
	display: block;
	color: light-dark(#71717a, #a1a1aa);
}
</style>
```

Press Name to sort the people. Each card is a row part, so the arrow keys move from card to card.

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

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).
