# Sort, filter and search

Sort by one or more columns, filter each column, and search every column with a pause in the typing.

The rows pass a sort, then the filters. Sort is first on purpose: a filter keeps the order of its input, so a key in the search field never sorts. The `sort` and `filter` states hold what a person chose.

## Sort

A column with `sortable: true` gets a button in its header. A press sorts up, the next press down, and the third press takes the sort away.

```ts title="sort.ts"
import { type ColumnDef } from 'ui-sdk-table-core'

import { defineReferenceTable, type ReferenceTableElement } from 'ui-sdk-table-web/reference'

type Runner = { id: string; name: string; club: string; time: number }

const runners: Runner[] = [
	{ id: 'r1', name: 'Jack Ellis', club: 'Harriers', time: 34.12 },
	{ id: 'r2', name: 'Ivy Adams', club: 'Striders', time: 33.48 },
	{ id: 'r3', name: 'Cleo Vance', club: 'Harriers', time: 35.02 },
	{ id: 'r4', name: 'Ben Nolan', club: 'Striders', time: 32.57 },
	{ id: 'r5', name: 'Rosa Diaz', club: 'Pacers', time: 33.9 },
]

const columns: ColumnDef<Runner>[] = [
	{ id: 'name', header: 'Runner', sortable: true },
	{ id: 'club', header: 'Club', sortable: true },
	{
		id: 'time',
		header: '10 km',
		sortable: true,
		format: 'decimal',
		formatOptions: { suffix: ' min' },
	},
]

export default function mount(host: HTMLElement) {
	const style = document.createElement('style')
	style.textContent = `.race-results th[data-sort-index]::before { content: attr(data-sort-index) ' '; font-weight: bold }`
	host.append(style)
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Runner>
	table.setAttribute('aria-label', 'Results of the 10 km run')
	table.rows = runners
	table.columns = columns
	table.className = 'race-results'

	host.append(table)
}
```

Press Club, then hold Shift and press 10 km. The clubs stay together, and inside each club the fastest runner comes first. The number before each header is its place in the sort.

- `sort` is a list of `{ id, desc? }`. The first rule sorts first.
- `multiSort` decides how a press adds a column. `'modifier'` (the default): a press replaces the sort, and a press with Shift, Control or Command adds the column. `'none'`: one column at a time, whatever key is held. `'always'`: each press adds the column. Enter on a header follows the same rule.
- `alwaysSorted`: a press on the only column of the sort turns the order and never clears it. It does not sort a table that starts without a sort; give `defaultSort` for that.
- `compare(a, b, rowA, rowB)` on a column gives it its own order, such as Urgent before Low.
- `sortChildren: false` keeps the child rows of a tree in their order.
- `toggleSort(event)` in custom `header` content passes the event, and the table reads the keys. `controller.toggleSort(id, { append: true })` and `sortBy(id, direction, { append: true })` throw in the mode `none`.
- A `sort` of the owner with more columns than the mode allows is left as it is.

## Search with a pause

```ts title="search.ts"
import { type ColumnDef } from 'ui-sdk-table-core'

import { defineReferenceTable, type ReferenceTableElement } from 'ui-sdk-table-web/reference'

type Member = { id: string; name: string; team: string; city: string }

const members: Member[] = [
	{ id: 'm1', name: 'Ada Lindqvist', team: 'Design', city: 'Stockholm' },
	{ id: 'm2', name: 'Tomas Reyes', team: 'Platform', city: 'Madrid' },
	{ id: 'm3', name: 'Maya Okafor', team: 'Design', city: 'Lagos' },
	{ id: 'm4', name: 'Leo Brandt', team: 'Support', city: 'Hamburg' },
	{ id: 'm5', name: 'Nina Sato', team: 'Platform', city: 'Osaka' },
	{ id: 'm6', name: 'Omar Haddad', team: 'Support', city: 'Amman' },
]

const columns: ColumnDef<Member>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'team', header: 'Team' },
	{ id: 'city', header: 'City' },
]

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Member>
	table.setAttribute('aria-label', 'Members of the team')
	table.rows = members
	table.columns = columns
	table.searchDebounce = 300
	table.renderers = { empty: () => 'No member matches the search.' }
	const field = document.createElement('input')
	field.type = 'search'
	field.setAttribute('aria-label', 'Search the members')
	field.placeholder = 'Name, team or city'
	field.addEventListener('input', (event) => table.api?.inputSearch(field.value, event))
	field.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') table.api?.setSearch('')
		if (event.key === 'Enter') table.api?.flushSearch()
	})
	host.append(field)
	const status = document.createElement('p')
	status.setAttribute('role', 'status')
	host.append(status)
	host.append(table)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		if (field.value !== view.search) field.value = view.search
		status.textContent = view.searchPending
			? 'Waiting for a pause'
			: `${view.dataRowCount} members found`
	}
	update()
	return api.subscribe(update)
}
```

Type desi. The field shows each letter at once, and the table filters when the typing pauses. Escape clears the field, and Enter filters without the wait.

Send the field’s text to `inputSearch(text, event)` and display `getView().search`. The field updates immediately; `searchPending` stays true until the table filters after `searchDebounce` milliseconds (200 by default, or 0 for no pause). Call `flushSearch()` on Enter or `setSearch('')` on Escape.

The filter changes once after the pause, with the reason `input-change`. `setSearch`, `clearFilters` or new search text in a controlled `filter` cancels the pending search.

- The search reads the text of each cell, as the screen shows it. `searchable: false` leaves a column out.
- `searchMode: 'fuzzy'` also finds near matches, with letters in order but apart. `fuzzyThreshold` (0 to 1) is the score that a match needs.
- The table says nothing to a screen reader about a search. Announce the rows found when `filter` changes, which is one time after the pause.

`createDebounce(run, { debounce })` is the underlying timer. It provides `call`, `cancel`, `flush` and `pending`.

## Filter a column

`filter.columns` holds one value for each column that filters. `controller.setColumnFilter(columnId, value)` sets it. The shape of the value decides how it matches, unless the column says otherwise with `filter`:

| Value | Kind | Matches |
| --- | --- | --- |
| A text | `text` | Cells whose text holds it |
| A list | `select` | Cells whose value is in the list |
| `{ min, max }` | `range` | Numbers between the ends. One end can be left out |
| `{ from, to }` | `dateRange` | Dates between the days. A day as `YYYY-MM-DD` means the whole day |

A function `filter(value, filterValue, row)` on a column decides for itself. An empty text, an empty list and an object of empty ends ask for nothing.

## Facets for filter controls

```ts title="facets.ts"
import { type ColumnDef } from 'ui-sdk-table-core'

import { defineReferenceTable, type ReferenceTableElement } from 'ui-sdk-table-web/reference'

type Shoe = { id: string; model: string; brand: string; color: string }

const shoes: Shoe[] = [
	{ id: 's1', model: 'Trail 2', brand: 'Northway', color: 'Black' },
	{ id: 's2', model: 'Glide', brand: 'Sola', color: 'White' },
	{ id: 's3', model: 'Ridge', brand: 'Northway', color: 'Green' },
	{ id: 's4', model: 'Tempo', brand: 'Sola', color: 'Black' },
	{ id: 's5', model: 'Cloud 9', brand: 'Arc', color: 'White' },
	{ id: 's6', model: 'Summit', brand: 'Northway', color: 'Black' },
]

const columns: ColumnDef<Shoe>[] = [
	{ id: 'model', header: 'Model' },
	{ id: 'brand', header: 'Brand', filter: 'select' },
	{ id: 'color', header: 'Color', filter: 'select' },
]

const LISTS = [
	{ id: 'brand', label: 'Brand' },
	{ id: 'color', label: 'Color' },
]

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Shoe>
	table.setAttribute('aria-label', 'Running shoes')
	table.rows = shoes
	table.columns = columns

	const groups = LISTS.map(({ id, label }) => {
		const group = document.createElement('fieldset')
		const legend = document.createElement('legend')
		legend.textContent = label
		group.append(legend)
		host.append(group)
		return { id, group, buttons: new Map<string, HTMLButtonElement>() }
	})
	host.append(table)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		for (const { id, group, buttons } of groups) {
			const values = table.api?.getFacets(id).values ?? []
			const chosen = view.filter.columns?.[id]
			const selected = Array.isArray(chosen) ? chosen : []
			for (const facet of values) {
				const value = String(facet.value)
				let el = buttons.get(value)
				if (!el) {
					el = button('', () => {
						const filter = table.api?.getView().filter.columns?.[id]
						const current: unknown[] = Array.isArray(filter) ? filter : []
						table.api?.setColumnFilter(
							id,
							current.includes(value)
								? current.filter((item) => item !== value)
								: [...current, value],
						)
					})
					buttons.set(value, el)
					group.append(el)
				}
				el.textContent = `${facet.text} (${facet.count})`
				el.setAttribute('aria-pressed', String(selected.includes(value)))
			}
			for (const [value, el] of buttons)
				if (!values.some((facet) => String(facet.value) === value)) {
					el.remove()
					buttons.delete(value)
				}
		}
	}
	update()
	return api.subscribe(update)
}
```

Press Northway. The colors list counts only the shoes of Northway. Press Black too: two shoes match both. Press Northway again to let it go.

`controller.getFacets(columnId)` answers with what a control offers:

| Control | Read |
| --- | --- |
| A list of values | `values`: each with `value`, `text` in the format of the column, and `count`. A combobox can search the list by `text`; `fuzzyScore` of `@ui-sdk/core/text-match` is the search of the table |
| A slider | `range`: `min`, `max` and `step`, the smallest change that the format of the column shows |
| A date picker | `days`: the first and the last day as `YYYY-MM-DD`, in the time zone of the column; `dates` holds the two moments |

- The facets follow the search and the filters of the other columns, and never the filter of the column itself, so a filter does not take away its own choices. `getFacets(columnId, { rows: 'all' })` gives the facets of every row.
- A value that the filter names stays in the list with the count 0 when no row holds it any more.
- `kind` says which filter fits the column: its `filter` option, or what its format says. A column of dates gives `dateRange`, a column of numbers `range`, any other column `text`.
- `sliderBounds(range, { steps: 100 })` gives a slider its ends and a step that a thumb can use: 1, 2 or 5 times a power of ten of the step of a cell, and about a hundred stops.
- A facet is counted when it is asked for, and kept until the search or another filter changes.

## Names

- **Exports:** `createDebounce`, `sliderBounds`, `isEmptyFilter`, and the types `FilterKind`, `FilterMatcher`, `MultiSortMode`.
- **Attributes:** `aria-sort`, `data-sorted` and `data-sort-index` on a header cell.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).

See the [Sort tiles](https://ui-sdk-table.fdts.dev/?page=sink&only=sort) and the [Filter tiles](https://ui-sdk-table.fdts.dev/?page=sink&only=filter) of the sink.
