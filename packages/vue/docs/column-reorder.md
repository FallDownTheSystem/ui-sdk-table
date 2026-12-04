# Column reorder

Let a person move a column to another place by dragging its header, or with the keyboard.

Reordering is how a person puts the columns they compare side by side: the price beside the size of a home, the room beside the diet on a ward list. Turn it on with `reorderable`.

```vue title="order.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Planet = { id: string; name: string; moons: number; day: number; year: number }

const columns: ColumnDef<Planet>[] = [
	{ id: 'name', header: 'Planet' },
	{ id: 'moons', header: 'Moons', format: 'integer' },
	{ id: 'day', header: 'Day, hours', format: 'decimal' },
	{ id: 'year', header: 'Year, days', format: 'integer' },
]

const planets: Planet[] = [
	{ id: 'p1', name: 'Mercury', moons: 0, day: 4222.6, year: 88 },
	{ id: 'p2', name: 'Venus', moons: 0, day: 2802, year: 225 },
	{ id: 'p3', name: 'Earth', moons: 1, day: 24, year: 365 },
	{ id: 'p4', name: 'Mars', moons: 2, day: 24.7, year: 687 },
]

// Empty until a person moves a column: then it holds every id in its place.
const order = shallowRef<readonly string[]>([])
</script>

<template>
	<div class="moves">
		<Table
			v-model:column-order="order"
			:rows="planets"
			:columns="columns"
			reorderable
			aria-label="Planets"
		/>
	</div>
	<p data-testid="order">Order: {{ order.length ? order.join(', ') : 'as defined' }}</p>
</template>

<style scoped>
/* The whole header cell is the grip. */
.moves :deep(th[data-slot='table-cell']) {
	cursor: grab;
	user-select: none;
}
/* A header that is picked up, by the keyboard or the pointer. */
.moves :deep(th[data-moving]) {
	outline: 2px dashed Highlight;
	outline-offset: -2px;
}
.moves :deep(th[data-grabbed]) {
	cursor: grabbing;
	background: color-mix(in oklab, Highlight 15%, Canvas);
}
</style>
```

Drag the Year header to the left of Moons: the columns make room as you pass them, and the line under the table gives the new order. Press Tab to the Planet header, press Space, then the right arrow twice and Space again: Planet moves to the third place.

## What it does

- **Dragging.** The whole header cell is the grip. A drag starts only after the pointer moves, so a press on a sort button stays a press.
- **Keyboard.** Space picks a column up on its header. The arrows, Home and End move it, Space or Enter drops it, and Escape puts it back.
- **What moves.** The columns in view that are not pinned and do not lead the table. A pinned column keeps its place among the pinned columns, and a lead column stays first.
- **Focus.** The active cell follows its column, so a person keeps looking at the column they looked at.
- **Announcements.** A screen reader hears the pick-up, each step and the drop.
- **Attributes.** A header that is picked up says so, so a style lifts it.

## Use it

### Turn it on

Give the table `reorderable`. `reorderable` on a column says otherwise for that column: `reorderable: false` keeps it where it is.

```ts
reorderable: true
```

### Keep the order, if you need it

The order is the state `columnOrder`: column ids in display order. Columns that are not listed come after them, in definition order. Leave it to the table, or hold it with `columnOrder` and `onColumnOrderChange`, as every state of the table works ([State and events](./state-and-events.md)).

### Show the move

A header that is picked up has `data-moving`, and `data-grabbed` while a pointer drags it.

```css
th[data-moving] {
	outline: 2px dashed Highlight;
}
th[data-grabbed] {
	cursor: grabbing;
}
```

## Keep a column in its place

`reorderable: false` on a column keeps it from being picked up. `lead: true` puts a column before every other column, whatever the order says; use it for the checkbox of a row. A column order and the pins do not hold a lead column.

```vue title="fixed.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Order = {
	id: string
	done: boolean
	order: string
	customer: string
	city: string
	total: number
}

const columns: ColumnDef<Order>[] = [
	// A lead column stays first, whatever the order says.
	{ id: 'done', header: 'Done', lead: true, value: (row) => (row.done ? '✓' : '') },
	// This column cannot be picked up.
	{ id: 'order', header: 'Order', reorderable: false },
	{ id: 'customer', header: 'Customer' },
	{ id: 'city', header: 'City' },
	{ id: 'total', header: 'Total', format: 'decimal' },
]

const orders: Order[] = [
	{ id: 'o1', done: true, order: 'A-1001', customer: 'Lena Fischer', city: 'Graz', total: 64.5 },
	{ id: 'o2', done: false, order: 'A-1002', customer: 'Omar Haddad', city: 'Linz', total: 129 },
	{ id: 'o3', done: false, order: 'A-1003', customer: 'Sofia Rossi', city: 'Bozen', total: 18.9 },
]
</script>

<template>
	<div class="moves">
		<Table :rows="orders" :columns="columns" reorderable aria-label="Orders to pack" />
	</div>
</template>

<style scoped>
/* The whole header cell is the grip. */
.moves :deep(th[data-slot='table-cell']) {
	cursor: grab;
	user-select: none;
}
/* A header that is picked up, by the keyboard or the pointer. */
.moves :deep(th[data-moving]) {
	outline: 2px dashed Highlight;
	outline-offset: -2px;
}
.moves :deep(th[data-grabbed]) {
	cursor: grabbing;
	background: color-mix(in oklab, Highlight 15%, Canvas);
}
</style>
```

Try to drag Order: it does not move, and Done stays first. Drag City to the left of Customer: it moves.

## Move from code

`moveColumn(columnId, index)` moves a column to a place among the columns that can move, from 0. It throws for a column that leads the table and for a pinned one (free it with `pinColumn` first). `setColumnOrder(columnIds)` puts the columns in this order; the ones that are not listed come after, in the order of the definitions, and it throws for an id that is listed twice. `resetColumnOrder()` brings the order back to `defaultColumnOrder`, or the order of the definitions, with the reason `reset`.

```ts
controller.moveColumn('time', 0)
controller.setColumnOrder(['runner', 'age', 'time'])
```

```vue title="from-code.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Run = { id: string; runner: string; club: string; time: string; age: number }

const columns: ColumnDef<Run>[] = [
	{ id: 'runner', header: 'Runner' },
	{ id: 'club', header: 'Club' },
	{ id: 'time', header: 'Time' },
	{ id: 'age', header: 'Age', format: 'integer' },
]

const runs: Run[] = [
	{ id: 'r1', runner: 'Ines Duarte', club: 'Porto Runners', time: '38:12', age: 34 },
	{ id: 'r2', runner: 'Karl Berg', club: 'Bergen IL', time: '39:05', age: 41 },
	{ id: 'r3', runner: 'Mei Tanaka', club: 'Osaka AC', time: '40:47', age: 29 },
]

const controller = createTableController()
</script>

<template>
	<div>
		<Button @click="controller.moveColumn('time', 0)">Time first</Button>
		<Button @click="controller.setColumnOrder(['runner', 'age', 'time'])">Runner, age, time</Button>
		<Button @click="controller.resetColumnOrder()">Reset the order</Button>
	</div>
	<div class="moves">
		<Table
			:rows="runs"
			:columns="columns"
			:controller="controller"
			reorderable
			aria-label="Race results"
		/>
	</div>
</template>

<style scoped>
/* The whole header cell is the grip. */
.moves :deep(th[data-slot='table-cell']) {
	cursor: grab;
	user-select: none;
}
/* A header that is picked up, by the keyboard or the pointer. */
.moves :deep(th[data-moving]) {
	outline: 2px dashed Highlight;
	outline-offset: -2px;
}
.moves :deep(th[data-grabbed]) {
	cursor: grabbing;
	background: color-mix(in oklab, Highlight 15%, Canvas);
}
</style>
```

Press Time first: Time moves to the start. Press Runner, age, time: those three come first, and Club comes after them. Press Reset the order.

An agent moves columns with the same methods. See [Agents](./agents.md).

## Respond to a change

`onColumnOrderChange(value, details)` runs once for each move, when the column is dropped: `details.reason` is `drag` for a pointer, `move-key` for the keyboard and `imperative` for code. `details.cancel()` refuses the move, and the column goes back.

```vue title="changes.vue"
<script setup lang="ts">
import { Table, type ColumnDef, type TableChangeDetails } from '@ui-sdk-table/vue'
import { ref } from 'vue'

type Crop = { id: string; crop: string; field: string; sown: string; tonnes: number }

const columns: ColumnDef<Crop>[] = [
	{ id: 'crop', header: 'Crop' },
	{ id: 'field', header: 'Field' },
	{ id: 'sown', header: 'Sown', format: 'date' },
	{ id: 'tonnes', header: 'Tonnes', format: 'decimal' },
]

const crops: Crop[] = [
	{ id: 'c1', crop: 'Wheat', field: 'North', sown: '2026-03-14', tonnes: 41.2 },
	{ id: 'c2', crop: 'Barley', field: 'River', sown: '2026-03-29', tonnes: 27.8 },
	{ id: 'c3', crop: 'Oats', field: 'Hill', sown: '2026-04-06', tonnes: 15.5 },
]

const log = ref<string[]>([])
function changed(value: readonly string[], details: TableChangeDetails) {
	log.value = [`${value.join(', ')}: ${details.reason}`, ...log.value].slice(0, 4)
}
</script>

<template>
	<div class="moves">
		<Table
			:rows="crops"
			:columns="columns"
			reorderable
			locale="en-GB"
			aria-label="Harvest"
			@column-order-change="changed"
		/>
	</div>
	<ol aria-label="Changes of the order" class="log">
		<li v-for="(line, index) in log" :key="log.length - index">{{ line }}</li>
	</ol>
</template>

<style scoped>
/* The whole header cell is the grip. */
.moves :deep(th[data-slot='table-cell']) {
	cursor: grab;
	user-select: none;
}
/* A header that is picked up, by the keyboard or the pointer. */
.moves :deep(th[data-moving]) {
	outline: 2px dashed Highlight;
	outline-offset: -2px;
}
.moves :deep(th[data-grabbed]) {
	cursor: grabbing;
	background: color-mix(in oklab, Highlight 15%, Canvas);
}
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

Drag Tonnes to the start: the log gets one line with the new order and the reason drag. Pick Field up with Space, move it with the right arrow and drop it with Space: one line with the reason move-key.

## What's read out

A screen reader hears each step of a move: "Picked up Moons, column 2 of 4.", "Moons, column 3 of 4.", "Dropped Moons at column 3 of 4." and, after Escape, "Moons is back at column 2 of 4." The places count the columns that can move. The `columnMoved` message of the table writes your own sentences ([messages](./reference-messages.md)).

## Examples

### Column chooser

A panel beside the table lists the columns in the order the table shows them, from `visibleColumns` of the view, with a button to move each one.

```vue title="chooser.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'
import { computed } from 'vue'

type Home = {
	id: string
	street: string
	rooms: number
	size: number
	price: number
	built: number
}

const columns: ColumnDef<Home>[] = [
	{ id: 'street', header: 'Street' },
	{ id: 'rooms', header: 'Rooms', format: 'integer' },
	{ id: 'size', header: 'Size, m²', format: 'integer' },
	{ id: 'price', header: 'Price', format: 'integer' },
	{ id: 'built', header: 'Built' },
]

const homes: Home[] = [
	{ id: 'h1', street: 'Elm Row 4', rooms: 3, size: 82, price: 315000, built: 1964 },
	{ id: 'h2', street: 'Quay Lane 19', rooms: 2, size: 58, price: 249000, built: 2011 },
	{ id: 'h3', street: 'Mill Street 7', rooms: 5, size: 140, price: 560000, built: 1932 },
]

const controller = createTableController()
const view = useTableView(controller)
// The panel lists the columns in the order the table shows them.
const shown = computed(() => view.value?.visibleColumns ?? [])
</script>

<template>
	<ol aria-label="Columns" class="chooser">
		<li v-for="(column, index) in shown" :key="column.id">
			<span>{{ column.header }}</span>
			<Button
				:disabled="index === 0"
				:aria-label="`Move ${column.header} up`"
				@click="controller.moveColumn(column.id, index - 1)"
				>↑</Button
			>
			<Button
				:disabled="index === shown.length - 1"
				:aria-label="`Move ${column.header} down`"
				@click="controller.moveColumn(column.id, index + 1)"
				>↓</Button
			>
		</li>
	</ol>
	<div class="moves">
		<Table
			:rows="homes"
			:columns="columns"
			:controller="controller"
			reorderable
			aria-label="Homes for sale"
		/>
	</div>
</template>

<style scoped>
/* The whole header cell is the grip. */
.moves :deep(th[data-slot='table-cell']) {
	cursor: grab;
	user-select: none;
}
/* A header that is picked up, by the keyboard or the pointer. */
.moves :deep(th[data-moving]) {
	outline: 2px dashed Highlight;
	outline-offset: -2px;
}
.moves :deep(th[data-grabbed]) {
	cursor: grabbing;
	background: color-mix(in oklab, Highlight 15%, Canvas);
}
.chooser {
	display: flex;
	flex-wrap: wrap;
	gap: 4px 16px;
	margin: 0 0 8px;
	padding: 0;
	list-style: none;
}
.chooser li {
	display: flex;
	align-items: center;
	gap: 4px;
}
</style>
```

Press the down arrow next to Street: Street moves one place right in the table and down in the list. Drag a header: the list follows.

### Views for each team

A ward list that each team reads in its own order. A view lists only the columns it cares about first; the rest follow in definition order.

```vue title="views.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Patient = {
	id: string
	name: string
	room: string
	doctor: string
	admitted: string
	diet: string
}

const columns: ColumnDef<Patient>[] = [
	{ id: 'name', header: 'Patient' },
	{ id: 'room', header: 'Room' },
	{ id: 'doctor', header: 'Doctor' },
	{ id: 'admitted', header: 'Admitted', format: 'date' },
	{ id: 'diet', header: 'Diet' },
]

const patients: Patient[] = [
	{
		id: 'p1',
		name: 'H. Okafor',
		room: '204',
		doctor: 'Dr Lind',
		admitted: '2026-11-28',
		diet: 'Low salt',
	},
	{
		id: 'p2',
		name: 'M. Novak',
		room: '207',
		doctor: 'Dr Sato',
		admitted: '2026-11-30',
		diet: 'None',
	},
	{
		id: 'p3',
		name: 'R. Alvarez',
		room: '211',
		doctor: 'Dr Lind',
		admitted: '2026-12-01',
		diet: 'Diabetic',
	},
	{
		id: 'p4',
		name: 'E. Brandt',
		room: '215',
		doctor: 'Dr Moreau',
		admitted: '2026-12-02',
		diet: 'Soft food',
	},
]

// Each team reads the same list in its own order. Columns not listed come after.
const views: Record<string, readonly string[]> = {
	Nurses: ['room', 'name', 'diet'],
	Doctors: ['doctor', 'name', 'admitted'],
	Kitchen: ['diet', 'room'],
}
const order = shallowRef<readonly string[]>([])
</script>

<template>
	<div>
		<Button
			v-for="(ids, name) in views"
			:key="name"
			:aria-pressed="order === ids"
			@click="order = ids"
			>{{ name }}</Button
		>
	</div>
	<div class="moves">
		<Table
			v-model:column-order="order"
			:rows="patients"
			:columns="columns"
			reorderable
			locale="en-GB"
			aria-label="Ward list"
		/>
	</div>
</template>

<style scoped>
/* The whole header cell is the grip. */
.moves :deep(th[data-slot='table-cell']) {
	cursor: grab;
	user-select: none;
}
/* A header that is picked up, by the keyboard or the pointer. */
.moves :deep(th[data-moving]) {
	outline: 2px dashed Highlight;
	outline-offset: -2px;
}
.moves :deep(th[data-grabbed]) {
	cursor: grabbing;
	background: color-mix(in oklab, Highlight 15%, Canvas);
}
</style>
```

Press Kitchen: Diet and Room come first. Press Doctors: Doctor, Patient and Admitted come first.

## Keyboard

| Key | On a header cell |
| --- | --- |
| Space | Picks a column up. While it is up, Space or Enter drops it |
| Left or Right | Moves a column that is up by one place |
| Home or End | Moves it to the first or the last place |
| Escape | Puts it back where it was |
| Enter | Sorts a column that is `sortable`, while no column is up |

Left and Right follow the reading direction.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `reorderable` | Lets a person move every column. Defaults to false |
| `columnOrder`, `defaultColumnOrder` | Column ids in display order |
| `onColumnOrderChange(value, details)` | Runs for each move |

On a column: `reorderable` and `lead`.

### Methods

| Method | What it does |
| --- | --- |
| `moveColumn(columnId, index)` | Moves a column to a place among the columns that can move, from 0 |
| `setColumnOrder(columnIds)` | Puts the columns in this order |
| `resetColumnOrder()` | Brings the order back to what the table started with |

### Attributes

- `data-moving` on a header that is picked up, and `data-grabbed` while a pointer drags it.
- `data-lead` on the cells of a lead column.

### Names

- **Messages:** `columnMoved`, which gets the type (`grab`, `move`, `drop`, `cancel`), the label of the column, its position from 1 and the total.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Columns tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=columns).
