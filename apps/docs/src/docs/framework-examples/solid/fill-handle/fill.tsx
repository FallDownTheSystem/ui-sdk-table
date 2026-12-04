import { Button } from '@ui-sdk/solid/button'
import { createSignal } from 'solid-js'
import { applyEdits, type ColumnDef } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

type Lesson = { id: string; week: number | null; day: string; room: string }

const columns: ColumnDef<Lesson>[] = [
	{ id: 'week', header: 'Week', format: 'integer' },
	{ id: 'day', header: 'Day' },
	{ id: 'room', header: 'Room' },
]

export default function FillFill() {
	const [rows, setRows] = createSignal<Lesson[]>([
		{ id: 'l1', week: 1, day: '2027-01-04', room: 'A1' },
		{ id: 'l2', week: 2, day: '2027-01-11', room: 'B2' },
		{ id: 'l3', week: null, day: '', room: '' },
		{ id: 'l4', week: null, day: '', room: '' },
		{ id: 'l5', week: null, day: '', room: '' },
	])

	const controller = createTableController()

	// The first two rows are the source: numbers and days with one step go on as a series.
	function fillDown() {
		controller.selectCells({ rowId: 'l1', columnId: 'week' }, { rowId: 'l5', columnId: 'room' })
		void controller.fillCells('down', 2)
	}

	return (
		<div class="solid-fill-fill">
			<style>{`@scope (.solid-fill-fill) {
		td[data-selected] {background-color: Highlight; color: HighlightText;}
		[data-slot='table-fill-handle'] {display: block; position: absolute; inset-block-end: 0; inset-inline-end: 0; width: 8px; height: 8px; background: Highlight; cursor: crosshair; touch-action: none;}
		td:has([data-slot='table-fill-handle']) {position: relative;}
		}`}</style>
			<Button onClick={fillDown}>Fill down from two rows</Button>
			<Table
				rows={rows()}
				columns={columns}
				controller={controller}
				sheet
				aria-label="Lessons of a course"
				onCellEdit={(edits) => setRows((current) => applyEdits(current, edits))}
			/>
		</div>
	)
}
