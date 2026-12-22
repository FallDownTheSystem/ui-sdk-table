import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { applyEdits, type ColumnDef } from '@ui-sdk-table/core'
import type { TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Region = { id: string; region: string; w1: number; w2: number; w3: number }

const columns: ColumnDef<Region>[] = [
	{ id: 'region', header: 'Region', editable: false },
	{ id: 'w1', header: 'Week 1', format: 'integer' },
	{ id: 'w2', header: 'Week 2', format: 'integer' },
	{ id: 'w3', header: 'Week 3', format: 'integer' },
]

// What a spreadsheet puts on the clipboard: tabs between cells, line breaks between rows.
const sheetText = '140\t152\n98\t101'

@Component({
	selector: 'app-copy-and-paste-shipments',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table],
	template: `
		<table
			uiReferenceTable
			aria-label="Shipments by week"
			cellSelection
			editable
			[rows]="rows()"
			[columns]="columns"
			(cellEdit)="edit($event)"
		></table>
		<label style="display: grid; gap: 4px; font-size: 13px">
			Rows from a spreadsheet
			<textarea
				readonly
				rows="2"
				style="font: 13px/1.5 ui-monospace, monospace; inline-size: 14em; resize: none"
				[value]="sheetText"
			></textarea>
		</label>
		<p>Last report: {{ last() }}</p>
	`,
})
export default class ShipmentsTable {
	readonly columns = columns
	readonly sheetText = sheetText
	readonly rows = signal<Region[]>([
		{ id: 'north', region: 'North', w1: 120, w2: 134, w3: 128 },
		{ id: 'south', region: 'South', w1: 86, w2: 90, w3: 97 },
		{ id: 'east', region: 'East', w1: 64, w2: 58, w3: 71 },
		{ id: 'west', region: 'West', w1: 0, w2: 0, w3: 0 },
		{ id: 'central', region: 'Central', w1: 0, w2: 0, w3: 0 },
	])
	readonly last = signal('Nothing pasted yet.')

	// A paste is one report with the reason `paste`, whatever its size.
	edit(change: TableCellEdit<Region>) {
		this.rows.update((rows) => applyEdits(rows, change.value))
		this.last.set(`${change.reason}: ${change.value.length} cells`)
	}
}
