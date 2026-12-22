import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { applyEdits, rowNumberColumn, type CellFormulas, type ColumnDef } from '@ui-sdk-table/core'
import { createFormulaEngine, excelFormulas } from '@ui-sdk-table/core/formulas'
import { createTableController, type TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Month = { id: string; month: string; income: number; costs: number; profit?: unknown }

@Component({
	selector: 'app-excel-formulas-file',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Button, Table],
	template: `
		<button uiButton (click)="download()">Download Excel</button>
		<table
			uiReferenceTable
			aria-label="Profit by month"
			locale="en-US"
			sheet
			columnLetters
			[rows]="rows()"
			[columns]="columns"
			[controller]="controller"
			[formulas]="engine"
			[(cellFormulas)]="formulas"
			(cellEdit)="edit($event)"
		></table>
	`,
})
export default class ProfitSheet {
	readonly rows = signal<Month[]>([
		{ id: 'm1', month: 'January', income: 8200, costs: 5100, profit: 3100 },
		{ id: 'm2', month: 'February', income: 7600, costs: 5400, profit: 2200 },
		{ id: 'm3', month: 'March', income: 9100, costs: 5050, profit: 4050 },
	])

	readonly columns: ColumnDef<Month>[] = [
		rowNumberColumn<Month>(),
		{ id: 'month', header: 'Month', editable: false },
		{ id: 'income', header: 'Income', format: 'integer' },
		{ id: 'costs', header: 'Costs', format: 'integer' },
		{ id: 'profit', header: 'Profit', format: 'integer' },
	]

	readonly formulas = signal<CellFormulas>({
		cells: {
			m1: { profit: '=[income]-[costs]' },
			m2: { profit: '=[income]-[costs]' },
			m3: { profit: '=[income]-[costs]' },
		},
	})

	readonly engine = createFormulaEngine()
	readonly controller = createTableController()

	edit(change: TableCellEdit<Month>) {
		this.rows.update((rows) => applyEdits(rows, change.value))
	}

	async download() {
		const { downloadXlsx } = await import('@ui-sdk-table/core/export')
		// `excelFormulas()` writes a formula into the file where it means the same in Excel.
		await downloadXlsx(this.controller.exportData(), 'profit', { formula: excelFormulas() })
	}
}
