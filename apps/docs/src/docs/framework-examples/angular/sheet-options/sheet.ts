import {
	ChangeDetectionStrategy,
	Component,
	DestroyRef,
	inject,
	signal,
	ViewEncapsulation,
} from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { applyEdits, type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController, type TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Item = { id: string; name: string; price: number; stock: number }

const columns: ColumnDef<Item>[] = [
	{ id: 'name', header: 'Item' },
	{ id: 'price', header: 'Price', format: 'decimal' },
	{ id: 'stock', header: 'Stock', format: 'integer' },
]

@Component({
	selector: 'app-sheet-options-sheet',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Button, Table],
	styles: `
		@scope (.angular-sheet-options-sheet) {
			td[data-selected] {
				background-color: Highlight;
				color: HighlightText;
			}
			[data-slot='table-fill-handle'] {
				display: block;
				position: absolute;
				inset-block-end: 0;
				inset-inline-end: 0;
				width: 8px;
				height: 8px;
				background: Highlight;
				cursor: crosshair;
				touch-action: none;
			}
			td:has([data-slot='table-fill-handle']) {
				position: relative;
			}
		}
	`,
	template: `
		<div class="angular-sheet-options-sheet">
			<div>
				<button uiButton [disabled]="!view()?.canUndo" (click)="controller.undo()">Undo</button>
				<button uiButton [disabled]="!view()?.canRedo" (click)="controller.redo()">Redo</button>
			</div>
			<table
				uiReferenceTable
				aria-label="Stock of the shop"
				sheet
				[rows]="rows()"
				[columns]="columns"
				[controller]="controller"
				(cellEdit)="edit($event)"
			></table>
		</div>
	`,
})
export default class StockSheet {
	readonly columns = columns
	readonly rows = signal<Item[]>([
		{ id: 'i1', name: 'Notebook', price: 4.5, stock: 120 },
		{ id: 'i2', name: 'Pencil', price: 0.8, stock: 640 },
		{ id: 'i3', name: 'Eraser', price: 1.2, stock: 310 },
		{ id: 'i4', name: 'Ruler', price: 2.3, stock: 95 },
	])
	readonly controller = createTableController()
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}

	edit(change: TableCellEdit<Item>) {
		this.rows.update((rows) => applyEdits(rows, change.value))
	}
}
