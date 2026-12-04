'use client'

import { useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import { applyEdits, type ColumnDef } from '@ui-sdk-table/core'
import { Button } from '@ui-sdk/react/button'

type Lesson = { id: string; week: number | null; day: string; room: string }

const columns: ColumnDef<Lesson>[] = [
	{ id: 'week', header: 'Week', format: 'integer' },
	{ id: 'day', header: 'Day' },
	{ id: 'room', header: 'Room' },
]

const initialRows: Lesson[] = [
	{ id: 'l1', week: 1, day: '2027-01-04', room: 'A1' },
	{ id: 'l2', week: 2, day: '2027-01-11', room: 'B2' },
	{ id: 'l3', week: null, day: '', room: '' },
	{ id: 'l4', week: null, day: '', room: '' },
	{ id: 'l5', week: null, day: '', room: '' },
]

const styles = `
.demo-fill-fill td { position: relative; }
.demo-fill-fill td[data-selected] { background: var(--picked, light-dark(#dbeafe, #24375b)); }
.demo-fill-fill [data-slot='table-fill-handle'] {
 position: absolute;
 inset-block-end: -3px;
 inset-inline-end: -3px;
 width: 8px;
 height: 8px;
 background: Highlight;
 cursor: crosshair;
 touch-action: none;
 z-index: 1;
}
`

export default function Fill() {
	const [rows, setRows] = useState<Lesson[]>(initialRows)
	const [controller] = useState(createTableController)
	function fillDown() {
		controller.selectCells({ rowId: 'l1', columnId: 'week' }, { rowId: 'l5', columnId: 'room' })
		void controller.fillCells('down', 2)
	}
	return (
		<div className="demo-fill-fill">
			<style>{styles}</style>
			<div>
				<Button onClick={() => fillDown()}>Fill down from two rows</Button>
			</div>
			<Table
				rows={rows}
				columns={columns}
				aria-label="Lessons of a course"
				sheet
				controller={controller}
				onCellEdit={(edits) => setRows((current) => applyEdits(current, edits))}
			/>
		</div>
	)
}
