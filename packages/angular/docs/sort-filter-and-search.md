# Sort, filter and search

Sort by one or more columns, filter each column, and search every column with a pause in the typing.

The rows pass a sort, then the filters. Sort is first on purpose: a filter keeps the order of its input, so a key in the search field never sorts. The `sort` and `filter` states hold what a person chose.

## Sort

A column with `sortable: true` gets a button in its header. A press sorts up, the next press down, and the third press takes the sort away.

```angular-ts title="sort.ts"
import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core'
import { type ColumnDef } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/angular/reference'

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

@Component({
	selector: 'app-sort-filter-and-search-sort',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table],
	styles: `
		@scope (.angular-sort-filter-and-search-sort) {
			th[data-sort-index] button::before {
				content: attr(data-sort-index) ' ';
			}

			th[data-sort-index] {
				color: light-dark(#1e3a8a, #a5b4fc);
			}
		}
	`,
	template: `
		<div class="angular-sort-filter-and-search-sort">
			<table
				uiReferenceTable
				aria-label="Results of the 10 km run"
				[rows]="runners"
				[columns]="columns"
			></table>
		</div>
	`,
})
export default class RunnersTable {
	readonly runners = runners
	readonly columns = columns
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

```angular-ts title="search.ts"
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core'
import { Input } from '@ui-sdk/angular/input'
import { type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table, TableSlot } from '@ui-sdk-table/angular/reference'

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

@Component({
	selector: 'app-sort-filter-and-search-search',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Input, Table, TableSlot],
	template: `
		<input
			uiInput
			type="search"
			aria-label="Search the members"
			placeholder="Name, team or city"
			[value]="view()?.search ?? ''"
			(valueChange)="controller.inputSearch($event)"
			(keydown.escape)="controller.setSearch('')"
			(keydown.enter)="controller.flushSearch()"
		/>
		<p role="status">
			@if (view()?.searchPending) {
				Waiting for a pause
			} @else {
				{{ view()?.dataRowCount ?? 0 }} members found
			}
		</p>
		<table
			uiReferenceTable
			aria-label="Members of the team"
			[rows]="members"
			[columns]="columns"
			[controller]="controller"
			[searchDebounce]="300"
		>
			<ng-template uiTableSlot="empty">No member matches the search.</ng-template>
		</table>
	`,
})
export default class MembersTable {
	readonly members = members
	readonly columns = columns
	readonly controller = createTableController()
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}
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

```angular-ts title="facets.ts"
import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	inject,
	signal,
} from '@angular/core'
import { Toggle, ToggleGroup } from '@ui-sdk/angular/toggle'
import { type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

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

@Component({
	selector: 'app-sort-filter-and-search-facets',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table, Toggle, ToggleGroup],
	template: `
		@for (list of lists(); track list.id) {
			<div>
				<span class="control-label" [id]="'facet-' + list.id">{{ list.label }}</span>
				<div
					uiToggleGroup
					multiple
					[attr.aria-labelledby]="'facet-' + list.id"
					[value]="list.chosen"
					(valueChange)="controller.setColumnFilter(list.id, $event)"
				>
					@for (facet of list.values; track facet.text) {
						<button uiToggle [value]="facet.text">{{ facet.text }} ({{ facet.count }})</button>
					}
				</div>
			</div>
		}
		<table
			uiReferenceTable
			aria-label="Running shoes"
			[rows]="shoes"
			[columns]="columns"
			[controller]="controller"
		></table>
	`,
})
export default class ShoesTable {
	readonly shoes = shoes
	readonly columns = columns
	readonly controller = createTableController()
	// The facets are read again after each change of the view.
	readonly lists = computed(() => {
		const view = this.view()
		if (!view) return []
		return LISTS.map((list) => ({
			...list,
			values: this.controller.getFacets(list.id).values,
			chosen: (view.filter.columns?.[list.id] as string[] | undefined) ?? [],
		}))
	})
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}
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

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).

See the [Sort tiles](https://ui-sdk-table.fdts.dev/sink?only=sort) and the [Filter tiles](https://ui-sdk-table.fdts.dev/sink?only=filter) of the sink.
