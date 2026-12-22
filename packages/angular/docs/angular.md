# Angular

Put the parts of the table on your own elements as directives, render the visible rows with `@for`, and bind the selected ids to a signal.

For exact imports and part signatures, see the [Angular API reference](./api-angular.md).

## Install

```sh
npm install @ui-sdk-table/angular
```

Use Angular 21 or 22, with or without Zone.js. With Zone.js, plain fields work as well as signals. The parts are standalone directives: there is no module to import and no provider to add. The Angular CLI needs no option for them. See [installation](./installation.md) for peer dependencies.

## First table

Tab to **Name** and press Enter to sort. Move down to a name and press Space to select its row. The table supplies focus, sorting and ARIA; you supply the elements and their content.

```angular-ts title="people-table.ts"
import { Component, signal } from '@angular/core'
import {
	TableBody, TableCell, TableHead, TableHeaderCell,
	TableHeaderRow, TableRoot, TableRow, type ColumnDef,
} from '@ui-sdk-table/angular'

type Person = { id: string; name: string }

@Component({
	selector: 'app-people-table',
	imports: [
		TableBody, TableCell, TableHead, TableHeaderCell,
		TableHeaderRow, TableRoot, TableRow,
	],
	template: `
		<table uiTable #table="uiTable" aria-label="People"
			[rows]="people" [columns]="columns"
			selection="multiple" [(selected)]="selected">
			<thead uiTableHead>
				<tr uiTableHeaderRow value="head" [index]="0">
					<th uiTableHeaderCell header value="head:name" [row]="0" [col]="0">Name</th>
				</tr>
			</thead>
			<tbody uiTableBody>
				@for (entry of table.body().rows; track entry.id) {
					@let index = table.body().headerRowCount + $index;
					@if (entry.node.kind === 'row') {
						<tr uiTableRow [value]="entry.id" [index]="index">
							<td uiTableCell [value]="entry.id + ':name'" [row]="index" [col]="0">
								{{ entry.node.row.name }}
							</td>
						</tr>
					}
				}
			</tbody>
		</table>
		<p>{{ selected().length }} selected</p>
	`,
})
export class PeopleTable {
	readonly people: Person[] = [{ id: 'lin', name: 'Lin' }, { id: 'ada', name: 'Ada' }]
	readonly columns: ColumnDef<Person>[] = [{ id: 'name', header: 'Name', sortable: true }]
	readonly selected = signal<string[]>([])
}
```

`uiTable` does **not** generate a head or a body. `table.body()` is the current model: loop over `table.body().rows`, **not over the input array**, so each visible name stays at its grid position after a sort or a filter. The rows have the type of `[rows]`, so the template checks `entry.node.row.name`. When you group the rows, add a branch for `entry.node.kind === 'group'`.

`row`, `col` and the `index` of a row start at zero and include the header rows. Track the rows by `entry.id`, and give your rows a stable `id` or pass `[getRowId]`.

## Inputs and outputs

Each option of the table is an input with the same name, and a boolean takes the bare attribute: `editable`, `resizable`, `stickyHeader`. An object or a function that you pass must stay the same between renders, so keep it in a field of the component and not in the template.

Each state, such as `sort` or `selected`, has two outputs:

- `(selectedChange)` emits the new value. `[(selected)]="selected"` binds a signal both ways.
- `(beforeSelectedChange)` runs first. `$event` has the new `value`, the `reason`, and `cancel()` to refuse the change.

```angular-ts
import type { SortRule, TableChange } from '@ui-sdk-table/angular'

// <table uiTable [(sort)]="sort" (beforeSortChange)="check($event)">
check(change: TableChange<readonly SortRule[]>) {
	if (change.value.length === 0) change.cancel()
}
```

Omit `[(selected)]` and use `[defaultSelected]` for a state that the table holds. `(cellEdit)` emits the edits in `$event.value`: pass them to `applyEdits`, or refuse them with `$event.cancel()`. `(columnWidthsCommit)`, `(cellRangeCommit)` and `(pickedCellsCommit)` emit the end of a drag.

## Read the view

Create a controller in a field, pass it as `[controller]`, and keep the view in a signal. The controller tells its listeners when the table connects, too:

```angular-ts
readonly controller = createTableController()
readonly view = signal<TableView | undefined>(undefined)

constructor() {
	const read = () => this.view.set(this.controller.getView())
	inject(DestroyRef).onDestroy(this.controller.subscribe(read))
}
```

See [Controller and view](./controller-and-view.md) for what the view holds.

## Other parts

- Put `uiTableCol` on a `col` inside a native `colgroup`. Use `uiTableFoot` with `uiTablePlainRow` for a footer, and `uiTableSpacer` for a gap of the row window.
- Put `uiTableResizer` on a `span` inside a resizable header.
- Export a cell to read its state: `#cell="uiTableCell"`. Render an `input` with `uiTableEditor` while `cell.state().editing`, a `span` with `uiTableEditError` while `cell.state().error`, and a `span` with `uiTableFillHandle` while `cell.state().fillHandle`. The editor and its error take the same `cellKey(rowId, columnId)` from `@ui-sdk-table/core` as their `value`.

## Give every part a class

`providePartAttributes` of UI SDK gives attributes to the parts of every table below a component, or in the whole app from `bootstrapApplication`. The function gets the name of the slot, and a signal that it reads updates the parts:

```angular-ts
import { providePartAttributes } from '@ui-sdk/angular/primitive'
import { table } from '@ui-sdk-table/core'

@Component({
	// …
	providers: [providePartAttributes(table, (slot) => ({ class: `people-${slot}` }))],
})
```

A class on the element itself stays beside it.

## Optional reference composition

To see a complete composition, import `Table` from `@ui-sdk-table/angular/reference`. This separate entry is a component for `<table uiReferenceTable>`. It generates headers, keyed rows, cells, editors and totals. It does not add styles. Prefer `uiTable` and the separate parts for markup that your app owns.

```angular-ts title="people-reference.ts"
import { Component } from '@angular/core'
import type { ColumnDef } from '@ui-sdk-table/angular'
import { Table, TableSlot } from '@ui-sdk-table/angular/reference'

type Person = { id: string; name: string }

@Component({
	selector: 'app-people-reference',
	imports: [Table, TableSlot],
	template: `
		<table uiReferenceTable aria-label="People" [rows]="people" [columns]="columns">
			<ng-template uiTableSlot="col-name" [uiTableSlotRows]="people" let-cell>
				<strong [title]="cell.row.id">{{ cell.text }}</strong>
			</ng-template>
		</table>
	`,
})
export class PeopleReference {
	readonly people: Person[] = [{ id: 'lin', name: 'Lin' }, { id: 'ada', name: 'Ada' }]
	readonly columns: ColumnDef<Person>[] = [{ id: 'name', header: 'Name', sortable: true }]
}
```

Use `uiTableSlot="cell"` for all data cells or `uiTableSlot="col-name"` for just the `name` column. The column-specific template wins. `[uiTableSlotRows]` gives `cell.row` the type of your rows; leave it out when the template does not read the row. Use `[rowAttrs]`, `[cellAttrs]` or `[sectionAttrs]` for attributes on generated elements. The table renders those elements, so the styles of your component reach them only with `encapsulation: ViewEncapsulation.None` or from a global stylesheet. The other inputs and outputs work as they do on `uiTable`.
