import { createSignal } from 'solid-js'
import {
	applyEdits,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/solid/reference'

type Region = { id: string; region: string; w1: number; w2: number; w3: number }

const columns: ColumnDef<Region>[] = [
	{ id: 'region', header: 'Region', editable: false },
	{ id: 'w1', header: 'Week 1', format: 'integer' },
	{ id: 'w2', header: 'Week 2', format: 'integer' },
	{ id: 'w3', header: 'Week 3', format: 'integer' },
]

// What a spreadsheet puts on the clipboard: tabs between cells, line breaks between rows.
const sheetText = '140\t152\n98\t101'

export default function CopyAndPasteShipments() {
	const [rows, setRows] = createSignal<Region[]>([
		{ id: 'north', region: 'North', w1: 120, w2: 134, w3: 128 },
		{ id: 'south', region: 'South', w1: 86, w2: 90, w3: 97 },
		{ id: 'east', region: 'East', w1: 64, w2: 58, w3: 71 },
		{ id: 'west', region: 'West', w1: 0, w2: 0, w3: 0 },
		{ id: 'central', region: 'Central', w1: 0, w2: 0, w3: 0 },
	])
	const [last, setLast] = createSignal('Nothing pasted yet.')

	// A paste is one report with the reason `paste`, whatever its size.
	function onCellEdit(edits: readonly CellEdit<Region>[], details: TableEditDetails) {
		setRows((current) => applyEdits(current, edits))
		setLast(`${details.reason}: ${edits.length} cells`)
	}

	return (
		<>
			<Table
				rows={rows()}
				columns={columns}
				cellSelection
				editable
				aria-label="Shipments by week"
				onCellEdit={onCellEdit}
			/>
			<label style={{ display: 'grid', gap: '4px', 'font-size': '13px' }}>
				Rows from a spreadsheet
				<textarea
					readonly
					rows={2}
					value={sheetText}
					style={{
						font: '13px/1.5 ui-monospace, monospace',
						'inline-size': '14em',
						resize: 'none',
					}}
				/>
			</label>
			<p>Last report: {last()}</p>
		</>
	)
}
