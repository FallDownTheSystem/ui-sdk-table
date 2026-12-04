'use client'

import { useState } from 'react'
import { Table } from '@ui-sdk-table/react/reference'
import { applyEdits, type ColumnDef } from '@ui-sdk-table/core'

type Region = { id: string; region: string; w1: number; w2: number; w3: number }

const columns: ColumnDef<Region>[] = [
	{ id: 'region', header: 'Region', editable: false },
	{ id: 'w1', header: 'Week 1', format: 'integer' },
	{ id: 'w2', header: 'Week 2', format: 'integer' },
	{ id: 'w3', header: 'Week 3', format: 'integer' },
]

const initialRows: Region[] = [
	{ id: 'north', region: 'North', w1: 120, w2: 134, w3: 128 },
	{ id: 'south', region: 'South', w1: 86, w2: 90, w3: 97 },
	{ id: 'east', region: 'East', w1: 64, w2: 58, w3: 71 },
	{ id: 'west', region: 'West', w1: 0, w2: 0, w3: 0 },
	{ id: 'central', region: 'Central', w1: 0, w2: 0, w3: 0 },
]

// What a spreadsheet puts on the clipboard: tabs between cells, line breaks between rows.
const sheetText = '140\t152\n98\t101'

export default function Shipments() {
	const [rows, setRows] = useState<Region[]>(initialRows)
	const [last, setLast] = useState('Nothing pasted yet.')
	return (
		<>
			<Table
				rows={rows}
				columns={columns}
				aria-label="Shipments by week"
				cellSelection
				editable
				onCellEdit={(edits, details) => {
					// A paste is one report with the reason `paste`, whatever its size.
					setRows((current) => applyEdits(current, edits))
					setLast(`${details.reason}: ${edits.length} cells`)
				}}
			/>
			<label style={{ display: 'grid', gap: 4, fontSize: 13 }}>
				Rows from a spreadsheet
				<textarea
					readOnly
					rows={2}
					value={sheetText}
					style={{ font: '13px/1.5 ui-monospace, monospace', inlineSize: '14em', resize: 'none' }}
				/>
			</label>
			<p>Last report: {last}</p>
		</>
	)
}
