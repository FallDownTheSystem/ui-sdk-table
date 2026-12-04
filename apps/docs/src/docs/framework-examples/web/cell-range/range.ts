import { type ColumnDef, applyEdits } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Week = { id: string; name: string; mon: number; tue: number; wed: number }

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name', editable: false },
	{ id: 'mon', header: 'Mon', format: 'decimal' },
	{ id: 'tue', header: 'Tue', format: 'decimal' },
	{ id: 'wed', header: 'Wed', format: 'decimal' },
]

const rows: Week[] = [
	{ id: 'w1', name: 'Ada', mon: 7.5, tue: 8, wed: 6 },
	{ id: 'w2', name: 'Ben', mon: 8, tue: 7.5, wed: 8 },
	{ id: 'w3', name: 'Cleo', mon: 6, tue: 6, wed: 7.5 },
]

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Week>
	table.setAttribute('aria-label', 'Hours of the week')
	table.rows = rows
	table.columns = columns
	table.cellSelection = true
	table.editable = true
	table.addEventListener('celledit', ({ detail }) => {
		table.rows = applyEdits(table.rows ?? [], detail.value)
	})

	host.append(table)
	const status = document.createElement('p')
	status.setAttribute('role', 'status')
	host.append(status)
	status.dataset.testid = 'summary'
	let timer: ReturnType<typeof setTimeout> | undefined
	const update = () => {
		const summary = table.api?.getSelectionSummary()
		status.textContent =
			summary && summary.numbers > 1
				? `${summary.numbers} cells, sum ${summary.texts.sum}, average ${summary.texts.mean}`
				: 'Select two cells or more.'
	}
	update()
	const stop = table.api?.subscribe(() => {
		clearTimeout(timer)
		timer = setTimeout(update, 100)
	})
	return () => {
		clearTimeout(timer)
		stop?.()
	}
}
