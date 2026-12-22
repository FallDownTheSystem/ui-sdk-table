import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	ElementRef,
	inject,
	signal,
	viewChild,
} from '@angular/core'
import {
	applyEdits,
	rowNumberColumn,
	type CellFormulas,
	type ColumnDef,
	type FormulaView,
	type TableView,
} from '@ui-sdk-table/core'
import { createFormulaEngine } from '@ui-sdk-table/core/formulas'
import { createTableController, type TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

// A cell that can hold a formula can hold the text of an error, such as `#DIV/0!`.
type Line = { id: string; item: string; price: number | null; qty: number | null; total?: unknown }

@Component({
	selector: 'app-sheet-formulas-cells',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table],
	template: `
		<form (submit)="$event.preventDefault(); commit()">
			<output data-testid="address">{{ cell()?.address || '—' }}</output>
			<input
				#field
				aria-label="Formula of the active cell"
				placeholder="Press a cell"
				[value]="text()"
				[disabled]="!cell()"
				[attr.aria-invalid]="!!error()"
				(input)="input(field.value)"
				(keydown.escape)="$event.preventDefault(); cancel(); backToCell()"
			/>
			<p role="status">{{ error() }}</p>
		</form>
		<div #frame>
			<table
				uiReferenceTable
				aria-label="An order with formulas"
				locale="en-US"
				sheet
				columnLetters
				[rows]="lines()"
				[columns]="columns"
				[controller]="controller"
				[formulas]="engine"
				[(cellFormulas)]="formulas"
				(cellEdit)="edit($event)"
			></table>
		</div>
	`,
})
export default class OrderSheet {
	readonly lines = signal<Line[]>([
		{ id: 'l1', item: 'Desk lamp', price: 39, qty: 4, total: 156 },
		{ id: 'l2', item: 'Monitor arm', price: 89, qty: 2, total: 178 },
		{ id: 'l3', item: 'Keyboard', price: 59, qty: 3, total: 177 },
		{ id: 'sum', item: 'Order total', price: null, qty: null, total: 511 },
	])

	readonly columns: ColumnDef<Line>[] = [
		rowNumberColumn<Line>(),
		{ id: 'item', header: 'Item', allowFormula: false },
		{ id: 'price', header: 'Price', format: 'decimal' },
		{ id: 'qty', header: 'Qty', format: 'integer' },
		{ id: 'total', header: 'Total', format: 'decimal' },
	]

	// The stored form holds ids: `[price]` is "this row", `[total@l1]` the total of row l1.
	readonly formulas = signal<CellFormulas>({
		cells: {
			l1: { total: '=[price]*[qty]' },
			l2: { total: '=[price]*[qty]' },
			l3: { total: '=[price]*[qty]' },
			sum: { total: '=SUM([total@l1]:[total@l3])' },
		},
	})

	// One engine for the life of the table.
	readonly engine = createFormulaEngine()
	readonly controller = createTableController()
	readonly draft = signal<{ at: FormulaView; text: string } | null>(null)
	readonly error = signal('')
	readonly cell = computed(() => this.draft()?.at ?? this.view()?.formula)
	readonly text = computed(() => this.draft()?.text ?? this.view()?.formula?.text ?? '')
	readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame')
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}

	edit(change: TableCellEdit<Line>) {
		this.lines.update((lines) => applyEdits(lines, change.value))
	}

	input(text: string) {
		const at = this.cell()
		if (at) this.draft.set({ at, text })
		this.error.set('')
	}

	cancel() {
		this.draft.set(null)
		this.error.set('')
	}

	async commit() {
		const waiting = this.draft()
		try {
			if (waiting)
				await this.controller.editCell(waiting.at.rowId, waiting.at.columnId, waiting.text)
			this.cancel()
			this.backToCell()
		} catch (reason) {
			const cause = reason instanceof Error ? (reason.cause ?? reason.message) : reason
			this.error.set(String(cause))
		}
	}

	backToCell() {
		this.frame().nativeElement.querySelector<HTMLElement>('[data-active]')?.focus()
	}
}
