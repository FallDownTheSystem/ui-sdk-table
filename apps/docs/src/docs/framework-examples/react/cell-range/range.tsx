'use client'

import { useEffect, useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import { applyEdits, type ColumnDef, type RangeSummary } from '@ui-sdk-table/core'

type Week = { id: string; name: string; mon: number; tue: number; wed: number }

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name', editable: false },
	{ id: 'mon', header: 'Mon', format: 'decimal' },
	{ id: 'tue', header: 'Tue', format: 'decimal' },
	{ id: 'wed', header: 'Wed', format: 'decimal' },
]

const initialRows: Week[] = [
	{ id: 'w1', name: 'Ada', mon: 7.5, tue: 8, wed: 6 },
	{ id: 'w2', name: 'Ben', mon: 8, tue: 7.5, wed: 8 },
	{ id: 'w3', name: 'Cleo', mon: 6, tue: 6, wed: 7.5 },
]

export default function Range() {
	const [rows, setRows] = useState<Week[]>(initialRows)
	const [controller] = useState(createTableController)
	const [summary, setSummary] = useState<RangeSummary | null>(null)
	useEffect(() => {
		let timer: ReturnType<typeof setTimeout> | undefined
		const count = () => setSummary(controller.getSelectionSummary())
		const read = () => {
			clearTimeout(timer)
			const cells = controller.getView()?.cellSelection
			if (!cells || cells.rows * cells.columns <= 1) count()
			else timer = setTimeout(count, 100)
		}
		const stop = controller.subscribe(read)
		read()
		return () => {
			clearTimeout(timer)
			stop()
		}
	}, [controller])
	return (
		<>
			<Table
				rows={rows}
				columns={columns}
				aria-label="Hours of the week"
				controller={controller}
				cellSelection
				editable
				onCellEdit={(edits) => setRows((current) => applyEdits(current, edits))}
			/>
			<p data-testid="summary">
				{summary && summary.numbers > 1
					? `${summary.numbers} cells, sum ${summary.texts.sum}, average ${summary.texts.mean}`
					: 'Select two cells or more.'}
			</p>
		</>
	)
}
