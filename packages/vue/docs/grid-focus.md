# Grid focus

Let a person move through the table with the keys of a grid, and pass it with one press of Tab.

The table is a grid: one cell holds the tab stop, and the arrow keys move between the cells. Tab goes into the table and out of it again, as one stop of the page. A roster, a calendar, an inbox or a price list reads cell by cell this way. Every table has it; there is no prop to turn on.

```vue title="roster.vue"
<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'
import { computed } from 'vue'

type Week = {
	id: string
	name: string
	mon: string
	tue: string
	wed: string
	thu: string
	fri: string
}

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'mon', header: 'Mon' },
	{ id: 'tue', header: 'Tue' },
	{ id: 'wed', header: 'Wed' },
	{ id: 'thu', header: 'Thu' },
	{ id: 'fri', header: 'Fri' },
]

const roster: Week[] = [
	{ id: 'ada', name: 'Ada', mon: 'Early', tue: 'Early', wed: 'Off', thu: 'Late', fri: 'Late' },
	{ id: 'ben', name: 'Ben', mon: 'Late', tue: 'Off', wed: 'Early', thu: 'Early', fri: 'Night' },
	{ id: 'cleo', name: 'Cleo', mon: 'Night', tue: 'Night', wed: 'Late', thu: 'Off', fri: 'Early' },
	{ id: 'dev', name: 'Dev', mon: 'Off', tue: 'Late', wed: 'Night', thu: 'Night', fri: 'Off' },
]

const controller = createTableController()
const view = useTableView(controller)

// The view names the active cell by id, so the line reads it from the data.
const where = computed(() => {
	const cell = view.value?.activeCell
	if (!cell) return 'No shift is active.'
	const person = roster.find((row) => row.id === cell.rowId)
	const day = columns.find((column) => column.id === cell.columnId)
	return `${person?.name}, ${day?.header}`
})
</script>

<template>
	<Table :rows="roster" :columns="columns" :controller="controller" aria-label="Shift roster" />
	<p data-testid="active">Active: {{ where }}</p>
</template>
```

Press Ada's Mon cell, then press the right arrow twice and the down arrow once: the line under the table reads Ben, Wed. Press End, then Control with Home: Ben, Fri, then the Name header, which is no data cell, so the line says no shift is active.

## What it does

- **One tab stop.** Only the active cell has `tabindex="0"`, so a table with hundreds of cells takes one press of Tab to pass. Tab goes in to that cell and out of the table again.
- **Arrow keys.** Each arrow moves one cell, through the header rows and the body. In right-to-left text, Left and Right follow the reading direction.
- **Longer jumps.** Home and End go to the ends of the row, with Control or Command to the first and the last cell of the table. Page Up and Page Down move a page of rows.
- **Enter.** On a sortable header, Enter sorts. On a row that opens, Enter opens or closes it. On a cell with a control, Enter goes into the control.
- **Controls own their keys.** A key from a control inside a cell, such as a button or a field, belongs to that control.
- **Focus comes back.** When a change of the table takes focus away, such as a sort that moved the row, focus goes back to the active cell.

## Use it

### Nothing to turn on

Every table is a grid. Render it, and the keys work: the root has the role `grid` (`treegrid` with child rows or groups), and each cell knows its row and column (`aria-rowindex`, `aria-colindex`).

### Read the active cell, if you need it

`activeCell` of the view is the cell with the tab stop, `{ rowId, columnId }`, when it is a cell of a data row, else `null` (a header, a group row). Read it to show what the person is on, as the hero does.

```ts
const cell = controller.getView().activeCell
```

`useTableView(controller)` returns a ref that follows the view.

### Show it

The active cell has `data-active`. The browser draws a focus ring while the cell has focus; style `data-active` to keep a mark when focus is elsewhere, for example on a button beside the table.

```css
[data-slot='table-cell'][data-active] {
	outline: 2px solid royalblue;
	outline-offset: -2px;
}
```

## Jump through long lists

Home and End go to the first and the last cell of the row; with Control or Command, to the first and the last cell of the table. Page Up and Page Down move by the rows of one page: `pageSize` of the `page` state, else ten. A key that moves focus out of view scrolls the cell into view, past a sticky header or a pinned column.

```vue title="jumps.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Stop = { id: string; time: string; street: string; parcels: number }

const columns: ColumnDef<Stop>[] = [
	{ id: 'time', header: 'Time' },
	{ id: 'street', header: 'Street' },
	{ id: 'parcels', header: 'Parcels', format: 'integer' },
]

const stops: Stop[] = [
	{ id: 's1', time: '08:10', street: 'Elm Road', parcels: 3 },
	{ id: 's2', time: '08:25', street: 'Mill Lane', parcels: 1 },
	{ id: 's3', time: '08:40', street: 'Quay Street', parcels: 5 },
	{ id: 's4', time: '08:55', street: 'Park Row', parcels: 2 },
	{ id: 's5', time: '09:15', street: 'Hill View', parcels: 4 },
	{ id: 's6', time: '09:30', street: 'Station Road', parcels: 6 },
	{ id: 's7', time: '09:50', street: 'Orchard Way', parcels: 1 },
	{ id: 's8', time: '10:05', street: 'Bridge Street', parcels: 2 },
	{ id: 's9', time: '10:20', street: 'Church Walk', parcels: 3 },
	{ id: 's10', time: '10:40', street: 'Market Square', parcels: 7 },
	{ id: 's11', time: '11:00', street: 'Long Acre', parcels: 2 },
	{ id: 's12', time: '11:20', street: 'Rose Court', parcels: 1 },
]
</script>

<template>
	<div class="frame">
		<Table :rows="stops" :columns="columns" aria-label="Delivery round" />
	</div>
</template>

<style scoped>
/* The round scrolls in its own frame; a key that moves focus out of view scrolls it along. */
.frame {
	max-block-size: 260px;
	overflow: auto;
}
.frame :deep([data-slot='table-cell'][data-active]) {
	outline: 2px solid royalblue;
	outline-offset: -2px;
}
</style>
```

Press the time 08:10 and press Page Down: focus jumps ten rows to 11:00 and the frame scrolls along. Press Control with End: the last cell, the parcels of Rose Court. Press Home: the time 11:20 at the start of that row.

## Enter on headers and rows

Enter on the header of a sortable column sorts by it. Enter on a row that opens (a row with child rows, a detail row or a group) opens or closes it, from any cell of the row. A header or a row often holds a button for the pointer; Enter on the cell does the same, so the keyboard needs no second stop.

```vue title="enter.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Order = { id: string; customer: string; amount: number; note: string }

const columns: ColumnDef<Order>[] = [
	{ id: 'customer', header: 'Customer', sortable: true },
	{ id: 'amount', header: 'Amount', sortable: true, format: 'integer' },
]

const orders: Order[] = [
	{ id: 'o1', customer: 'Northway', amount: 480, note: 'Paid by card.' },
	{ id: 'o2', customer: 'Sola', amount: 1250, note: 'Ten days late. Send a reminder today.' },
	{ id: 'o3', customer: 'Arc', amount: 90, note: 'Waits for the signed contract.' },
	{ id: 'o4', customer: 'Brightside', amount: 615, note: 'Ships on Monday.' },
]

const hasDetail = () => true
</script>

<template>
	<Table :rows="orders" :columns="columns" :has-detail="hasDetail" aria-label="Orders">
		<template #col-customer="{ text, expanded, toggleExpanded }">
			<!-- The button is for the pointer; Enter on the Amount cell does the same. -->
			<button
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Note of ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
		<template #detail="{ row }">{{ row.note }}</template>
	</Table>
</template>
```

Press the Amount header and press Enter twice: the orders sort by amount, up and then down. Press the down arrow to reach an amount and press Enter: the note of that order opens under it. Enter again closes it.

## Controls inside a cell

A key from a control inside a cell belongs to that control: arrows move the caret of a field, Space presses a button. Focus is in one of two places: on the cell, where arrows move between cells, or inside it. Enter or F2 on a cell goes into its first control; Escape or F2 in the control comes back to the cell. On Tab, the controls leave the tab order for that one key, so Tab still leaves the table; and focus that comes in from outside onto a control goes to the cell with the tab stop.

```vue title="controls.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { reactive } from 'vue'

type Task = { id: string; task: string; owner: string }

const columns: ColumnDef<Task>[] = [
	{ id: 'task', header: 'Task' },
	{ id: 'note', header: 'Note' },
	{ id: 'owner', header: 'Owner' },
]

const tasks: Task[] = [
	{ id: 't1', task: 'Order paper', owner: 'Ada' },
	{ id: 't2', task: 'Book the room', owner: 'Ben' },
	{ id: 't3', task: 'Send the invites', owner: 'Cleo' },
	{ id: 't4', task: 'Print the badges', owner: 'Dev' },
]

// The notes are the page's own state; the field is a control inside the cell.
const notes = reactive<Record<string, string>>({ t1: 'A4, two boxes', t3: 'By Friday' })
</script>

<template>
	<Table :rows="tasks" :columns="columns" aria-label="Tasks with notes">
		<template #col-note="{ row }">
			<input v-model="notes[row.id]" :aria-label="`Note for ${row.task}`" class="note" />
		</template>
	</Table>
</template>

<style scoped>
.note {
	inline-size: 12em;
	font: inherit;
}
</style>
```

Press Order paper, press the right arrow to the Note cell and press Enter: the caret is in the field, and the arrows move it. Press Escape: focus is back on the cell, and the down arrow moves to the next row.

## Focus after a change

A change of the rows or the columns can remove the element that has focus: a sort that moved the row, a row that went away. The browser then gives focus to the page, and the keyboard loses its place. The grid looks one frame after the change, and when focus was in the table and is nowhere now, it goes to the active cell.

The grid gives focus back only when a change of the table took it away. A press elsewhere or a Tab key in between leaves focus where the person put it.

```vue title="remove.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Guest = { id: string; name: string; table: number }

const columns: ColumnDef<Guest>[] = [
	{ id: 'name', header: 'Guest' },
	{ id: 'table', header: 'Table', format: 'integer' },
	{ id: 'remove', header: 'Remove', searchable: false },
]

const guests = shallowRef<Guest[]>([
	{ id: 'g1', name: 'Ada', table: 1 },
	{ id: 'g2', name: 'Ben', table: 1 },
	{ id: 'g3', name: 'Cleo', table: 2 },
	{ id: 'g4', name: 'Dev', table: 2 },
	{ id: 'g5', name: 'Eli', table: 3 },
])

const remove = (id: string) => (guests.value = guests.value.filter((guest) => guest.id !== id))
</script>

<template>
	<Table :rows="guests" :columns="columns" aria-label="Guest list">
		<template #col-remove="{ row }">
			<button type="button" @click="remove(row.id)">Remove {{ row.name }}</button>
		</template>
	</Table>
</template>
```

Press the Remove cell of Ben, press Enter to reach the button and press Enter again: Ben goes, and focus is back on a cell of the table, so the arrow keys go on working.

## Right to left

Left and Right follow the reading direction of the table. In `dir="rtl"`, the right arrow moves to the cell before, which is on the left of the screen; Home and End still go to the start and the end of the row. The table reads the direction from the page, so nothing needs a prop.

## Examples

### Month calendar

A month as a grid of days. The arrows move by a day and by a week, and the line under it reads the plans of the active day from `activeCell`.

```vue title="calendar.vue"
<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'
import { computed } from 'vue'

const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const
type Week = { id: string } & Partial<Record<(typeof days)[number], number>>

const columns: ColumnDef<Week>[] = days.map((day) => ({
	id: day,
	header: day.charAt(0).toUpperCase() + day.slice(1),
}))

// December 2026 starts on a Tuesday.
const weeks: Week[] = [
	{ id: 'w1', tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 },
	{ id: 'w2', mon: 7, tue: 8, wed: 9, thu: 10, fri: 11, sat: 12, sun: 13 },
	{ id: 'w3', mon: 14, tue: 15, wed: 16, thu: 17, fri: 18, sat: 19, sun: 20 },
	{ id: 'w4', mon: 21, tue: 22, wed: 23, thu: 24, fri: 25, sat: 26, sun: 27 },
	{ id: 'w5', mon: 28, tue: 29, wed: 30, thu: 31 },
]

const plans: Record<number, string> = {
	3: 'Dentist at 09:00',
	10: 'Quarter review',
	17: 'Team lunch',
	24: 'Office closes at noon',
	31: 'Year-end party',
}

const controller = createTableController()
const view = useTableView(controller)

const day = computed(() => {
	const cell = view.value?.activeCell
	if (!cell) return undefined
	const week = weeks.find((row) => row.id === cell.rowId)
	return week?.[cell.columnId as (typeof days)[number]]
})
</script>

<template>
	<Table :rows="weeks" :columns="columns" :controller="controller" aria-label="December 2026" />
	<p data-testid="plans">
		<template v-if="day">{{ day }} December: {{ plans[day] ?? 'Nothing planned.' }}</template>
		<template v-else>Pick a day.</template>
	</p>
</template>

<style scoped>
:deep([data-slot='table-cell']) {
	text-align: center;
	min-inline-size: 2.5em;
}
:deep([data-slot='table-cell'][data-active]) {
	background: royalblue;
	color: white;
}
</style>
```

Press 1, then press the right arrow twice and the down arrow once: 10 December, Quarter review. Press End: Sunday 13, nothing planned.

### Mail with a preview

An inbox where the preview follows the row of the active cell, so a person reads mail after mail with the up and down arrows alone.

```vue title="preview.vue"
<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'
import { computed } from 'vue'

type Mail = { id: string; from: string; subject: string; body: string }

const columns: ColumnDef<Mail>[] = [
	{ id: 'from', header: 'From' },
	{ id: 'subject', header: 'Subject' },
]

const mails: Mail[] = [
	{
		id: 'm1',
		from: 'Ada',
		subject: 'The plan for May',
		body: 'Here is the plan. Can we meet on Tuesday?',
	},
	{ id: 'm2', from: 'Tomas', subject: 'Invoice 1042', body: 'The invoice for April is attached.' },
	{
		id: 'm3',
		from: 'Maya',
		subject: 'Photos of the trip',
		body: 'Forty photos from the coast, and one of the dog.',
	},
	{
		id: 'm4',
		from: 'Leo',
		subject: 'Lunch on Friday?',
		body: 'The new place on Mill Lane, at one?',
	},
	{ id: 'm5', from: 'Nina', subject: 'Keys', body: 'I left the keys at the front desk.' },
]

const controller = createTableController()
const view = useTableView(controller)
// The preview follows the row of the active cell, whichever column it is in.
const open = computed(() => mails.find((mail) => mail.id === view.value?.activeCell?.rowId))
</script>

<template>
	<div class="mail">
		<Table :rows="mails" :columns="columns" :controller="controller" aria-label="Mail" />
		<section aria-label="Preview" class="preview">
			<template v-if="open">
				<h4>{{ open.subject }}</h4>
				<p>{{ open.body }}</p>
			</template>
			<p v-else>Move to a mail to read it.</p>
		</section>
	</div>
</template>

<style scoped>
.mail {
	display: flex;
	flex-wrap: wrap;
	gap: 16px;
	align-items: start;
}
.preview {
	flex: 1 1 14em;
	padding: 8px 12px;
	border: 1px solid #8884;
	border-radius: 6px;
}
.preview h4 {
	margin: 0 0 4px;
}
:deep([data-slot='table-row']:has([data-active])) {
	background: color-mix(in oklab, royalblue 15%, Canvas);
}
</style>
```

Press the mail from Ada and press the down arrow: the preview shows the invoice from Tomas. Press the down arrow three more times: Nina left the keys at the front desk.

## Keyboard

| Key | What it does |
| --- | --- |
| Tab | Goes into the table, to the cell that holds the tab stop, and out again |
| The arrows | Move one cell. In right-to-left text, Left and Right follow the reading direction |
| Home, End | The first and the last cell of the row |
| Control or Command with Home, End | The first and the last cell of the table |
| Page Up, Page Down | The rows of one page up or down: `pageSize` of the `page` state, else ten |
| Enter on a header | Sorts a sortable column |
| Enter on a row | Opens or closes a row with child rows, a detail row or a group |
| Enter or F2 on a cell with a control | Goes into the control |
| Escape or F2 in a control | Comes back to the cell |

A key from a control inside a cell belongs to that control. Space on a row selects it: see [Row selection](./row-selection.md#keyboard). Shift with a key grows a range of cells: see [Cell range](./cell-range.md#keyboard).

## API reference

### View

| Field | What it holds |
| --- | --- |
| `activeCell` | The cell with the tab stop, `{ rowId, columnId }`, when it is a cell of a data row, else `null` |

### Attributes

- `role="grid"` on the table, or `treegrid` with child rows or groups.
- `tabindex="0"` on the cell with the tab stop, `tabindex="-1"` on the others.
- `data-active` on the active cell.
- `aria-rowindex` on each row and `aria-colindex` on each cell.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=rows).
