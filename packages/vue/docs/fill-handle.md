# Fill handle

Let a person drag the corner of a range to fill more cells, with a series where the values have one step.

Use it in a sheet where rows repeat a value or go on with a series: weeks, days, numbers, a forecast by month. Turn it on with `fillHandle`, or with `sheet`, which also gives the fill keys.

```vue title="fill.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import {
	applyEdits,
	createTableController,
	Table,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Lesson = { id: string; week: number | null; day: string; room: string }

const columns: ColumnDef<Lesson>[] = [
	{ id: 'week', header: 'Week', format: 'integer' },
	{ id: 'day', header: 'Day' },
	{ id: 'room', header: 'Room' },
]

const rows = shallowRef<Lesson[]>([
	{ id: 'l1', week: 1, day: '2027-01-04', room: 'A1' },
	{ id: 'l2', week: 2, day: '2027-01-11', room: 'B2' },
	{ id: 'l3', week: null, day: '', room: '' },
	{ id: 'l4', week: null, day: '', room: '' },
	{ id: 'l5', week: null, day: '', room: '' },
])

const controller = createTableController()

// The first two rows are the source: numbers and days with one step go on as a series.
function fillDown() {
	controller.selectCells({ rowId: 'l1', columnId: 'week' }, { rowId: 'l5', columnId: 'room' })
	void controller.fillCells('down', 2)
}
</script>

<template>
	<div>
		<Button @click="fillDown">Fill down from two rows</Button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		sheet
		aria-label="Lessons of a course"
		@cell-edit="(edits: readonly CellEdit<Lesson>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>
```

Press Fill down from two rows: weeks 3, 4 and 5 and the days 2027-01-18, 01-25 and 02-01 follow, and the rooms repeat A1, B2. Or select a cell and drag the small square at its corner down.

## What it does

- **Dragging.** The handle sits at the end corner of the selected cells. A drag fills along the rows or along the columns, whichever the pointer went further on.
- **Series.** Two or more source lines of numbers or days with one step go on; everything else repeats in its order.
- **Preview.** While the drag runs, each cell that would be filled is marked, so a style shows the target before the release.
- **Keys.** In a sheet, Control or Command with D fills down and with R fills forward.
- **All or nothing, one step.** One refusal stops the whole fill, and a fill is one report and one step of the [history](./undo-and-redo.md).

## Use it

### Turn it on

The handle needs [cell selection](./cell-range.md) and cells that can be edited. `sheet` turns all of it on, with the keys; `fillHandle` alone gives the handle.

```ts
cellSelection: true,
editable: true,
fillHandle: true,
```

Setting `fillHandle` to `'vertical'` or `'horizontal'` keeps the handle and the keys on one axis. Set it to `false` to disable both even with `sheet`.

### Put the values into your rows

A fill is one report to the cell edit listener with the reason `fill`. `applyEdits` puts the values into your rows, as for any edit ([Editing](./cell-editing.md)).

### Show the handle

The fill handle is the part `[data-slot='table-fill-handle']`: an empty `span` inside the cell at the end corner of the selected cells.

- Place it with `position: absolute` at `inset-block-end` and `inset-inline-end` of its cell, which needs `position: relative`. The logical sides put it at the left corner from right to left.
- Give it `touch-action: none`.

```css
[data-slot='table-cell'] {
	position: relative;
}
[data-slot='table-fill-handle'] {
	position: absolute;
	inset-block-end: -4px;
	inset-inline-end: -4px;
	inline-size: 8px;
	block-size: 8px;
	background: teal;
	touch-action: none;
}
```

It is a tool for the pointer and no tab stop: the fill keys and `fillCells` do the same work. See [Fill handle part](./component-fill-handle.md).

## Draw the drag

While a drag runs, the table has `data-filling`. Each cell that would be filled has `data-fill-target` and `data-fill-edge` (`top`, `right`, `bottom`, `left`), so a line around the target is the same CSS as the line around a [range](./cell-range.md#draw-the-selection).

Near an edge of the scroll frame the table scrolls, also with a row window. Escape ends the drag and changes nothing.

```vue title="draw.vue"
<script setup lang="ts">
import { applyEdits, Table, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Reading = { id: string; day: string; north: number | null; south: number | null }

const columns: ColumnDef<Reading>[] = [
	{ id: 'day', header: 'Day', editable: false },
	{ id: 'north', header: 'North', format: 'integer' },
	{ id: 'south', header: 'South', format: 'integer' },
]

const rows = shallowRef<Reading[]>([
	{ id: 'd1', day: 'Mon', north: 40, south: 12 },
	{ id: 'd2', day: 'Tue', north: 45, south: 12 },
	{ id: 'd3', day: 'Wed', north: null, south: null },
	{ id: 'd4', day: 'Thu', north: null, south: null },
	{ id: 'd5', day: 'Fri', north: null, south: null },
])
</script>

<template>
	<div class="drawn">
		<Table
			:rows="rows"
			:columns="columns"
			cell-selection
			editable
			fill-handle
			aria-label="Meter readings"
			@cell-edit="(edits: readonly CellEdit<Reading>[]) => (rows = applyEdits(rows, edits))"
		/>
	</div>
</template>

<style scoped>
.drawn :deep([data-slot='table-cell']) {
	position: relative;
}
.drawn :deep([data-slot='table-fill-handle']) {
	position: absolute;
	inset-block-end: -4px;
	inset-inline-end: -4px;
	inline-size: 8px;
	block-size: 8px;
	background: teal;
	border: 1px solid white;
	cursor: crosshair;
	touch-action: none;
}
/* The cells that the drag would fill, with a dashed line around them. */
.drawn :deep([data-fill-target]) {
	background: color-mix(in oklab, teal 12%, Canvas);
	box-shadow:
		var(--top, 0 0 #0000), var(--right, 0 0 #0000), var(--bottom, 0 0 #0000), var(--left, 0 0 #0000);
}
.drawn :deep([data-fill-edge~='top']) {
	--top: inset 0 2px 0 teal;
}
.drawn :deep([data-fill-edge~='right']) {
	--right: inset -2px 0 0 teal;
}
.drawn :deep([data-fill-edge~='bottom']) {
	--bottom: inset 0 -2px 0 teal;
}
.drawn :deep([data-fill-edge~='left']) {
	--left: inset 2px 0 0 teal;
}
.drawn :deep([data-filling]) {
	cursor: crosshair;
}
</style>
```

Select 40 and 45 under North, then drag the teal square down to Fri: the three cells below get a tint and a teal line before you let go. Let go: they read 50, 55, 60.

## What a fill writes

- A source of one line repeats.
- A source of two or more lines goes on when it is numbers with one step (also negative, a fraction, upward and backward) or days with one step: `2028-02-22`, `2028-02-29` goes on with `2028-03-07`. Everything else repeats in its order.
- A fill along the rows passes values. A fill along the columns passes text through the `parse` of the next column.
- A cell that cannot be edited keeps its value and its place in the line.
- A fill from pinned rows into the rows of the list is refused: they are no neighbours in the data.

## Keep the fill on one axis

`fillHandle: 'vertical'` lets a fill go down and up only, and `'horizontal'` forward and back only. The keys follow: with `'vertical'`, Control+R is the browser's.

```vue title="axis.vue"
<script setup lang="ts">
import { applyEdits, Table, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Task = { id: string; task: string; owner: string; status: string }

const columns: ColumnDef<Task>[] = [
	{ id: 'task', header: 'Task' },
	{ id: 'owner', header: 'Owner' },
	{ id: 'status', header: 'Status' },
]

const rows = shallowRef<Task[]>([
	{ id: 't1', task: 'Draft the brief', owner: 'Ines', status: 'Open' },
	{ id: 't2', task: 'Book the venue', owner: '', status: '' },
	{ id: 't3', task: 'Order badges', owner: '', status: '' },
	{ id: 't4', task: 'Send invites', owner: '', status: '' },
])
</script>

<template>
	<!-- A column never takes the values of its neighbour here: the fill goes down or up only. -->
	<Table
		:rows="rows"
		:columns="columns"
		cell-selection
		editable
		fill-handle="vertical"
		aria-label="Event tasks"
		@cell-edit="(edits: readonly CellEdit<Task>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>
```

Press Ines and drag the small square to the right over Status: nothing is marked. Drag it down to Send invites: the three rows below get Ines.

## Refuse a fill whole

Each value passes the schema of its column. One refusal stops the fill before any cell changes, and the table says which column refused which text. A listener that calls `details.cancel()` refuses the whole fill too.

```vue title="refusal.vue"
<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	type CellEdit,
	type ColumnDef,
	type StandardSchemaV1,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Stock = { id: string; day: string; left: number | null }

// Any Standard Schema works: Zod, Valibot, ArkType. This one is written by hand.
const notNegative: StandardSchemaV1 = {
	'~standard': {
		version: 1,
		vendor: 'example',
		validate: (value) =>
			value === null || Number(value) >= 0
				? { value }
				: { issues: [{ message: 'Stock cannot go below zero.' }] },
	},
}

const columns: ColumnDef<Stock>[] = [
	{ id: 'day', header: 'Day', editable: false },
	{ id: 'left', header: 'Left', format: 'integer', schema: notNegative },
]

const rows = shallowRef<Stock[]>([
	{ id: 'd1', day: 'Mon', left: 3 },
	{ id: 'd2', day: 'Tue', left: 2 },
	{ id: 'd3', day: 'Wed', left: null },
	{ id: 'd4', day: 'Thu', left: null },
	{ id: 'd5', day: 'Fri', left: null },
])
const said = shallowRef('')

const controller = createTableController()

// The series 3, 2 goes on with 1, 0 and -1. The schema refuses -1, so no cell changes.
function fillTo(rowId: string) {
	controller.selectCells({ rowId: 'd1', columnId: 'left' }, { rowId, columnId: 'left' })
	try {
		void controller.fillCells('down', 2)
		said.value = 'Filled.'
	} catch (error) {
		said.value = error instanceof Error ? error.message : String(error)
	}
}
</script>

<template>
	<div role="toolbar" aria-label="Fill the stock" class="buttons">
		<button type="button" @click="fillTo('d4')">Fill to Thu</button>
		<button type="button" @click="fillTo('d5')">Fill to Fri</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		editable
		aria-label="Stock countdown"
		@cell-edit="(edits: readonly CellEdit<Stock>[]) => (rows = applyEdits(rows, edits))"
	/>
	<p v-if="said">{{ said }}</p>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
</style>
```

Press Fill to Fri: the series 3, 2 would reach -1, so no cell changes and the line gives the reason. Press Fill to Thu: Wed and Thu get 1 and 0.

## Fill from code

`controller.fillCells('down' | 'up' | 'forward' | 'back', source = 1)` fills the selected cells from their first `source` lines: `'down'` from the first row, `'up'` from the last row, `'forward'` from the first column, `'back'` from the last column. It works without the `fillHandle` option, which is about the handle and the keys. It throws for one selected line, for a wrong direction (with the valid ones), and with the reason of a refusal.

```ts
controller.selectCells({ rowId: 'p1', columnId: 'q1' }, { rowId: 'p3', columnId: 'q3' })
controller.fillCells('forward')
```

```vue title="from-code.vue"
<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	type CellEdit,
	type ColumnDef,
	type FillWay,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Plan = { id: string; item: string; q1: number | null; q2: number | null; q3: number | null }

const columns: ColumnDef<Plan>[] = [
	{ id: 'item', header: 'Item', editable: false },
	{ id: 'q1', header: 'Q1', format: 'integer' },
	{ id: 'q2', header: 'Q2', format: 'integer' },
	{ id: 'q3', header: 'Q3', format: 'integer' },
]

const rows = shallowRef<Plan[]>([
	{ id: 'p1', item: 'Hosting', q1: 300, q2: null, q3: null },
	{ id: 'p2', item: 'Support', q1: 120, q2: null, q3: null },
	{ id: 'p3', item: 'Licences', q1: null, q2: null, q3: null },
])
const said = shallowRef('')

// `fillCells` needs no fill handle: it fills the selected cells from their first line.
const controller = createTableController()

function fill(way: FillWay) {
	controller.selectCells({ rowId: 'p1', columnId: 'q1' }, { rowId: 'p3', columnId: 'q3' })
	try {
		void controller.fillCells(way)
		said.value = ''
	} catch (error) {
		said.value = error instanceof Error ? error.message : String(error)
	}
}

function fillOneRow() {
	controller.selectCells({ rowId: 'p1', columnId: 'q1' }, { rowId: 'p1', columnId: 'q3' })
	try {
		void controller.fillCells('down')
	} catch (error) {
		said.value = error instanceof Error ? error.message : String(error)
	}
}
</script>

<template>
	<div role="toolbar" aria-label="Fill" class="buttons">
		<button type="button" @click="fill('forward')">Fill forward</button>
		<button type="button" @click="fill('down')">Fill down</button>
		<button type="button" @click="fillOneRow">Fill down in one row</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		editable
		aria-label="Quarterly plan"
		@cell-edit="(edits: readonly CellEdit<Plan>[]) => (rows = applyEdits(rows, edits))"
	/>
	<p v-if="said">{{ said }}</p>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}
</style>
```

Press Fill forward: Hosting and Support repeat 300 and 120 to Q3. Press Fill down in one row: nothing changes, and the line says that one row has no cell to fill.

## Undo a fill

A fill is one step of the history. Its undo puts back the values of before, also for rows that were sorted, filtered or removed since.

## What's read out

After a fill a screen reader hears "6 cells filled.". A refusal is read out at once: "Nothing was filled. Left refuses "-1": …". The messages `cellsFilled`, `fillRefused`, `fillNowhere` (no cell under the fill can be edited) and `fillOverPinned` write your own sentences ([messages](./reference-messages.md)).

## Examples

### Growth forecast

Two months of actual numbers, and a forecast that goes on with their step. Each line has a step of its own.

```vue title="forecast.vue"
<script setup lang="ts">
import { applyEdits, Table, type CellEdit, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Line = {
	id: string
	line: string
	jan: number | null
	feb: number | null
	mar: number | null
	apr: number | null
	may: number | null
}

const months = ['jan', 'feb', 'mar', 'apr', 'may'] as const
const columns: ColumnDef<Line>[] = [
	{ id: 'line', header: 'Line', editable: false },
	...months.map((id) => ({
		id,
		header: id[0]!.toUpperCase() + id.slice(1),
		format: 'integer' as const,
	})),
]

const rows = shallowRef<Line[]>([
	{ id: 'subs', line: 'Subscribers', jan: 1200, feb: 1350, mar: null, apr: null, may: null },
	{ id: 'churn', line: 'Cancelled', jan: 40, feb: 40, mar: null, apr: null, may: null },
	{ id: 'tickets', line: 'Tickets', jan: 310, feb: 290, mar: null, apr: null, may: null },
])
</script>

<template>
	<!-- `sheet` gives the handle, Control+D and Control+R, and an undo of the fill. -->
	<Table
		:rows="rows"
		:columns="columns"
		sheet
		locale="en-US"
		aria-label="Growth forecast"
		@cell-edit="(edits: readonly CellEdit<Line>[]) => (rows = applyEdits(rows, edits))"
	/>
</template>
```

Drag from 1,200 under Jan to 290 under Feb, then drag the small square right to May: subscribers go on with 1,500, 1,650, 1,800, cancellations stay 40 and tickets go down by 20. Press Control or Command with Z: the fill is taken back in one step.

### Sprint calendar

A sprint every two weeks: the numbers and the start days go on as series, and the team repeats.

```vue title="sprints.vue"
<script setup lang="ts">
import {
	applyEdits,
	Table,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Sprint = { id: string; sprint: number | null; starts: string; team: string }

const columns: ColumnDef<Sprint>[] = [
	{ id: 'sprint', header: 'Sprint', format: 'integer' },
	{ id: 'starts', header: 'Starts' },
	{ id: 'team', header: 'Team' },
]

const rows = shallowRef<Sprint[]>([
	{ id: 's1', sprint: 14, starts: '2027-03-01', team: 'Atlas' },
	{ id: 's2', sprint: 15, starts: '2027-03-15', team: 'Atlas' },
	{ id: 's3', sprint: null, starts: '', team: '' },
	{ id: 's4', sprint: null, starts: '', team: '' },
	{ id: 's5', sprint: null, starts: '', team: '' },
	{ id: 's6', sprint: null, starts: '', team: '' },
])
const last = shallowRef('')

// A fill is one report with the reason `fill`, however many cells it gives values.
function onCellEdit(edits: readonly CellEdit<Sprint>[], details: TableEditDetails) {
	rows.value = applyEdits(rows.value, edits)
	last.value = `${details.reason}: ${edits.length} cells`
}
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		sheet
		aria-label="Sprint calendar"
		@cell-edit="onCellEdit"
	/>
	<p>Last report: {{ last || 'none yet' }}</p>
</template>
```

Drag from 14 down and across to the second Atlas, then drag the small square down to the last row: sprints 16 to 19 start every 14 days from 2027-03-29, and the line says fill: 12 cells.

## Keyboard

| Key | With `sheet` and `fillHandle` |
| --- | --- |
| Control or Command with D | Fills the selected cells down from their first row |
| Control or Command with R | Fills the selected cells forward from their first column |
| Escape during a drag | Ends the drag and changes nothing |

With one line selected the keys stay the browser's: Control+R is its reload.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `fillHandle` | The handle, and with `sheet` the fill keys. `'vertical'` or `'horizontal'` for one axis, `false` to disable both. Defaults to `sheet` |
| `onCellEdit(edits, details)` | Gets a fill with the reason `fill` |

### Methods

| Method | What it does |
| --- | --- |
| `fillCells(direction, source?)` | Fills the selected cells from their first `source` lines. Throws for one line, a wrong direction or a refusal |

### Attributes

- `data-filling` on the table during a drag.
- `data-fill-target` and `data-fill-edge` on a cell that the drag would fill.
- The part `table-fill-handle`.

### Names

- **Exports:** `fillValues`, `fillLine`, `TableFillHandle`, and the types `FillWay`, `FillDirection`, `FillDraft`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Sheet tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=sheet).
