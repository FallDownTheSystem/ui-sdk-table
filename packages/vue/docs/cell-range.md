# Cell range

Let a person select a block of cells by dragging, or with Shift and the arrow keys.

A range is how a person points at numbers to compare, copy, sum or change at once: hours in a timesheet, amounts in a budget, a week in a schedule. Turn it on with `cellSelection`.

```vue title="range.vue"
<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	useSelectionSummary,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Week = { id: string; name: string; mon: number; tue: number; wed: number }

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name', editable: false },
	{ id: 'mon', header: 'Mon', format: 'decimal' },
	{ id: 'tue', header: 'Tue', format: 'decimal' },
	{ id: 'wed', header: 'Wed', format: 'decimal' },
]

const rows = shallowRef<Week[]>([
	{ id: 'w1', name: 'Ada', mon: 7.5, tue: 8, wed: 6 },
	{ id: 'w2', name: 'Ben', mon: 8, tue: 7.5, wed: 8 },
	{ id: 'w3', name: 'Cleo', mon: 6, tue: 6, wed: 7.5 },
])

const controller = createTableController()
// Counts once the selection rests, so a long drag counts one time.
const summary = useSelectionSummary(controller)
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		editable
		aria-label="Hours of the week"
		@cell-edit="(edits: readonly CellEdit<Week>[]) => (rows = applyEdits(rows, edits))"
	/>
	<p data-testid="summary">
		<template v-if="summary && summary.numbers > 1">
			{{ summary.numbers }} cells, sum {{ summary.texts.sum }}, average {{ summary.texts.mean }}
		</template>
		<template v-else>Select two cells or more.</template>
	</p>
</template>
```

Press 7.50 under Mon and press Shift with the right arrow twice: three cells are selected, and the line under the table gives their sum and average. Drag from Ben's Tue down to Cleo's Wed to select a block with the pointer.

## What it does

- **Dragging.** A press makes a cell the active one, and a drag selects every cell between it and the pointer. Shift with a press stretches the range to that cell.
- **Keyboard.** Shift with an arrow grows the range one cell. Shortcuts select whole rows, whole columns or every cell, and Escape goes back to the active cell.
- **Focus.** The active cell keeps the tab stop while the range grows around it, as [grid focus](./grid-focus.md) describes.
- **Attributes.** Each selected cell says that it is selected and which sides of the range it sits on, so a style tints the block and draws its outline.
- **Announcements.** A screen reader hears how much is selected after a key changed the range.
- **Body rows only.** A range never holds a header cell, a group row or a detail row: they hold no values.

## Use it

### Turn it on

Give the table `cellSelection`. A person can select ranges at once; nothing else in your code changes.

```ts
cellSelection: true
```

### Keep the range, if you need it

The range is the state `cellRange`: `{ anchor, end }`, two places in the grid with a `row` and a `col` each. `anchor` is where the range started and `end` is the cell it reaches. Leave it to the table, or hold it yourself with `cellRange` and `onCellRangeChange`, as every state of the table works ([State and events](./state-and-events.md)).

A range by place is for the table. To ask which cells are selected by id, read `cellSelection` of the view: `{ from, to, rows, columns }`, the first and the last cell that hold a value and how many data rows and columns are between them.

### Show it

The table marks the cells; your style draws them. A selected cell has `data-selected`, and a cell at an edge of the range has `data-range-edge` with its sides (`top`, `right`, `bottom`, `left`), so a line around the range is one rule per side.

## Select from code

`selectCells(from, to?)` selects the cells from one cell to another, by row id and column id. `selectCellRows` and `selectCellColumns` select whole rows or columns, `selectAllCells` selects every cell, and `clearCellSelection` drops the range. Each moves the active cell into the new range.

```ts
controller.selectCells({ rowId: 'w2', columnId: 'mon' }, { rowId: 'w2', columnId: 'wed' })
controller.selectCellColumns('tue')
controller.selectCellRows('w1', 'w2')
```

```vue title="from-code.vue"
<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'

type Week = { id: string; name: string; mon: number; tue: number; wed: number }

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'mon', header: 'Mon', format: 'decimal' },
	{ id: 'tue', header: 'Tue', format: 'decimal' },
	{ id: 'wed', header: 'Wed', format: 'decimal' },
]

const rows: Week[] = [
	{ id: 'w1', name: 'Ada', mon: 7.5, tue: 8, wed: 6 },
	{ id: 'w2', name: 'Ben', mon: 8, tue: 7.5, wed: 8 },
	{ id: 'w3', name: 'Cleo', mon: 6, tue: 6, wed: 7.5 },
]

const controller = createTableController()
const view = useTableView(controller)
</script>

<template>
	<div role="toolbar" aria-label="Select" class="buttons">
		<button
			type="button"
			@click="
				controller.selectCells({ rowId: 'w2', columnId: 'mon' }, { rowId: 'w2', columnId: 'wed' })
			"
		>
			Ben's week
		</button>
		<button type="button" @click="controller.selectCellColumns('tue')">Tuesday</button>
		<button type="button" @click="controller.selectCellRows('w1', 'w2')">Ada and Ben</button>
		<button type="button" @click="controller.selectAllCells()">Everything</button>
		<button type="button" @click="controller.clearCellSelection()">Clear</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		aria-label="Hours of the week"
	/>
	<p>
		<template
			v-if="view?.cellSelection && view.cellSelection.rows * view.cellSelection.columns === 1"
		>
			Only the active cell, {{ view.cellSelection.from.rowId }}.{{
				view.cellSelection.from.columnId
			}}
		</template>
		<template v-else-if="view?.cellSelection">
			{{ view.cellSelection.from.rowId }}.{{ view.cellSelection.from.columnId }} to
			{{ view.cellSelection.to.rowId }}.{{ view.cellSelection.to.columnId }}:
			{{ view.cellSelection.rows }} × {{ view.cellSelection.columns }}
		</template>
		<template v-else>No cell is selected.</template>
	</p>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}
</style>
```

Press Ben's week, then Tuesday, then Ada and Ben: the range follows, and the line under the table reads it from the view by id. Press Clear: the range drops to the active cell alone.

An agent selects cells with the same methods. See [Agents](./agents.md).

## Draw the selection

Read `data-selected` for the tint and `data-range-edge` for the outline. A cell can be at several edges at once, so build the outline from one variable per side:

```css
[data-slot='table-cell'][data-selected] {
	background: color-mix(in oklab, orange 18%, Canvas);
	box-shadow:
		var(--top, 0 0 #0000), var(--right, 0 0 #0000), var(--bottom, 0 0 #0000),
		var(--left, 0 0 #0000);
}
[data-range-edge~='top'] {
	--top: inset 0 3px 0 darkorange;
}
```

```vue title="outline.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Stock = { id: string; item: string; north: number; south: number; east: number }

const columns: ColumnDef<Stock>[] = [
	{ id: 'item', header: 'Item' },
	{ id: 'north', header: 'North', format: 'integer' },
	{ id: 'south', header: 'South', format: 'integer' },
	{ id: 'east', header: 'East', format: 'integer' },
]

const rows: Stock[] = [
	{ id: 's1', item: 'Chairs', north: 120, south: 84, east: 40 },
	{ id: 's2', item: 'Desks', north: 32, south: 51, east: 18 },
	{ id: 's3', item: 'Lamps', north: 210, south: 160, east: 95 },
	{ id: 's4', item: 'Shelves', north: 44, south: 12, east: 63 },
]
</script>

<template>
	<!-- The table marks the cells. Each rule below reads one attribute. -->
	<div class="marked">
		<Table :rows="rows" :columns="columns" cell-selection aria-label="Stock by region" />
	</div>
</template>

<style scoped>
/* A selected cell gets a warm tint, and draws each side that is an edge of the range. */
.marked :deep([data-slot='table-cell'][data-selected]) {
	background: color-mix(in oklab, orange 18%, Canvas);
	box-shadow:
		var(--top, 0 0 #0000), var(--right, 0 0 #0000), var(--bottom, 0 0 #0000), var(--left, 0 0 #0000);
}
.marked :deep([data-range-edge~='top']) {
	--top: inset 0 3px 0 darkorange;
}
.marked :deep([data-range-edge~='right']) {
	--right: inset -3px 0 0 darkorange;
}
.marked :deep([data-range-edge~='bottom']) {
	--bottom: inset 0 -3px 0 darkorange;
}
.marked :deep([data-range-edge~='left']) {
	--left: inset 3px 0 0 darkorange;
}
/* The active cell stays plain inside the tint, as in a spreadsheet. */
.marked :deep([data-slot='table-cell'][data-active][data-selected]) {
	background: Canvas;
}
</style>
```

Drag from Chairs under North to Lamps under South. The block is tinted with a thick outline, and the active cell where you started stays plain.

The table has `data-cell-selection`, and the active cell has `data-active`. Turn off text selection in the body of such a table (`user-select: none`), so a drag selects cells and not their text.

## Sum the selection

`getSelectionSummary()` counts the selected cells: `{ cells, count, numbers, sum, mean, min, max, texts }`, or `null` without a selection.

- `cells` is how many cells of data rows are selected, `count` how many hold a value, and `numbers` how many hold a number. The rest is of the numbers.
- `texts` are in the format of the column when the selection is inside one column of numbers. Otherwise they are plain numbers of the locale, and the average has two more decimals than the values (`35,391.67` for whole amounts), six at most.
- Ask after the selection rests rather than on every step of a drag, and again after an edit inside it. The table keeps the answer for the same selection and rows.
- Show it in a plain element, not in a live region: it changes with every step of a drag.

`useSelectionSummary(controller, { debounce: 100 })` returns a ref that follows the selection and waits for a pause before counting.

## Respond to a change

`onCellRangeChange(value, details)` runs for every change of the range, also each step of a drag. `details.reason` says how it came: `list-navigation` for a key, `item-press`, `drag`, `imperative` for code, or `reset` when new rows or columns took the range away. `onCellRangeCommit` runs once when a drag that changed the range ends, which is the moment for work that should not run on every step.

```vue title="changes.vue"
<script setup lang="ts">
import { Table, type CellRange, type ColumnDef } from '@ui-sdk-table/vue'
import { ref } from 'vue'

type Score = { id: string; team: string; q1: number; q2: number; q3: number }

const columns: ColumnDef<Score>[] = [
	{ id: 'team', header: 'Team' },
	{ id: 'q1', header: 'Q1', format: 'integer' },
	{ id: 'q2', header: 'Q2', format: 'integer' },
	{ id: 'q3', header: 'Q3', format: 'integer' },
]

const rows: Score[] = [
	{ id: 't1', team: 'Otters', q1: 12, q2: 18, q3: 9 },
	{ id: 't2', team: 'Herons', q1: 15, q2: 11, q3: 20 },
	{ id: 't3', team: 'Foxes', q1: 8, q2: 14, q3: 16 },
]

const range = ref<CellRange | null>(null)
const log = ref<string[]>([])
const say = (line: string) => (log.value = [line, ...log.value].slice(0, 4))
const size = (value: CellRange | null) =>
	value
		? `${Math.abs(value.end.row - value.anchor.row) + 1} × ${Math.abs(value.end.col - value.anchor.col) + 1}`
		: 'none'
</script>

<template>
	<Table
		v-model:cell-range="range"
		:rows="rows"
		:columns="columns"
		cell-selection
		aria-label="Scores by quarter"
		@cell-range-change="(value, details) => say(`change: ${size(value)}, ${details.reason}`)"
		@cell-range-commit="(value) => say(`commit: ${size(value)}`)"
	/>
	<ol aria-label="Changes of the range" class="log">
		<li v-for="(line, index) in log" :key="log.length - index">{{ line }}</li>
	</ol>
</template>

<style scoped>
.log {
	margin: 0;
	padding-inline-start: 1.25rem;
	font:
		13px/1.6 ui-monospace,
		monospace;
	min-block-size: 6.4em;
}
</style>
```

Drag across a few scores and watch the log: each step of the drag is a change with the reason drag, and letting go is one commit. Shift with an arrow is a change with the reason list-navigation and no commit.

`details.cancel()` in `onCellRangeChange` refuses a change, and the range stays as it was.

## What's read out

After a key changed the range, a screen reader hears a short sentence such as "2 rows by 3 columns selected". The `cellsSelected` message of the table writes your own sentence ([messages](./reference-messages.md)). A change from the pointer or from code is not read out, nor is a plain move to another cell.

## Examples

### Budget status bar

A status bar like a spreadsheet's: count, sum, average, smallest and largest of the selected amounts, in the currency of the column when the selection is inside one column.

```vue title="budget.vue"
<script setup lang="ts">
import {
	createTableController,
	Table,
	useSelectionSummary,
	type ColumnDef,
} from '@ui-sdk-table/vue'

type Line = { id: string; item: string; jan: number; feb: number; mar: number }

const money = { currency: 'EUR', showUnit: true }
const columns: ColumnDef<Line>[] = [
	{ id: 'item', header: 'Item' },
	{ id: 'jan', header: 'Jan', format: 'currency', formatOptions: money },
	{ id: 'feb', header: 'Feb', format: 'currency', formatOptions: money },
	{ id: 'mar', header: 'Mar', format: 'currency', formatOptions: money },
]

const rows: Line[] = [
	{ id: 'rent', item: 'Rent', jan: 1800, feb: 1800, mar: 1800 },
	{ id: 'cloud', item: 'Cloud', jan: 412, feb: 389, mar: 455 },
	{ id: 'travel', item: 'Travel', jan: 0, feb: 1240, mar: 310 },
	{ id: 'coffee', item: 'Coffee', jan: 96, feb: 88, mar: 104 },
]

const controller = createTableController()
const summary = useSelectionSummary(controller)
</script>

<template>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		cell-selection
		locale="en-US"
		aria-label="Budget for the first quarter"
	/>
	<!-- A plain line, not a live region: it changes with every step of a drag. -->
	<dl class="status" aria-label="Selected cells">
		<template v-if="summary && summary.numbers > 0">
			<div>
				<dt>Count</dt>
				<dd>{{ summary.numbers }}</dd>
			</div>
			<div>
				<dt>Sum</dt>
				<dd>{{ summary.texts.sum }}</dd>
			</div>
			<div>
				<dt>Average</dt>
				<dd>{{ summary.texts.mean }}</dd>
			</div>
			<div>
				<dt>Min</dt>
				<dd>{{ summary.texts.min }}</dd>
			</div>
			<div>
				<dt>Max</dt>
				<dd>{{ summary.texts.max }}</dd>
			</div>
		</template>
		<div v-else>
			<dt>Select amounts</dt>
			<dd>to add them up</dd>
		</div>
	</dl>
</template>

<style scoped>
.status {
	display: flex;
	flex-wrap: wrap;
	justify-content: flex-end;
	gap: 4px 20px;
	margin: 0;
	font-size: 13px;
}
.status div {
	display: flex;
	gap: 6px;
}
.status dt {
	opacity: 0.65;
}
.status dd {
	margin: 0;
	font-variant-numeric: tabular-nums;
}
</style>
```

Select Rent through Travel under Feb: the bar shows euros. Stretch the range to Mar and the values become plain numbers, because two columns are selected.

### Weekly availability

A week where a person selects a block of hours and marks it free or busy. The buttons call `pasteCells` with one word, and a paste of one value repeats over the whole range in one report, with the check of each column.

```vue title="availability.vue"
<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	useTableView,
	type CellAttrsContext,
	type CellEdit,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Slot = { id: string; hour: string; mon: string; tue: string; wed: string; thu: string }

const days = ['mon', 'tue', 'wed', 'thu'] as const
const columns: ColumnDef<Slot>[] = [
	{ id: 'hour', header: 'Hour', editable: false },
	...days.map((id) => ({ id, header: id[0]!.toUpperCase() + id.slice(1) })),
]

const rows = shallowRef<Slot[]>(
	['9:00', '10:00', '11:00', '12:00', '13:00'].map((hour) => ({
		id: hour,
		hour,
		mon: 'Busy',
		tue: 'Busy',
		wed: 'Busy',
		thu: 'Busy',
	})),
)

const controller = createTableController()
const view = useTableView(controller)
// A paste of one value repeats it over the whole range, in one report and with the checks of each column.
const mark = (text: 'Free' | 'Busy') => controller.pasteCells(text)
// A free hour is marked for its style.
const cellAttrs = (context: CellAttrsContext<Slot>) =>
	context.kind === 'cell' && context.value === 'Free' ? { 'data-free': '' } : undefined
</script>

<template>
	<div role="toolbar" aria-label="Mark the selected hours" class="buttons">
		<button type="button" :disabled="!view?.cellSelection" @click="mark('Free')">Mark free</button>
		<button type="button" :disabled="!view?.cellSelection" @click="mark('Busy')">Mark busy</button>
	</div>
	<div class="week">
		<Table
			:rows="rows"
			:columns="columns"
			:controller="controller"
			:cell-attrs="cellAttrs"
			cell-selection
			editable
			aria-label="Your week"
			@cell-edit="(edits: readonly CellEdit<Slot>[]) => (rows = applyEdits(rows, edits))"
		/>
	</div>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
.week :deep([data-slot='table-cell'][data-free]) {
	color: light-dark(seagreen, #6ee7a0);
	font-weight: 600;
}
</style>
```

Drag from Tue 10:00 to Wed 12:00, then press Mark free. The six hours turn green in one edit. Select a single hour and press Mark busy to take it back.

## Keyboard

| Key | What it does |
| --- | --- |
| Shift with an arrow | Grows or shrinks the range by one cell |
| Shift with Home or End | Stretches it to the start or the end of the row |
| Shift with Control or Command and Home or End | Stretches it to the first or the last cell of the table |
| Shift with Space | Selects the rows of the range |
| Control or Command with Space | Selects its columns |
| Control or Command with A | Selects every cell |
| Escape | Drops the range and keeps the active cell |
| Tab | Leaves the table. With `sheet` or the [entry mode](./entry-mode.md), it walks a range of more than one cell |

Left and Right follow the reading direction. Every other key of the grid, such as an arrow without Shift, moves the active cell and drops the range. Escape is only taken while there is a range, so the next press reaches what is around the table, such as a dialog.

To copy, cut and paste the range, see [Copy and paste](./copy-and-paste.md). A [fill handle](./fill-handle.md) on its corner extends it.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `cellSelection` | Turns ranges on. Without it, a press and Shift with an arrow only move the active cell |
| `cellRange`, `defaultCellRange` | The range, or `null`: `{ anchor, end }` with a `row` and a `col` each |
| `onCellRangeChange(value, details)` | Runs for every change, also each step of a drag |
| `onCellRangeCommit(value, details)` | Runs once when a drag that changed the range ends |

### Methods

| Method | What it does |
| --- | --- |
| `selectCells(from, to?)` | Selects from one cell to another, by `{ rowId, columnId }` |
| `selectCellRows(fromRowId, toRowId?)` | Selects whole rows, as the list shows them |
| `selectCellColumns(fromColumnId, toColumnId?)` | Selects whole columns, as the table shows them |
| `selectAllCells()` | Selects every cell |
| `clearCellSelection()` | Drops the range |
| `getSelectionSummary()` | Counts the selected cells, or `null` |

### View

| Field | What it holds |
| --- | --- |
| `cellSelection` | `{ from, to, rows, columns }` by id, or `null` when no cell of a data row is selected |
| `activeCell` | The cell with the tab stop, `{ rowId, columnId }`, when it is a cell of a data row |

### Attributes

- `data-cell-selection` on the table, `data-active` on the active cell.
- `data-selected` and `data-range-edge` on the cells of a range.

### Names

- **Exports:** `summarize`, and the types `CellRange`, `CellBounds`, `RangeSummary`.

- **Vue helper:** `useSelectionSummary`, with options of type `SelectionSummaryOptions`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Sheet tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=sheet).
