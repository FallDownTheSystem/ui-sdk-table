import {
	afterRenderEffect,
	ChangeDetectionStrategy,
	Component,
	computed,
	signal,
	untracked,
	viewChild,
} from '@angular/core'
import {
	structureSnapshot,
	tableLayout,
	type ColumnDef,
	type DataLayoutRow,
} from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRoot,
	TableRow,
} from '@ui-sdk-table/angular'

type Fruit = { id: string; name: string; price: number }

const fruit: Fruit[] = [
	{ id: 'apples', name: 'Apples', price: 2.4 },
	{ id: 'cherries', name: 'Cherries', price: 9.5 },
	{ id: 'figs', name: 'Figs', price: 6.8 },
	{ id: 'pears', name: 'Pears', price: 3.1 },
	{ id: 'plums', name: 'Plums', price: 4.25 },
]

const columns: ColumnDef[] = [
	{ id: 'name', header: 'Fruit', sortable: true },
	{ id: 'price', header: 'Price per kg', format: 'decimal', sortable: true },
]

@Component({
	selector: 'app-table-layout-plan',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [TableBody, TableCell, TableHead, TableHeaderCell, TableHeaderRow, TableRoot, TableRow],
	template: `
		<table uiTable #table="uiTable" aria-label="Fruit prices" [rows]="fruit" [columns]="columns">
			<thead uiTableHead>
				@for (row of layout().head; track row.key) {
					<tr uiTableHeaderRow [value]="row.value" [index]="row.index">
						@for (cell of row.cells; track cell.key) {
							<th
								uiTableHeaderCell
								[value]="cell.value"
								[row]="cell.row"
								[col]="cell.col"
								[header]="true"
							>
								<button
									type="button"
									(click)="table.handle.api.toggleSort(cell.column.id, { event: $event })"
								>
									{{ cell.column.header }}
								</button>
							</th>
						}
					</tr>
				}
			</thead>
			<tbody uiTableBody>
				@for (row of body(); track row.key) {
					<tr uiTableRow [value]="row.value" [index]="row.index">
						@for (cell of row.cells; track cell.key) {
							<td uiTableCell [value]="cell.value" [row]="cell.row" [col]="cell.col">
								{{ table.handle.api.text(row.node.row, cell.column, row.flat.id) }}
							</td>
						}
					</tr>
				}
			</tbody>
		</table>
	`,
})
export default class FruitPrices {
	readonly fruit = fruit
	readonly columns = columns
	// The table owns the primitive, so its handle has the api that `tableLayout` reads.
	readonly grid = viewChild.required(TableRoot)
	readonly #structure = signal<readonly unknown[]>([])
	readonly layout = computed(() => {
		this.#structure()
		return tableLayout(this.grid().handle.api)
	})
	// This table has no groups, detail rows or row window: each body row is a data row.
	readonly body = computed(() =>
		this.layout().body.filter((row): row is DataLayoutRow => row.kind === 'row'),
	)

	constructor() {
		// A new array only when the rows or the columns changed: a sort, not a focus move.
		afterRenderEffect((onCleanup) => {
			const { instance } = this.grid().handle
			const snapshot = structureSnapshot(instance)
			const changed = () => this.#structure.set(snapshot())
			onCleanup(instance.subscribe(changed))
			untracked(changed)
		})
	}
}
