# Controller and view

Change the table from a control beside it, and read what it shows now.

A toolbar, a search field, a filter control and the pages of a table live outside the table. They act through a controller and read a view. The same controller is what an agent calls.

```angular-ts title="outside.ts"
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Flight = { id: string; flight: string; to: string; gate: string; delay: number }

const flights: Flight[] = [
	{ id: 'f1', flight: 'SK 411', to: 'Oslo', gate: 'A4', delay: 0 },
	{ id: 'f2', flight: 'LH 870', to: 'Frankfurt', gate: 'B12', delay: 25 },
	{ id: 'f3', flight: 'AY 132', to: 'Helsinki', gate: 'A9', delay: 5 },
	{ id: 'f4', flight: 'BA 795', to: 'London', gate: 'C2', delay: 40 },
	{ id: 'f5', flight: 'KL 1170', to: 'Amsterdam', gate: 'B3', delay: 0 },
]

const columns: ColumnDef<Flight>[] = [
	{ id: 'flight', header: 'Flight', sortable: true },
	{ id: 'to', header: 'To', sortable: true },
	{ id: 'gate', header: 'Gate' },
	{ id: 'delay', header: 'Delay, min', sortable: true, format: 'integer' },
]

@Component({
	selector: 'app-controller-and-view-outside',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Button, Table],
	template: `
		<div>
			<button uiButton (click)="controller.sortBy('delay', 'desc')">Most delayed first</button>
			<button uiButton (click)="controller.setColumnFilter('delay', { min: 1 })">
				Only delayed
			</button>
			<button uiButton (click)="controller.clearFilters()">Every flight</button>
		</div>
		<p role="status">
			{{ view()?.dataRowCount ?? 0 }} of {{ flights.length }} flights@if (
				view()?.sort?.[0];
				as rule
			) {, sorted by {{ rule.id }}
			}
		</p>
		<table
			uiReferenceTable
			aria-label="Departures"
			[rows]="flights"
			[columns]="columns"
			[controller]="controller"
		></table>
	`,
})
export default class DeparturesTable {
	readonly flights = flights
	readonly columns = columns
	// The controller is the handle to the table, the view is what the table shows now.
	readonly controller = createTableController()
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}
}
```

Press Most delayed first, then Only delayed. The line above the table reads the view: how many flights pass and the sort. Every flight brings the rows back.

## The controller

Import `createTableController` from `@ui-sdk-table/angular`. Create the controller in a field of the component and pass it as `[controller]="controller"`.

Use these methods to build controls:

- **Sort and filter:** `sortBy`, `toggleSort`, `setSearch`, `inputSearch`, `flushSearch`, `setColumnFilter`, `clearFilters`, `clearColumnFilters`.
- **Groups and pages:** `setGroupBy`, `setPage`, `setPageSize`, `nextPage`, `previousPage`, `firstPage`, `lastPage`.
- **Rows:** `expand`, `collapse`, `toggleExpanded`, `expandAll`, `collapseAll`, `select`, `toggleSelected`, `selectAll`, `selectRows`, `deselectRows`, `clearSelection`, `pinRow`, `scrollToRow`.
- **Columns:** `setColumnVisibility`, `toggleColumnVisibility`, `showAllColumns`, `hideAllColumns`, `moveColumn`, `setColumnOrder`, `setColumnWidth`, `pinColumn`, the `reset…` methods, `setColumnAggregate`.
- **Cells:** `editCell`, `startEdit`, `cancelEdit`, `selectCells`, `copyCells`, `pasteCells` and the methods of the data sheet.
- **Reads:** `getView`, `getFacets`, `getTotals`, `getSelectionSummary`, `exportData`, `subscribe`.

A method that gets a wrong argument throws a message that lists the valid values, such as `No column "age" to sort by. Columns: name, score.`

A controller of `createTableController` takes a `subscribe` before the table mounts. The listener runs with no key (`[]`) when a table attaches and again when it detaches, and with the changed keys after each change in between. If you mount a replacement table with the same controller, the listener follows it.

## The view

Call `getView()` for the current state. On a controller it is `undefined` while no table is attached, also after the table unmounts. To keep a control in sync, read it in a `subscribe` listener and allow for `undefined`. Call the returned function when the control is removed.

| Field | What it holds |
| --- | --- |
| `sort`, `filter`, `groupBy`, `expanded`, `selected` | The state |
| `search`, `searchPending` | The text of a search field, and whether it waits for a pause |
| `page`, `pageSize`, `pageCount`, `rowCount`, `pageUnit`, `lastPageKnown` | The pages |
| `dataRowCount` | How many data rows pass the filters, child rows too |
| `columns`, `visibleColumns` | Every column that holds cells, and the columns in view in their order |
| `selectable` | The ids of the rows that `selectAll` selects |
| `hasExpandable`, `hasExpanded` | Whether something can open, and whether something is open |
| `loading` | The `loading` prop |
| `activeCell`, `cellSelection`, `canUndo`, `canRedo` | For a sheet |

The listener receives the keys that changed when state, rows or columns change. Use it to refresh other reads too, such as `getFacets(id)` for a filter control.

An option that changes which rows show reaches the listener as `revision` (the list is in [Follow changes](./table-layout.md#follow-changes)). Another option does not: the owner changed it and knows. Some of those change what the reads give: `selection` and `canSelect` the `selectable` of the view, `totals` what `getTotals` gives, `facets` what `getFacets` gives, and `history`, `sheet` and `cellSelection` the `canUndo`, `canRedo` and `cellSelection` of the view. After you change one of these, read again yourself.

## Names

- **Types:** `PageUnit`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).

See the [More tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=more).
