import { createSignal, onSettled } from 'solid-js'
import { applyEdits, type ColumnDef } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

type Week = { id: string; name: string; mon: number; tue: number; wed: number }

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name', editable: false },
	{ id: 'mon', header: 'Mon', format: 'decimal' },
	{ id: 'tue', header: 'Tue', format: 'decimal' },
	{ id: 'wed', header: 'Wed', format: 'decimal' },
]

export default function RangeCopyAndPasteRange() {
	const [rows, setRows] = createSignal<Week[]>([
		{ id: 'w1', name: 'Ada', mon: 7.5, tue: 8, wed: 6 },
		{ id: 'w2', name: 'Ben', mon: 8, tue: 7.5, wed: 8 },
		{ id: 'w3', name: 'Cleo', mon: 6, tue: 6, wed: 7.5 },
	])

	const controller = createTableController()
	const [summaryText, setSummaryText] = createSignal('Select two cells or more.')
	onSettled(() => {
		let timer: ReturnType<typeof setTimeout> | undefined
		const read = () => {
			clearTimeout(timer)
			timer = setTimeout(() => {
				const summary = controller.getSelectionSummary()
				setSummaryText(
					summary && summary.numbers > 1
						? `${summary.numbers} cells, sum ${summary.texts.sum}, average ${summary.texts.mean}`
						: 'Select two cells or more.',
				)
			}, 100)
		}
		const stop = controller.subscribe(read)
		read()
		return () => {
			clearTimeout(timer)
			stop()
		}
	})

	return (
		<div class="solid-range-copy-and-paste-range">
			<style>{`@scope (.solid-range-copy-and-paste-range) {
		td[data-selected] {background-color: Highlight; color: HighlightText;}
		[data-slot='table-fill-handle'] {display: block; position: absolute; inset-block-end: 0; inset-inline-end: 0; width: 8px; height: 8px; background: Highlight; cursor: crosshair; touch-action: none;}
		td:has([data-slot='table-fill-handle']) {position: relative;}
		}`}</style>
			<Table
				rows={rows()}
				columns={columns}
				controller={controller}
				cellSelection
				editable
				aria-label="Hours of the week"
				onCellEdit={(edits) => setRows((current) => applyEdits(current, edits))}
			/>
			<p data-testid="summary">{summaryText()}</p>
		</div>
	)
}
