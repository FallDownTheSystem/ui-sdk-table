# Tree rows

Nest child rows under a row that opens and closes.

A tree is for data that holds data of its own kind: folders and files, regions and offices, a task and its steps, an assembly and its parts. Turn it on with `getChildren(row)`, which gives the child rows of a row.

```vue title="tree.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Entry = { id: string; name: string; size?: number; children?: Entry[] }

const files: Entry[] = [
	{
		id: 'src',
		name: 'src',
		children: [
			{ id: 'src/main.ts', name: 'main.ts', size: 1.2 },
			{ id: 'src/app.vue', name: 'app.vue', size: 4.8 },
		],
	},
	{
		id: 'docs',
		name: 'docs',
		children: [{ id: 'docs/guide.md', name: 'guide.md', size: 9.5 }],
	},
	{ id: 'package.json', name: 'package.json', size: 0.9 },
]

const getChildren = (entry: Entry) => entry.children

const columns: ColumnDef<Entry>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{
		id: 'size',
		header: 'Size',
		sortable: true,
		format: 'decimal',
		formatOptions: { suffix: ' kB' },
	},
]
</script>

<template>
	<Table
		:rows="files"
		:columns="columns"
		:get-children="getChildren"
		:default-expanded="['src']"
		aria-label="Files of a project"
	>
		<template #col-name="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Folder ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
	</Table>
</template>
```

Press the arrow before docs to open the folder. Sort by Size: the child rows sort inside their folder.

## What it does

- **Nesting.** `getChildren(row)` gives the child rows of a row. With it, the table is a tree.
- **Open and close.** `expanded` holds the ids of the open rows. A child row shows when every row above it is open.
- **Sort inside the parent.** A sort orders the child rows inside their parent, unless `sortChildren` is false.
- **Roles.** The root has the role `treegrid`, and each row has `aria-level`, `aria-posinset` and `aria-setsize`, and `aria-expanded` when it has child rows.
- **Your own button.** Custom cell content gets what it needs to render the button that opens a row.

## Use it

### Give each row an id and its children

Each row needs a stable id: its `id` property, or what `getRowId(row, index, parent)` returns. The table never copies or changes a row object. In a tree, `parent` is the node of the row above, so an id can add the id of the parent when the same object sits in two places.

```ts
getChildren: (entry) => entry.children,
getRowId: (part, index, parent) => (parent ? `${parent.id}/${part.code}` : part.code),
```

Define `getChildren` once, beside the data, and pass that function at each render. A new function builds every row again, as new `rows` do, and a listener of `subscribe` hears new rows: an owner that renders the view and passes a new function each time never stops.

### Keep the open rows, if you need them

`expanded` holds the ids of the open rows. Start with `defaultExpanded`, or hold it yourself with `expanded` and `onExpandedChange`, as every state of the table works ([State and events](./state-and-events.md)).

### Render the button

Custom [cell content](./cells-and-slots.md) receives `expandable`, `expanded`, `level` and `toggleExpanded`. Use them to render the button that opens a row, and `level` (from 0) to indent it. The reference table renders such a button itself.

## Keep the order of the children

`sortChildren: false` keeps the child rows in their order: a sort orders the top rows only. Use it where the order of the children means something, such as the lessons of a course.

```vue title="sort-children.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Part = { id: string; title: string; minutes: number; children?: Part[] }

// The lessons of a course: a module sorts, the lessons in it keep the order of the course.
const course: Part[] = [
	{
		id: 'm1',
		title: 'Basics',
		minutes: 50,
		children: [
			{ id: 'm1/1', title: '1. Install', minutes: 10 },
			{ id: 'm1/2', title: '2. First table', minutes: 25 },
			{ id: 'm1/3', title: '3. Columns', minutes: 15 },
		],
	},
	{
		id: 'm2',
		title: 'Editing',
		minutes: 35,
		children: [
			{ id: 'm2/1', title: '1. Edit a cell', minutes: 20 },
			{ id: 'm2/2', title: '2. Check a value', minutes: 15 },
		],
	},
	{ id: 'm3', title: 'Wrap up', minutes: 5 },
]

const getChildren = (part: Part) => part.children

const columns: ColumnDef<Part>[] = [
	{ id: 'title', header: 'Lesson', sortable: true },
	{ id: 'minutes', header: 'Minutes', sortable: true, format: 'integer' },
]

const sortChildren = shallowRef(false)
</script>

<template>
	<label class="bar">
		<input v-model="sortChildren" type="checkbox" />
		Sort the lessons inside a module too
	</label>
	<Table
		:rows="course"
		:columns="columns"
		:get-children="getChildren"
		:sort-children="sortChildren"
		:default-expanded="['m1', 'm2']"
		aria-label="Lessons of a course"
	>
		<template #col-title="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Module ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
	</Table>
</template>

<style scoped>
.bar {
	display: flex;
	gap: 6px;
	align-items: center;
	margin-block-end: 8px;
}
</style>
```

Sort by Minutes: the modules change places, but the lessons inside Basics stay 1, 2, 3. Check the box and sort again: the lessons sort too.

## Open rows from code

`expand(rowId)`, `collapse(rowId)` and `toggleExpanded(rowId)` change one row. Each throws for a row that cannot open. A child row shows only when every row above it is open, so open the parents too.

```ts
controller.expand('eu')
controller.expand('eu/de')
```

```vue title="from-code.vue"
<script setup lang="ts">
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Place = { id: string; name: string; people: number; children?: Place[] }

const places: Place[] = [
	{
		id: 'eu',
		name: 'Europe',
		people: 140,
		children: [
			{
				id: 'eu/de',
				name: 'Germany',
				people: 90,
				children: [
					{ id: 'eu/de/ber', name: 'Berlin', people: 60 },
					{ id: 'eu/de/muc', name: 'Munich', people: 30 },
				],
			},
			{ id: 'eu/pt', name: 'Portugal', people: 50 },
		],
	},
	{
		id: 'as',
		name: 'Asia',
		people: 45,
		children: [{ id: 'as/jp', name: 'Japan', people: 45 }],
	},
]

const getChildren = (place: Place) => place.children

const columns: ColumnDef<Place>[] = [
	{ id: 'name', header: 'Office' },
	{ id: 'people', header: 'People', format: 'integer' },
]

const controller = createTableController()
const open = shallowRef<readonly string[]>([])
// A child row shows only when every row above it is open.
const showGermany = () => {
	controller.expand('eu')
	controller.expand('eu/de')
}
</script>

<template>
	<div role="toolbar" aria-label="Open offices" class="buttons">
		<button type="button" @click="showGermany">Show Germany</button>
		<button type="button" @click="controller.toggleExpanded('as')">Toggle Asia</button>
		<button type="button" @click="controller.collapse('eu')">Close Europe</button>
	</div>
	<Table
		v-model:expanded="open"
		:rows="places"
		:columns="columns"
		:controller="controller"
		:get-children="getChildren"
		aria-label="Offices by region"
	>
		<template #col-name="{ text, expandable, expanded, level, toggleExpanded }">
			<span :style="{ paddingInlineStart: `${level * 1.25}em` }">
				<button
					v-if="expandable"
					type="button"
					:aria-expanded="expanded"
					:aria-label="`Region ${text}`"
					@click="toggleExpanded"
				>
					{{ expanded ? '▾' : '▸' }}
				</button>
				{{ text }}
			</span>
		</template>
	</Table>
	<p>Open: {{ open.length ? open.join(', ') : 'none' }}</p>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}
</style>
```

Press Show Germany: Europe and Germany open, and Berlin and Munich show. Press Close Europe: Europe closes, and the line under the table still lists eu/de, which opens again with Europe.

## Open everything

`expandAll()` opens every tree row and group in one change; a detail row stays as it is. `collapseAll()` closes every row, detail rows too. The view says whether there is something to open (`hasExpandable`) and whether something is open (`hasExpanded`), so the buttons know when they do nothing.

```vue title="expand-all.vue"
<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'

type Task = { id: string; title: string; owner: string; children?: Task[] }

const tasks: Task[] = [
	{
		id: 'launch',
		title: 'Launch the shop',
		owner: 'Mira',
		children: [
			{
				id: 'launch/site',
				title: 'Build the site',
				owner: 'Jonah',
				children: [
					{ id: 'launch/site/cart', title: 'Cart', owner: 'Jonah' },
					{ id: 'launch/site/pay', title: 'Payments', owner: 'Ines' },
				],
			},
			{ id: 'launch/photos', title: 'Take photos', owner: 'Tomas' },
		],
	},
	{
		id: 'stock',
		title: 'Fill the stock',
		owner: 'Ines',
		children: [{ id: 'stock/order', title: 'Order from suppliers', owner: 'Ines' }],
	},
]

const getChildren = (task: Task) => task.children

const columns: ColumnDef<Task>[] = [
	{ id: 'title', header: 'Task' },
	{ id: 'owner', header: 'Owner' },
]

const controller = createTableController()
const view = useTableView(controller)
</script>

<template>
	<div role="toolbar" aria-label="Open tasks" class="buttons">
		<button type="button" :disabled="!view?.hasExpandable" @click="controller.expandAll()">
			Expand all
		</button>
		<button type="button" :disabled="!view?.hasExpanded" @click="controller.collapseAll()">
			Collapse all
		</button>
	</div>
	<Table
		:rows="tasks"
		:columns="columns"
		:controller="controller"
		:get-children="getChildren"
		aria-label="Tasks and their steps"
	>
		<template #col-title="{ text, expandable, expanded, level, toggleExpanded }">
			<span :style="{ paddingInlineStart: `${level * 1.25}em` }">
				<button
					v-if="expandable"
					type="button"
					:aria-expanded="expanded"
					:aria-label="`Task ${text}`"
					@click="toggleExpanded"
				>
					{{ expanded ? '▾' : '▸' }}
				</button>
				{{ text }}
			</span>
		</template>
	</Table>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
</style>
```

Press Expand all: every task and step shows, Cart and Payments too. Press Collapse all: only the two top tasks are left, and the button turns off.

## Examples

### Parts of a bike

A bill of materials where the same screw sits in two assemblies. `getRowId` adds the id of the parent, so each place of the screw has its own id, and a style indents the child rows by their `aria-level`.

```vue title="parts.vue"
<script setup lang="ts">
import { Table, type ColumnDef, type DataRow } from '@ui-sdk-table/vue'

type Part = { code: string; name: string; count: number; price: number; parts?: Part[] }

// The same screw sits in two assemblies, so its code alone is no id: the id adds the parent.
const screw = { code: 'S-4', name: 'Screw M4', count: 8, price: 0.05 }
const bike: Part[] = [
	{
		code: 'F-1',
		name: 'Frame',
		count: 1,
		price: 180,
		parts: [{ code: 'F-1a', name: 'Fork', count: 1, price: 60 }, screw],
	},
	{
		code: 'W-2',
		name: 'Wheel',
		count: 2,
		price: 45,
		parts: [
			{ code: 'W-2a', name: 'Rim', count: 1, price: 20 },
			{ code: 'W-2b', name: 'Spoke', count: 32, price: 0.4 },
			screw,
		],
	},
	{ code: 'B-3', name: 'Bell', count: 1, price: 6 },
]

const getRowId = (part: Part, _index: number, parent: DataRow<Part> | null) =>
	parent ? `${parent.id}/${part.code}` : part.code

const money = { currency: 'EUR', showUnit: true }
const getChildren = (part: Part) => part.parts

const columns: ColumnDef<Part>[] = [
	{ id: 'name', header: 'Part', sortable: true },
	{ id: 'code', header: 'Code' },
	{ id: 'count', header: 'Count', format: 'integer', sortable: true },
	{ id: 'price', header: 'Price', format: 'currency', formatOptions: money, sortable: true },
]
</script>

<template>
	<Table
		:rows="bike"
		:columns="columns"
		:get-row-id="getRowId"
		:get-children="getChildren"
		:default-expanded="['F-1', 'W-2']"
		aria-label="Parts of a bike"
	>
		<template #col-name="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Assembly ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			{{ text }}
		</template>
	</Table>
</template>

<style scoped>
/* A child row is indented by its aria-level. */
:deep(tr[aria-level='2'] > :first-child) {
	padding-inline-start: 2em;
}
</style>
```

Sort by Price: Frame and Wheel change order, and the parts inside each sort among themselves. Screw M4 shows under both assemblies.

### Org chart

Who reports to whom, three levels deep. A computed column counts the direct reports, and one style rule for each `aria-level` indents the rows.

```vue title="org-chart.vue"
<script setup lang="ts">
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Person = { id: string; name: string; role: string; reports?: Person[] }

const company: Person[] = [
	{
		id: 'nora',
		name: 'Nora Lind',
		role: 'Chief executive',
		reports: [
			{
				id: 'omar',
				name: 'Omar Haddad',
				role: 'Head of product',
				reports: [
					{ id: 'pia', name: 'Pia Berg', role: 'Designer' },
					{ id: 'raf', name: 'Raf Costa', role: 'Engineer' },
					{ id: 'sun', name: 'Sun Li', role: 'Engineer' },
				],
			},
			{
				id: 'tess',
				name: 'Tess Moreau',
				role: 'Head of sales',
				reports: [{ id: 'udo', name: 'Udo Klein', role: 'Account manager' }],
			},
		],
	},
]

const getChildren = (person: Person) => person.reports

const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'role', header: 'Role' },
	{ id: 'team', header: 'Team', value: (person) => person.reports?.length ?? 0, format: 'integer' },
]

const controller = createTableController()
</script>

<template>
	<Table
		:rows="company"
		:columns="columns"
		:controller="controller"
		:get-children="getChildren"
		:default-expanded="['nora']"
		aria-label="Who reports to whom"
	>
		<template #col-name="{ text, expandable, expanded, toggleExpanded }">
			<button
				v-if="expandable"
				type="button"
				:aria-expanded="expanded"
				:aria-label="`Team of ${text}`"
				@click="toggleExpanded"
			>
				{{ expanded ? '▾' : '▸' }}
			</button>
			<span v-else class="leaf" aria-hidden="true">•</span>
			{{ text }}
		</template>
	</Table>
	<button type="button" @click="controller.expandAll()">Show everyone</button>
</template>

<style scoped>
/* The level of a row is its aria-level: one rule per level indents it. */
:deep(tr[aria-level='2'] > :first-child) {
	padding-inline-start: 1.5em;
}
:deep(tr[aria-level='3'] > :first-child) {
	padding-inline-start: 3em;
}
:deep(tr[aria-level='1']) {
	font-weight: 600;
}
.leaf {
	display: inline-block;
	inline-size: 1.6em;
	text-align: center;
}
</style>
```

Press Team of Omar Haddad: his three reports show, one level further in. Press Show everyone to open Tess Moreau's team too.

## Keyboard

| Key | What it does |
| --- | --- |
| Enter | On a cell of a row with child rows, opens or closes it |

A key from a control inside the cell, such as the button that opens the row, belongs to that control.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `getChildren(row)` | The child rows of a row. With it, the table is a tree |
| `getRowId(row, index, parent)` | A stable id for a row. Without it, the `id` property of the row is used |
| `sortChildren` | Also sort the child rows of each row. Defaults to true |
| `expanded`, `defaultExpanded` | The ids of the open rows |
| `onExpandedChange(value, details)` | Runs when a row opens or closes |

### Methods

| Method | What it does |
| --- | --- |
| `expand(rowId)` | Opens a row. It throws for a row that cannot open |
| `collapse(rowId)` | Closes a row. It throws for a row that cannot open |
| `toggleExpanded(rowId, event?)` | Opens a closed row and closes an open one |
| `expandAll()` | Opens every tree row and group, in one change. A detail row stays as it is |
| `collapseAll()` | Closes every row and group, detail rows too, in one change |

### View

| Field | What it holds |
| --- | --- |
| `expanded` | The ids of the open rows |
| `hasExpandable` | Whether the table has a group or a row with child rows: what `expandAll` opens |
| `hasExpanded` | Whether one of them is open now |

### Attributes

- The root has the role `treegrid`.
- A row of a tree has `aria-level`, `aria-posinset` and `aria-setsize`, and `aria-expanded` when it has child rows. An open row has `data-expanded`.
- Cell content receives `expandable`, `expanded`, `level` and `toggleExpanded`.

### Names

- **Types:** `TableRow`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=rows).
