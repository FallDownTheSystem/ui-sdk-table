import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	inject,
	signal,
	ViewEncapsulation,
} from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import {
	type CellFormat,
	type CellFormats,
	type ColumnDef,
	type TableView,
} from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Fund = { id: string; fund: string; fee: number; year: number }

const funds: Fund[] = [
	{ id: 'f1', fund: 'Nordic Index', fee: 0.002, year: 0.0784 },
	{ id: 'f2', fund: 'Global Bonds', fee: 0.0035, year: -0.0136 },
	{ id: 'f3', fund: 'Small Caps', fee: 0.011, year: 0.1207 },
]

const columns: ColumnDef<Fund>[] = [
	{ id: 'fund', header: 'Fund' },
	{
		id: 'fee',
		header: 'Fee',
		format: 'decimal',
		formatOptions: { minimumFractionDigits: 4, maximumFractionDigits: 4 },
	},
	{
		id: 'year',
		header: 'One year',
		format: 'percentage',
		formatOptions: { minimumFractionDigits: 1, maximumFractionDigits: 1, showUnit: true },
	},
]

@Component({
	selector: 'app-formats-formats',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Button, Table],
	styles: `
		@scope (.angular-formats-formats) {
			[data-bold] {
				font-weight: bold;
			}
			[data-fill='accent'] {
				background: light-dark(#dbeafe, #223758);
				color: light-dark(#172554, #bfdbfe);
			}
			[data-color='alert'] {
				color: light-dark(#9f1239, #fda4af);
			}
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
		<div class="angular-formats-formats">
			<div>
				<button
					uiButton
					[attr.aria-pressed]="active().bold === true"
					(click)="controller.toggleCellFormat('bold')"
				>
					Bold
				</button>
				<button uiButton (click)="controller.formatCells({ format: 'percentage', decimals: 1 })">
					Percent
				</button>
				<button uiButton (click)="controller.formatCells({ fill: 'accent' })">Mark</button>
				<button uiButton (click)="controller.clearCellFormats()">Clear</button>
			</div>
			<table
				uiReferenceTable
				aria-label="Funds"
				cellSelection
				[rows]="funds"
				[columns]="columns"
				[controller]="controller"
				[formatColors]="colors"
				[(cellFormats)]="formats"
			></table>
		</div>
	`,
})
export default class FundsTable {
	readonly funds = funds
	readonly columns = columns
	readonly colors = ['accent', 'alert']
	readonly controller = createTableController()
	// Formats are plain data that the app saves with its document.
	readonly formats = signal<CellFormats>({ cells: { f2: { year: { color: 'alert' } } } })
	// The format of the active cell gives the pressed state of the buttons.
	readonly active = computed<CellFormat>(() => {
		const at = this.view()?.activeCell
		this.formats()
		return at ? this.controller.getCellFormat(at.rowId, at.columnId) : {}
	})
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}
}
