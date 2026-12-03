# Column pinning

Keep columns at the start or the end edge of the table while the other columns scroll sideways.

Pinning is how a wide table stays readable: the name of a person beside their hours, the stop beside each time of a timetable, the total of a year beside its months. Pin columns with `columnPinning`, or let a person pin them with `pinColumn`.

```vue title="pin.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, type ColumnDef, type ColumnPinning } from 'ui-sdk-table-vue'
import { shallowRef } from 'vue'

type Week = {
	id: string
	name: string
	team: string
	mon: number
	tue: number
	wed: number
	thu: number
	fri: number
	total: number
}

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name', width: 110 },
	{ id: 'team', header: 'Team', width: 110 },
	{ id: 'mon', header: 'Mon', width: 80, format: 'decimal' },
	{ id: 'tue', header: 'Tue', width: 80, format: 'decimal' },
	{ id: 'wed', header: 'Wed', width: 80, format: 'decimal' },
	{ id: 'thu', header: 'Thu', width: 80, format: 'decimal' },
	{ id: 'fri', header: 'Fri', width: 80, format: 'decimal' },
	{ id: 'total', header: 'Total', width: 90, format: 'decimal' },
]

const weeks: Week[] = [
	{ id: 'w1', name: 'Ada', team: 'Design', mon: 7.5, tue: 8, wed: 6, thu: 8, fri: 5, total: 34.5 },
	{ id: 'w2', name: 'Ben', team: 'Support', mon: 8, tue: 7.5, wed: 8, thu: 8, fri: 6.5, total: 38 },
	{
		id: 'w3',
		name: 'Cleo',
		team: 'Platform',
		mon: 6,
		tue: 6,
		wed: 7.5,
		thu: 8,
		fri: 8,
		total: 35.5,
	},
	{ id: 'w4', name: 'Dev', team: 'Platform', mon: 8, tue: 8, wed: 8, thu: 4, fri: 0, total: 28 },
]

const controller = createTableController()
const pinning = shallowRef<ColumnPinning>({})
const pinned = (id: string) =>
	!!(pinning.value.start?.includes(id) || pinning.value.end?.includes(id))
</script>

<template>
	<div>
		<Button @click="controller.pinColumn('name', pinned('name') ? null : 'start')">
			{{ pinned('name') ? 'Free' : 'Pin' }} the name
		</Button>
		<Button @click="controller.pinColumn('total', pinned('total') ? null : 'end')">
			{{ pinned('total') ? 'Free' : 'Pin' }} the total
		</Button>
	</div>
	<div class="pins">
		<Table
			v-model:column-pinning="pinning"
			:rows="weeks"
			:columns="columns"
			:controller="controller"
			aria-label="Hours by day"
		/>
	</div>
</template>

<style scoped>
.pins {
	max-inline-size: 440px;
	overflow-x: auto;
}
.pins :deep([data-slot='table']) {
	inline-size: max-content;
	table-layout: fixed;
	border-collapse: separate;
	border-spacing: 0;
}
.pins :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
/* A pinned cell sticks at its offset, over an opaque background. */
.pins :deep([data-slot='table-cell'][data-pinned]) {
	position: sticky;
	z-index: 1;
	background: Canvas;
}
.pins :deep([data-pinned='start']) {
	inset-inline-start: var(--table-pin-offset);
}
.pins :deep([data-pinned='end']) {
	inset-inline-end: var(--table-pin-offset);
}
/* A line between the pinned columns and the ones that scroll. */
.pins :deep([data-pinned='start'][data-pinned-edge]) {
	box-shadow: inset -2px 0 0 GrayText;
}
.pins :deep([data-pinned='end'][data-pinned-edge]) {
	box-shadow: inset 2px 0 0 GrayText;
}
</style>
```

Press Pin the name and Pin the total, then scroll the table sideways: Name stays at the start and Total at the end, with a line between them and the days that scroll. Press Free the name to let it scroll again.

## What it does

- **Two edges.** A column is pinned to the `start` or to the `end` of the table, and several columns can share an edge, in order.
- **Offsets.** The table measures the pinned columns and tells each pinned cell how far it sticks from its edge, so they stand side by side without a gap.
- **Attributes.** A pinned cell says to which edge, and the last pinned cell before the free ones says so too, so a style draws the line between them.
- **Lead columns.** A lead column sticks to the start with the first column that is pinned there.
- **Order.** A pinned column keeps its place among the pinned columns: a column move does not reach it.
- **Right to left.** A pin to the start sticks at the right edge.

## Use it

### Pin columns

The pins are the state `columnPinning`: `{ start?: ids, end?: ids }`, the ids at each edge in order. Leave it to the table with `defaultColumnPinning`, or hold it with `columnPinning` and `onColumnPinningChange`, as every state of the table works ([State and events](./state-and-events.md)).

```ts
defaultColumnPinning: { start: ['name'], end: ['total'] }
```

### Make them stick

The table marks what sticks; the style makes it stick. A pinned cell has `data-pinned` (`start` or `end`) and `--table-pin-offset`, how far it sticks from its edge. It needs an opaque background, so the columns that scroll under it stay hidden, and the table needs a parent that scrolls sideways.

```css
[data-slot='table-cell'][data-pinned] {
	position: sticky;
	z-index: 1;
	background: Canvas;
}
[data-slot='table-cell'][data-pinned='start'] {
	inset-inline-start: var(--table-pin-offset);
}
[data-slot='table-cell'][data-pinned='end'] {
	inset-inline-end: var(--table-pin-offset);
}
```

[Styling](./styling.md#sticky-rows-and-pinned-columns) has the whole rule, with sticky rows: where a pinned column meets a sticky row, their shared cell goes above both layers.

### Pin from code

`pinColumn(columnId, side)` pins a column to `'start'` or `'end'`, and `null` frees it. A column pinned to the start goes after the columns pinned there already, and one pinned to the end goes before them. A column that is pinned there already keeps its place. `resetColumnPinning()` brings the pins back to `defaultColumnPinning`, or no pinned column, with the reason `reset`. `onColumnPinningChange(value, details)` runs for each change; from code the reason is `imperative`.

A column named at both edges is at the start. A header group covers its columns only on one side of a pin, so a group whose columns are split gets a header cell on each side. The label of a [group row](./groups-and-totals.md) never crosses from pinned columns to free ones: a cell sticks or scrolls as a whole.

## Draw the edge

The last pinned cell before the free ones has `data-pinned-edge`: the last one at the start, the first one at the end. A shadow there shows that columns scroll under it. `--table-pin-start-size` and `--table-pin-end-size` on the head, the body and the foot hold the widths of the pinned columns at each edge; a cell that gets focus scrolls into view, so give the cells a scroll margin of them, and it stops beside the pinned columns and not under them.

```css
[data-slot='table-cell'] {
	scroll-margin-inline: var(--table-pin-start-size, 0) var(--table-pin-end-size, 0);
}
```

```vue title="edge.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from 'ui-sdk-table-vue'

type Stop = {
	id: string
	stop: string
	t1: string
	t2: string
	t3: string
	t4: string
	t5: string
	zone: string
}

const trip = (id: string, header: string): ColumnDef<Stop> => ({ id, header, width: 80 })
const columns: ColumnDef<Stop>[] = [
	{ id: 'stop', header: 'Stop', width: 150 },
	trip('t1', '06:10'),
	trip('t2', '06:40'),
	trip('t3', '07:10'),
	trip('t4', '07:40'),
	trip('t5', '08:10'),
	{ id: 'zone', header: 'Zone', width: 70 },
]

const stops: Stop[] = [
	{
		id: 's1',
		stop: 'Harbour',
		t1: '06:10',
		t2: '06:40',
		t3: '07:10',
		t4: '07:40',
		t5: '08:10',
		zone: 'A',
	},
	{
		id: 's2',
		stop: 'Market Square',
		t1: '06:16',
		t2: '06:46',
		t3: '07:16',
		t4: '07:46',
		t5: '08:16',
		zone: 'A',
	},
	{
		id: 's3',
		stop: 'University',
		t1: '06:24',
		t2: '06:54',
		t3: '07:24',
		t4: '07:54',
		t5: '08:24',
		zone: 'B',
	},
	{
		id: 's4',
		stop: 'Hospital',
		t1: '06:31',
		t2: '07:01',
		t3: '07:31',
		t4: '08:01',
		t5: '08:31',
		zone: 'B',
	},
	{
		id: 's5',
		stop: 'Airport',
		t1: '06:45',
		t2: '07:15',
		t3: '07:45',
		t4: '08:15',
		t5: '08:45',
		zone: 'C',
	},
]
</script>

<template>
	<div class="pins">
		<Table
			:rows="stops"
			:columns="columns"
			:default-column-pinning="{ start: ['stop'], end: ['zone'] }"
			aria-label="Bus 14 timetable"
		/>
	</div>
</template>

<style scoped>
.pins {
	max-inline-size: 440px;
	overflow-x: auto;
}
.pins :deep([data-slot='table']) {
	inline-size: max-content;
	table-layout: fixed;
	border-collapse: separate;
	border-spacing: 0;
}
.pins :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
/* A pinned cell sticks at its offset, over an opaque background. */
.pins :deep([data-slot='table-cell'][data-pinned]) {
	position: sticky;
	z-index: 1;
	background: Canvas;
}
.pins :deep([data-pinned='start']) {
	inset-inline-start: var(--table-pin-offset);
}
.pins :deep([data-pinned='end']) {
	inset-inline-end: var(--table-pin-offset);
}
/* A line between the pinned columns and the ones that scroll. */
.pins :deep([data-pinned='start'][data-pinned-edge]) {
	box-shadow: inset -2px 0 0 GrayText;
}
.pins :deep([data-pinned='end'][data-pinned-edge]) {
	box-shadow: inset 2px 0 0 GrayText;
}
/* A shadow at each edge while columns scroll under it. */
.pins :deep([data-pinned='start'][data-pinned-edge]) {
	box-shadow: 6px 0 6px -4px rgb(0 0 0 / 0.35);
}
.pins :deep([data-pinned='end'][data-pinned-edge]) {
	box-shadow: -6px 0 6px -4px rgb(0 0 0 / 0.35);
}
/* A cell that takes focus stops beside the pinned columns, not under them. */
.pins :deep([data-slot='table-cell']) {
	scroll-margin-inline: var(--table-pin-start-size, 0) var(--table-pin-end-size, 0);
}
</style>
```

Scroll the timetable sideways: Stop and Zone stay, each with a shadow on the side where the times pass under it. Press a time and move with the right arrow: each cell stops beside Zone, not under it.

## Pin with a lead column

`lead: true` puts a column before every other column, whatever the order says. It has no pin of its own: it sticks to the start with the first pinned column, and scrolls with the free columns while no column is pinned to the start. `pinColumn` throws for it. A lead column has `data-lead` on its cells.

```vue title="lead.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, type ColumnDef, type ColumnPinning } from 'ui-sdk-table-vue'
import { shallowRef } from 'vue'

type Part = { id: string; part: string; maker: string; stock: number; price: number; bin: string }

const columns: ColumnDef<Part>[] = [
	// A lead column: first, and sticks with the first column pinned to the start.
	{ id: 'line', header: '#', lead: true, width: 50, value: (row) => row.id.slice(1) },
	{ id: 'part', header: 'Part', width: 150 },
	{ id: 'maker', header: 'Maker', width: 120 },
	{ id: 'stock', header: 'Stock', width: 90, format: 'integer' },
	{ id: 'price', header: 'Price', width: 90, format: 'decimal' },
	{ id: 'bin', header: 'Bin', width: 90 },
]

const parts: Part[] = [
	{ id: 'p1', part: 'Brake pads', maker: 'Brembo', stock: 24, price: 39.9, bin: 'C-12' },
	{ id: 'p2', part: 'Oil filter', maker: 'Mann', stock: 140, price: 8.5, bin: 'A-03' },
	{ id: 'p3', part: 'Spark plug', maker: 'NGK', stock: 310, price: 6.2, bin: 'A-07' },
	{ id: 'p4', part: 'Wiper blade', maker: 'Bosch', stock: 56, price: 14, bin: 'D-01' },
]

const controller = createTableController()
const pinning = shallowRef<ColumnPinning>({})
const isPinned = () => !!pinning.value.start?.includes('part')
</script>

<template>
	<div>
		<Button @click="controller.pinColumn('part', isPinned() ? null : 'start')">
			{{ isPinned() ? 'Free' : 'Pin' }} the part
		</Button>
	</div>
	<div class="pins">
		<Table
			v-model:column-pinning="pinning"
			:rows="parts"
			:columns="columns"
			:controller="controller"
			reorderable
			aria-label="Parts in stock"
		/>
	</div>
</template>

<style scoped>
.pins {
	max-inline-size: 440px;
	overflow-x: auto;
}
.pins :deep([data-slot='table']) {
	inline-size: max-content;
	table-layout: fixed;
	border-collapse: separate;
	border-spacing: 0;
}
.pins :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
/* A pinned cell sticks at its offset, over an opaque background. */
.pins :deep([data-slot='table-cell'][data-pinned]) {
	position: sticky;
	z-index: 1;
	background: Canvas;
}
.pins :deep([data-pinned='start']) {
	inset-inline-start: var(--table-pin-offset);
}
.pins :deep([data-pinned='end']) {
	inset-inline-end: var(--table-pin-offset);
}
/* A line between the pinned columns and the ones that scroll. */
.pins :deep([data-pinned='start'][data-pinned-edge]) {
	box-shadow: inset -2px 0 0 GrayText;
}
.pins :deep([data-pinned='end'][data-pinned-edge]) {
	box-shadow: inset 2px 0 0 GrayText;
}
.pins :deep(th[data-slot='table-cell']) {
	cursor: grab;
	user-select: none;
}
</style>
```

Scroll the table sideways: the # column scrolls away. Press Pin the part and scroll again: # and Part both stay. Try to drag Part: a pinned column keeps its place.

## A pin in each header

A header slot can hold a control that pins its own column, for a table where a person picks what stays.

```vue title="header-button.vue"
<script setup lang="ts">
import { createTableController, Table, type ColumnDef, type ColumnPinning } from 'ui-sdk-table-vue'
import { shallowRef } from 'vue'

type Fund = {
	id: string
	fund: string
	y1: number
	y3: number
	y5: number
	fee: number
	risk: number
}

const columns: ColumnDef<Fund>[] = [
	{ id: 'fund', header: 'Fund', width: 170 },
	{
		id: 'y1',
		header: '1 year',
		width: 100,
		format: 'percentage',
		formatOptions: { showUnit: true },
	},
	{
		id: 'y3',
		header: '3 years',
		width: 100,
		format: 'percentage',
		formatOptions: { showUnit: true },
	},
	{
		id: 'y5',
		header: '5 years',
		width: 100,
		format: 'percentage',
		formatOptions: { showUnit: true },
	},
	{ id: 'fee', header: 'Fee, %', width: 90, format: 'decimal' },
	{ id: 'risk', header: 'Risk', width: 80, format: 'integer' },
]

const funds: Fund[] = [
	{ id: 'f1', fund: 'Global Equity', y1: 0.124, y3: 0.081, y5: 0.093, fee: 0.22, risk: 5 },
	{ id: 'f2', fund: 'Green Bonds', y1: 0.041, y3: 0.012, y5: 0.019, fee: 0.15, risk: 2 },
	{ id: 'f3', fund: 'Asia Pacific', y1: 0.097, y3: 0.034, y5: 0.061, fee: 0.31, risk: 6 },
	{ id: 'f4', fund: 'Money Market', y1: 0.032, y3: 0.024, y5: 0.016, fee: 0.1, risk: 1 },
]

const controller = createTableController()
const pinning = shallowRef<ColumnPinning>({})
const pinned = (id: string) => !!pinning.value.start?.includes(id)
</script>

<template>
	<div class="pins">
		<Table
			v-model:column-pinning="pinning"
			:rows="funds"
			:columns="columns"
			:controller="controller"
			aria-label="Funds"
		>
			<!-- A button in every header pins its own column to the start. -->
			<template #header="{ column, label }">
				{{ label }}
				<button
					type="button"
					class="pin"
					:aria-pressed="pinned(column.id)"
					:aria-label="`Pin ${label}`"
					@click="controller.pinColumn(column.id, pinned(column.id) ? null : 'start')"
				>
					📌
				</button>
			</template>
		</Table>
	</div>
</template>

<style scoped>
.pins {
	max-inline-size: 440px;
	overflow-x: auto;
}
.pins :deep([data-slot='table']) {
	inline-size: max-content;
	table-layout: fixed;
	border-collapse: separate;
	border-spacing: 0;
}
.pins :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
/* A pinned cell sticks at its offset, over an opaque background. */
.pins :deep([data-slot='table-cell'][data-pinned]) {
	position: sticky;
	z-index: 1;
	background: Canvas;
}
.pins :deep([data-pinned='start']) {
	inset-inline-start: var(--table-pin-offset);
}
.pins :deep([data-pinned='end']) {
	inset-inline-end: var(--table-pin-offset);
}
/* A line between the pinned columns and the ones that scroll. */
.pins :deep([data-pinned='start'][data-pinned-edge]) {
	box-shadow: inset -2px 0 0 GrayText;
}
.pins :deep([data-pinned='end'][data-pinned-edge]) {
	box-shadow: inset 2px 0 0 GrayText;
}
.pin {
	margin-inline-start: 4px;
	padding: 0 2px;
	border: 0;
	background: none;
	font-size: 12px;
	opacity: 0.35;
	cursor: pointer;
}
.pin[aria-pressed='true'] {
	opacity: 1;
}
</style>
```

Press the pin in the 5 years header, then the one in Fund: both move to the start in that order and stay while the rest scrolls. Press a pin again to free its column.

## Examples

### Compare plans

A pricing table where the feature names stay and a person keeps the plans they weigh beside them.

```vue title="compare.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, type ColumnDef } from 'ui-sdk-table-vue'

type Feature = { id: string; feature: string; [plan: string]: string }

const plans = ['Free', 'Starter', 'Team', 'Business', 'Enterprise']
const columns: ColumnDef<Feature>[] = [
	{ id: 'feature', header: 'Feature', width: 140 },
	...plans.map((plan) => ({ id: plan.toLowerCase(), header: plan, width: 110 })),
]

const features: Feature[] = [
	{
		id: 'price',
		feature: 'Price a month',
		free: '€0',
		starter: '€9',
		team: '€29',
		business: '€79',
		enterprise: 'Ask us',
	},
	{
		id: 'seats',
		feature: 'Seats',
		free: '1',
		starter: '3',
		team: '10',
		business: '50',
		enterprise: 'Any',
	},
	{
		id: 'storage',
		feature: 'Storage',
		free: '2 GB',
		starter: '20 GB',
		team: '200 GB',
		business: '1 TB',
		enterprise: '10 TB',
	},
	{
		id: 'sso',
		feature: 'Single sign-on',
		free: '–',
		starter: '–',
		team: '–',
		business: 'Yes',
		enterprise: 'Yes',
	},
	{
		id: 'support',
		feature: 'Support',
		free: 'Forum',
		starter: 'Email',
		team: 'Email',
		business: 'Phone',
		enterprise: 'Own manager',
	},
]

const controller = createTableController()
</script>

<template>
	<div>
		<!-- Each plan pinned to the start goes after the ones pinned there already. -->
		<Button
			v-for="plan in plans"
			:key="plan"
			@click="controller.pinColumn(plan.toLowerCase(), 'start')"
		>
			Keep {{ plan }}
		</Button>
		<Button @click="controller.resetColumnPinning()">Reset</Button>
	</div>
	<div class="pins">
		<Table
			:rows="features"
			:columns="columns"
			:controller="controller"
			:default-column-pinning="{ start: ['feature'] }"
			aria-label="Plans compared"
		/>
	</div>
</template>

<style scoped>
.pins {
	max-inline-size: 440px;
	overflow-x: auto;
}
.pins :deep([data-slot='table']) {
	inline-size: max-content;
	table-layout: fixed;
	border-collapse: separate;
	border-spacing: 0;
}
.pins :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
/* A pinned cell sticks at its offset, over an opaque background. */
.pins :deep([data-slot='table-cell'][data-pinned]) {
	position: sticky;
	z-index: 1;
	background: Canvas;
}
.pins :deep([data-pinned='start']) {
	inset-inline-start: var(--table-pin-offset);
}
.pins :deep([data-pinned='end']) {
	inset-inline-end: var(--table-pin-offset);
}
/* A line between the pinned columns and the ones that scroll. */
.pins :deep([data-pinned='start'][data-pinned-edge]) {
	box-shadow: inset -2px 0 0 GrayText;
}
.pins :deep([data-pinned='end'][data-pinned-edge]) {
	box-shadow: inset 2px 0 0 GrayText;
}
</style>
```

Press Keep Business, then Keep Starter: both stand beside Feature in that order, and the other plans scroll. Press Reset: only Feature stays pinned.

### Year report

Sales for every month of a year, with the region at the start and the total of the year at the end, in the rows and in the footer.

```vue title="report.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from 'ui-sdk-table-vue'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
type Region = { id: string; region: string; sales: number[] }

const columns: ColumnDef<Region>[] = [
	{ id: 'region', header: 'Region', width: 120 },
	...months.map((month, index): ColumnDef<Region> => ({
		id: month.toLowerCase(),
		header: month,
		width: 70,
		format: 'integer',
		aggregate: 'sum',
		value: (row) => row.sales[index],
	})),
	{
		id: 'year',
		header: 'Year',
		width: 90,
		format: 'integer',
		aggregate: 'sum',
		value: (row) => row.sales.reduce((sum, value) => sum + value, 0),
	},
]

const regions: Region[] = [
	{ id: 'r1', region: 'North', sales: [42, 38, 51, 47, 55, 60, 58, 49, 53, 61, 66, 80] },
	{ id: 'r2', region: 'South', sales: [35, 33, 40, 44, 48, 52, 57, 55, 46, 42, 45, 59] },
	{ id: 'r3', region: 'East', sales: [28, 30, 29, 34, 37, 39, 41, 40, 36, 38, 43, 51] },
	{ id: 'r4', region: 'West', sales: [50, 47, 55, 58, 62, 64, 70, 68, 59, 57, 63, 77] },
]
</script>

<template>
	<!-- The region and the year stay in view, in the rows and in the footer. -->
	<div class="pins">
		<Table
			:rows="regions"
			:columns="columns"
			:default-column-pinning="{ start: ['region'], end: ['year'] }"
			aria-label="Sales by month"
		/>
	</div>
</template>

<style scoped>
.pins {
	max-inline-size: 440px;
	overflow-x: auto;
}
.pins :deep([data-slot='table']) {
	inline-size: max-content;
	table-layout: fixed;
	border-collapse: separate;
	border-spacing: 0;
}
.pins :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
/* A pinned cell sticks at its offset, over an opaque background. */
.pins :deep([data-slot='table-cell'][data-pinned]) {
	position: sticky;
	z-index: 1;
	background: Canvas;
}
.pins :deep([data-pinned='start']) {
	inset-inline-start: var(--table-pin-offset);
}
.pins :deep([data-pinned='end']) {
	inset-inline-end: var(--table-pin-offset);
}
/* A line between the pinned columns and the ones that scroll. */
.pins :deep([data-pinned='start'][data-pinned-edge]) {
	box-shadow: inset -2px 0 0 GrayText;
}
.pins :deep([data-pinned='end'][data-pinned-edge]) {
	box-shadow: inset 2px 0 0 GrayText;
}
</style>
```

Scroll the months sideways: Region and Year stay, and the footer totals of Year stay with them.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `columnPinning`, `defaultColumnPinning` | `{ start?: ids, end?: ids }`: the columns at each edge, in order |
| `onColumnPinningChange(value, details)` | Runs for each change |

On a column: `lead`.

### Methods

| Method | What it does |
| --- | --- |
| `pinColumn(columnId, side)` | Pins a column to `'start'` or `'end'`, or frees it with `null` |
| `resetColumnPinning()` | Brings the pins back to what the table started with |

### Attributes

- `data-pinned` (`start` or `end`) on a pinned cell and its column, and `data-pinned-edge` on the last pinned cell before the free ones.
- `--table-pin-offset` on a pinned cell: how far it sticks from its edge.
- `--table-pin-start-size` and `--table-pin-end-size` on the head, the body and the foot.
- `data-lead` on the cells of a lead column.

### Names

- **Types:** `ColumnPinning`, `ColumnPin`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Columns tiles of the sink](https://ui-sdk-table.fdts.dev/?page=sink&only=columns).
