import {
	afterRenderEffect,
	ChangeDetectionStrategy,
	Component,
	computed,
	signal,
	untracked,
	viewChild,
	ViewEncapsulation,
} from '@angular/core'
import {
	cellProps,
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

type Pick = { id: string; item: string; qty: number }

const picks: Pick[] = [
	{ id: 'p1', item: 'Desk lamp', qty: 2 },
	{ id: 'p2', item: 'Office chair', qty: 1 },
	{ id: 'p3', item: 'Monitor arm', qty: 4 },
	{ id: 'p4', item: 'Cable tray', qty: 6 },
	{ id: 'p5', item: 'Footrest', qty: 3 },
]

const columns: ColumnDef[] = [
	{ id: 'item', header: 'Item' },
	{ id: 'qty', header: 'Qty', format: 'integer' },
	{ id: 'status', header: 'Status', value: () => '' },
]

@Component({
	selector: 'app-slot-props-picking',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [TableBody, TableCell, TableHead, TableHeaderCell, TableHeaderRow, TableRoot, TableRow],
	styles: `
		@scope (.angular-slot-props-picking) {
			tr[data-selected] {
				background: light-dark(#e8f5e9, #1a3a2a);
			}

			label {
				display: inline-flex;
				align-items: center;
				gap: 6px;
			}
		}
	`,
	template: `
		<div class="angular-slot-props-picking">
			<table
				uiTable
				#table="uiTable"
				aria-label="Picking list"
				selection="multiple"
				[rows]="picks"
				[columns]="columns"
			>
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
									{{ cell.column.header }}
								</th>
							}
						</tr>
					}
				</thead>
				<tbody uiTableBody>
					@for (row of body(); track row.key) {
						<tr uiTableRow #tr="uiTableRow" [value]="row.value" [index]="row.index">
							@for (cell of row.cells; track cell.key) {
								<td
									uiTableCell
									#td="uiTableCell"
									[value]="cell.value"
									[row]="cell.row"
									[col]="cell.col"
								>
									@let props = cellProps(table.handle.api, row, cell, tr.state(), td.state());
									@if (cell.column.id === 'status') {
										<label>
											<input
												type="checkbox"
												[checked]="props.selected"
												(change)="props.toggleSelected()"
											/>
											{{ props.selected ? 'Picked' : 'Waiting' }}
										</label>
									} @else {
										{{ props.text }}
									}
								</td>
							}
						</tr>
					}
				</tbody>
			</table>
		</div>
	`,
})
export default class PickingList {
	readonly picks = picks
	readonly columns = columns
	readonly cellProps = cellProps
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
