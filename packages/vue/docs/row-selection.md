# Row selection

Let a person select one row or many, with a checkbox, Space or code.

A selection is how a person points at rows to act on together: mails to archive, tickets to close, a plan to buy, a colleague to assign. Turn it on with `selection`, as `'single'` or `'multiple'`.

```vue title="select.vue"
<script setup lang="ts">
import { Checkbox, CheckboxIndicator } from '@ui-sdk/vue/checkbox'
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Mail = { id: string; from: string; subject: string; locked: boolean }

const mails: Mail[] = [
	{ id: 'm1', from: 'Ada', subject: 'The plan for May', locked: false },
	{ id: 'm2', from: 'Tomas', subject: 'Invoice 1042', locked: true },
	{ id: 'm3', from: 'Maya', subject: 'Photos of the trip', locked: false },
	{ id: 'm4', from: 'Leo', subject: 'Lunch on Friday?', locked: false },
]

const columns: ColumnDef<Mail>[] = [
	// A lead column stays first, and holds the checkbox of its row.
	{ id: 'pick', header: 'Pick', lead: true, hideable: false, searchable: false },
	{ id: 'from', header: 'From' },
	{ id: 'subject', header: 'Subject' },
]

// A locked mail cannot be picked.
const canSelect = (mail: Mail) => !mail.locked
const controller = createTableController()
const view = useTableView(controller)
const selected = shallowRef<string[]>([])

const all = computed(() => {
	const open = view.value?.selectable.length ?? 0
	if (selected.value.length === 0) return false
	return selected.value.length === open ? true : 'indeterminate'
})
</script>

<template>
	<p role="status">{{ selected.length }} picked</p>
	<Table
		v-model:selected="selected"
		:rows="mails"
		:columns="columns"
		:controller="controller"
		:can-select="canSelect"
		selection="multiple"
		aria-label="Inbox"
	>
		<template #header-pick>
			<Checkbox
				:checked="all"
				aria-label="Pick every mail"
				@checked-change="
					(on) => (on === true ? controller.selectAll() : controller.clearSelection())
				"
			>
				<CheckboxIndicator v-slot="{ state }">
					<svg
						aria-hidden="true"
						width="16"
						height="16"
						viewBox="0 0 16 16"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path :d="state.indeterminate ? 'M4 8h8' : 'M3.5 8.5 6.5 11.5 12.5 4.5'" />
					</svg>
				</CheckboxIndicator>
			</Checkbox>
		</template>
		<template #col-pick="{ row, selected: on, toggleSelected }">
			<Checkbox
				v-if="canSelect(row)"
				:checked="on"
				:aria-label="`Pick the mail from ${row.from}`"
				@checked-change="toggleSelected()"
			>
				<CheckboxIndicator>
					<svg
						aria-hidden="true"
						width="16"
						height="16"
						viewBox="0 0 16 16"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
					</svg>
				</CheckboxIndicator>
			</Checkbox>
		</template>
	</Table>
</template>
```

Check Ada and Maya. The box in the header shows that some mails are picked; press it to pick every mail that is not locked. The mail from Tomas is locked.

## What it does

- **Single or multiple.** `selection="single"` keeps one row at a time, and a new choice takes the place of the old one. `'multiple'` keeps as many as the person picks. Without `selection`, rows cannot be selected.
- **Rows that stay out.** `canSelect(row)` keeps a row out of every selection: from a checkbox, a key, `selectAll` and code.
- **Keyboard.** Space on a row selects it or takes it out; with Shift, it selects the rows from the last one. Space on a group row selects the rows of the group.
- **Checkboxes.** Custom cell content gets `selected` and `toggleSelected(event?)`, so a checkbox in a column that leads stays in step.
- **Attributes.** A selected row has `aria-selected="true"` and `data-selected`, so a style tints it and a screen reader hears it.
- **Hidden rows keep it.** A selected row that a filter hides stays selected: the person did not see it go.

## Use it

### Turn it on

Give the table `selection`. A press on a row does not select it; Space does, and a checkbox does through `toggleSelected`.

```ts
selection: 'multiple'
```

### Keep the selection, if you need it

The state is `selected`: the ids of the selected rows. Leave it to the table, or hold it yourself with `selected` and `onSelectedChange`, as every state of the table works ([State and events](./state-and-events.md)). The view has it too, as `selected`.

### Show it

Put a checkbox in a column with `lead: true`, so it stays first, and render it with custom [cell content](./cells-and-slots.md): it receives `selected` and `toggleSelected(event?)`. Style the row by its attribute:

```css
[data-slot='table-row'][data-selected] {
	background: color-mix(in oklab, royalblue 18%, Canvas);
}
```

## One row or many

With `selection: 'single'`, a choice takes the place of the one before, and `selected` holds one id at most. Use it for a choice that is one thing: a plan, an address, a file to open. `selectAll` needs `'multiple'`, and so does `selectRows` with more than one id.

```vue title="single.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Plan = { id: string; name: string; seats: number; price: number }

const plans: Plan[] = [
	{ id: 'solo', name: 'Solo', seats: 1, price: 9 },
	{ id: 'team', name: 'Team', seats: 10, price: 49 },
	{ id: 'office', name: 'Office', seats: 50, price: 199 },
	{ id: 'campus', name: 'Campus', seats: 500, price: 990 },
]

const columns: ColumnDef<Plan>[] = [
	{ id: 'name', header: 'Plan' },
	{ id: 'seats', header: 'Seats', format: 'integer' },
	{ id: 'price', header: 'Per month', format: 'currency', formatOptions: { currency: 'EUR' } },
]

// With 'single', a new choice takes the place of the old one.
const selected = shallowRef<string[]>(['team'])
const plan = computed(() => plans.find((item) => item.id === selected.value[0]))
</script>

<template>
	<Table
		v-model:selected="selected"
		:rows="plans"
		:columns="columns"
		selection="single"
		locale="en-US"
		aria-label="Plans"
	/>
	<p data-testid="plan">{{ plan ? `Plan: ${plan.name}` : 'No plan is chosen.' }}</p>
</template>

<style scoped>
:deep([data-slot='table-row'][data-selected]) {
	background: color-mix(in oklab, seagreen 18%, Canvas);
}
</style>
```

Press the Solo plan and press Space: Solo takes the place of Team, and the line under the table says Plan: Solo. Press the down arrow to Office and press Space: Office takes its place.

## Keep rows out

`canSelect(row)` says which rows can be selected. A row that it refuses has no `aria-selected` at all, Space and `selectAll` pass over it, and `select`, `toggleSelected` and `selectRows` throw for it with a message that names the row.

```vue title="keys.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Photo = { id: string; name: string; size: string; shared: boolean }

const photos: Photo[] = [
	{ id: 'p1', name: 'Harbour at dawn', size: '4.2 MB', shared: false },
	{ id: 'p2', name: 'Market stalls', size: '3.8 MB', shared: false },
	{ id: 'p3', name: 'Ferry deck', size: '5.1 MB', shared: true },
	{ id: 'p4', name: 'Lighthouse', size: '2.9 MB', shared: false },
	{ id: 'p5', name: 'Fish supper', size: '3.3 MB', shared: false },
	{ id: 'p6', name: 'Cliff path', size: '4.7 MB', shared: false },
]

const columns: ColumnDef<Photo>[] = [
	{ id: 'name', header: 'Photo' },
	{ id: 'size', header: 'Size' },
]

// A shared photo is already out; it cannot be picked again.
const canSelect = (photo: Photo) => !photo.shared
const selected = shallowRef<string[]>([])
</script>

<template>
	<Table
		v-model:selected="selected"
		:rows="photos"
		:columns="columns"
		:can-select="canSelect"
		selection="multiple"
		aria-label="Photos"
	/>
	<p data-testid="picked">Picked: {{ selected.join(', ') || 'none' }}</p>
</template>

<style scoped>
:deep([data-slot='table-row'][data-selected]) {
	background: color-mix(in oklab, royalblue 18%, Canvas);
}
/* A row that cannot be selected has no aria-selected at all. */
:deep([data-slot='table-body'] [data-slot='table-row']:not([aria-selected])) {
	color: GrayText;
}
</style>
```

Press Harbour at dawn, press Space, then press the down arrow three times and press Shift with Space: the four photos from Harbour to Lighthouse are picked, except Ferry deck, which is shared and greyed out.

## Select from code

`select(rowId)` selects one row in place of the selection. `toggleSelected(rowId, event?)` adds a row or takes it away. `selectRows(rowIds)` adds rows beside the selected ones, and `deselectRows(rowIds)` takes rows out, each in one change. `selectAll()` selects the rows that pass the filters and can be selected: `selectable` of the view. `clearSelection()` takes every row out.

```ts
controller.selectRows(['i2', 'i4'])
controller.deselectRows(['i1', 'i5'])
controller.select('i3')
```

```vue title="from-code.vue"
<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'

type Invoice = { id: string; customer: string; amount: number; state: string }

const invoices: Invoice[] = [
	{ id: 'i1', customer: 'Northway', amount: 480, state: 'Paid' },
	{ id: 'i2', customer: 'Sola', amount: 1250, state: 'Late' },
	{ id: 'i3', customer: 'Arc', amount: 90, state: 'Open' },
	{ id: 'i4', customer: 'Brightside', amount: 615, state: 'Late' },
	{ id: 'i5', customer: 'Fernhill', amount: 330, state: 'Paid' },
]

const columns: ColumnDef<Invoice>[] = [
	{ id: 'customer', header: 'Customer' },
	{ id: 'amount', header: 'Amount', format: 'integer' },
	{ id: 'state', header: 'State' },
]

const controller = createTableController()
const view = useTableView(controller)
const late = invoices.filter((invoice) => invoice.state === 'Late').map((invoice) => invoice.id)
const paid = invoices.filter((invoice) => invoice.state === 'Paid').map((invoice) => invoice.id)
</script>

<template>
	<div role="toolbar" aria-label="Select" class="buttons">
		<button type="button" @click="controller.selectRows(late)">Add the late ones</button>
		<button type="button" @click="controller.deselectRows(paid)">Drop the paid ones</button>
		<button type="button" @click="controller.select('i3')">Only Arc</button>
		<button type="button" @click="controller.selectAll()">All</button>
		<button type="button" @click="controller.clearSelection()">None</button>
	</div>
	<Table
		:rows="invoices"
		:columns="columns"
		:controller="controller"
		selection="multiple"
		aria-label="Invoices"
	/>
	<p data-testid="selected">Selected: {{ view?.selected.join(', ') || 'none' }}</p>
</template>

<style scoped>
.buttons {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}
:deep([data-slot='table-row'][data-selected]) {
	background: color-mix(in oklab, royalblue 18%, Canvas);
}
</style>
```

Press Add the late ones: Sola and Brightside are selected. Press All, then Drop the paid ones: Northway and Fernhill go, and the line reads i2, i3, i4. Press Only Arc: i3 alone.

An agent selects rows with the same methods. See [Agents](./agents.md).

## Group rows

With `selection: 'multiple'` and [groups](./groups-and-totals.md), Space on a group row selects the rows of the group that can be selected, or takes them all out when every one of them is selected. The rows of other groups stay as they are. A group row holds no row of its own, so it has no `aria-selected`.

```vue title="groups.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Item = { id: string; aisle: string; name: string; qty: number }

const items: Item[] = [
	{ id: 'a1', aisle: 'Fruit', name: 'Apples', qty: 6 },
	{ id: 'a2', aisle: 'Fruit', name: 'Pears', qty: 4 },
	{ id: 'a3', aisle: 'Fruit', name: 'Lemons', qty: 2 },
	{ id: 'b1', aisle: 'Bakery', name: 'Rye bread', qty: 1 },
	{ id: 'b2', aisle: 'Bakery', name: 'Rolls', qty: 8 },
	{ id: 'c1', aisle: 'Dairy', name: 'Milk', qty: 2 },
	{ id: 'c2', aisle: 'Dairy', name: 'Butter', qty: 1 },
]

const columns: ColumnDef<Item>[] = [
	{ id: 'aisle', header: 'Aisle' },
	{ id: 'name', header: 'Item' },
	{ id: 'qty', header: 'Qty', format: 'integer' },
]

const groupBy = ['aisle']
const open = ['group/aisle=Fruit', 'group/aisle=Bakery', 'group/aisle=Dairy']
const selected = shallowRef<string[]>([])
</script>

<template>
	<Table
		v-model:selected="selected"
		:rows="items"
		:columns="columns"
		:group-by="groupBy"
		:default-expanded="open"
		:default-column-visibility="{ aisle: false }"
		selection="multiple"
		aria-label="Shopping list"
	/>
	<p data-testid="basket">In the basket: {{ selected.length }} of {{ items.length }}</p>
</template>

<style scoped>
:deep([data-slot='table-row'][data-selected]) {
	background: color-mix(in oklab, seagreen 18%, Canvas);
}
</style>
```

Press the Fruit group row and press Space: the three fruits are selected and the line says 3 of 7. Press the down arrow twice to Pears and press Space: Pears goes. Back on Fruit, Space selects the three again.

## Respond to a change

`onSelectedChange(value, details)` runs for every change. `details.reason` says how it came: `list-navigation` for Space, `item-press` for `toggleSelected` with the event of a press, `imperative` for code. `details.cancel()` refuses the change.

## Ranges of cells

With `cellSelection`, a person selects a block of cells rather than rows: Shift with an arrow, or a drag. Its cells have `data-selected` and `data-range-edge`, and its state is `cellRange`; see [Cell range](./cell-range.md). Control or Command with C copies it as text, with tabs between cells and line breaks between rows, and with `editable` too, Control or Command with V pastes into it; see [Copy and paste](./copy-and-paste.md). Both can be on with `selection`: Space on a row still selects the row.

## Examples

### Bulk actions bar

A list of tickets where the bar above the table turns into actions while rows are selected. Each action changes the rows of the owner and clears the selection.

```vue title="bulk.vue"
<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Ticket = { id: string; title: string; reporter: string; state: 'Open' | 'Closed' }

const tickets = shallowRef<Ticket[]>([
	{ id: 't1', title: 'Login page is slow', reporter: 'Ada', state: 'Open' },
	{ id: 't2', title: 'Typo in the footer', reporter: 'Ben', state: 'Open' },
	{ id: 't3', title: 'Export misses dates', reporter: 'Cleo', state: 'Open' },
	{ id: 't4', title: 'Dark mode flickers', reporter: 'Dev', state: 'Closed' },
	{ id: 't5', title: 'Search ignores accents', reporter: 'Eli', state: 'Open' },
])

const columns: ColumnDef<Ticket>[] = [
	{ id: 'pick', header: 'Pick', lead: true, hideable: false, searchable: false },
	{ id: 'title', header: 'Title' },
	{ id: 'reporter', header: 'Reporter' },
	{ id: 'state', header: 'State' },
]

const controller = createTableController()
const view = useTableView(controller)
const selected = shallowRef<string[]>([])
const count = computed(() => selected.value.length)

function close() {
	const ids = new Set(selected.value)
	tickets.value = tickets.value.map((t): Ticket => (ids.has(t.id) ? { ...t, state: 'Closed' } : t))
	controller.clearSelection()
}
function remove() {
	const ids = new Set(selected.value)
	tickets.value = tickets.value.filter((t) => !ids.has(t.id))
	controller.clearSelection()
}
</script>

<template>
	<div v-if="count" role="toolbar" aria-label="Selected tickets" class="bar">
		<span>{{ count }} selected</span>
		<button type="button" @click="close">Close</button>
		<button type="button" @click="remove">Delete</button>
		<button type="button" @click="controller.clearSelection()">Cancel</button>
	</div>
	<p v-else class="bar">{{ view?.dataRowCount ?? 0 }} tickets</p>
	<Table
		v-model:selected="selected"
		:rows="tickets"
		:columns="columns"
		:controller="controller"
		selection="multiple"
		aria-label="Tickets"
	>
		<template #col-pick="{ row, selected: on, toggleSelected }">
			<input
				type="checkbox"
				:checked="on"
				:aria-label="`Pick ${row.title}`"
				@change="toggleSelected()"
			/>
		</template>
	</Table>
</template>

<style scoped>
.bar {
	display: flex;
	gap: 8px;
	align-items: center;
	min-block-size: 2.2em;
	margin: 0 0 8px;
}
</style>
```

Check Login page is slow and Typo in the footer: the bar reads 2 selected. Press Close: both tickets turn Closed, and the bar shows the count of tickets again.

### Assign to a person

A picker with `selection: 'single'` and `canSelect`: a person who is away cannot be chosen, and the button names the choice.

```vue title="picker.vue"
<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Person = { id: string; name: string; team: string; away: boolean }

const people: Person[] = [
	{ id: 'p1', name: 'Ada Lindqvist', team: 'Design', away: false },
	{ id: 'p2', name: 'Leo Brandt', team: 'Support', away: true },
	{ id: 'p3', name: 'Maya Okafor', team: 'Engineering', away: false },
	{ id: 'p4', name: 'Tomas Reyes', team: 'Sales', away: false },
	{ id: 'p5', name: 'Nina Sato', team: 'Engineering', away: true },
]

const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'team', header: 'Team' },
	{ id: 'away', header: 'Status', value: (person) => (person.away ? 'Away' : 'In') },
]

// Someone who is away cannot take the ticket.
const canSelect = (person: Person) => !person.away
const selected = shallowRef<string[]>([])
const assigned = shallowRef<Person>()
const choice = computed(() => people.find((person) => person.id === selected.value[0]))
</script>

<template>
	<p data-testid="assignee">Ticket 1042 goes to: {{ assigned?.name ?? 'nobody yet' }}</p>
	<Table
		v-model:selected="selected"
		:rows="people"
		:columns="columns"
		:can-select="canSelect"
		selection="single"
		aria-label="Assign to"
	/>
	<div class="actions">
		<button type="button" :disabled="!choice" @click="assigned = choice">
			Assign{{ choice ? ` to ${choice.name}` : '' }}
		</button>
	</div>
</template>

<style scoped>
.actions {
	margin-block-start: 8px;
}
:deep([data-slot='table-row'][data-selected]) {
	background: color-mix(in oklab, royalblue 18%, Canvas);
}
:deep([data-slot='table-body'] [data-slot='table-row']:not([aria-selected])) {
	color: GrayText;
}
</style>
```

Press Maya Okafor and press Space: the button reads Assign to Maya Okafor. Press it: the line above the table says the ticket goes to Maya. Leo Brandt is away, and Space on his row does nothing.

## Keyboard

| Key | What it does |
| --- | --- |
| Space on a row | Selects the row, or takes it out, with `selection` |
| Shift with Space on a row | Selects the rows from the last one, with `selection="multiple"` |
| Space on a group row | Selects the rows of the group, with `selection="multiple"` |

The keys that move between cells are on [Grid focus](./grid-focus.md#keyboard).

## API reference

### Options

| Option | What it does |
| --- | --- |
| `selection` | `'single'` or `'multiple'`. Without it, rows cannot be selected |
| `canSelect(row)` | Which rows can be selected |
| `selected`, `defaultSelected` | The ids of the selected rows |
| `onSelectedChange(value, details)` | Runs for every change |

### Methods

| Method | What it does |
| --- | --- |
| `select(rowId)` | Selects one row in place of the selection |
| `toggleSelected(rowId, event?)` | Adds a row to the selection, or takes it away |
| `selectRows(rowIds)` | Selects rows beside the selected ones, in one change |
| `deselectRows(rowIds)` | Takes rows out of the selection, in one change |
| `selectAll()` | Selects every row that passes the filters and can be selected. Needs `'multiple'` |
| `clearSelection()` | Takes every row out of the selection |

### View

| Field | What it holds |
| --- | --- |
| `selected` | The ids of the selected rows |
| `selectable` | The ids of the rows that `selectAll` selects |

### Attributes

- `aria-selected` on a row that can be selected (`"true"` or `"false"`), and `data-selected` on a selected row.

### Names

- **Slot props:** `selected` and `toggleSelected(event?)` of custom cell content.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For props, events and scoped slots, see the [Vue API reference](./api-vue.md).

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=rows).
