import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Week = {
	id: string
	name: string
	mon: string
	tue: string
	wed: string
	thu: string
	fri: string
}

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'mon', header: 'Mon' },
	{ id: 'tue', header: 'Tue' },
	{ id: 'wed', header: 'Wed' },
	{ id: 'thu', header: 'Thu' },
	{ id: 'fri', header: 'Fri' },
]

const roster: Week[] = [
	{ id: 'ada', name: 'Ada', mon: 'Early', tue: 'Early', wed: 'Off', thu: 'Late', fri: 'Late' },
	{ id: 'ben', name: 'Ben', mon: 'Late', tue: 'Off', wed: 'Early', thu: 'Early', fri: 'Night' },
	{ id: 'cleo', name: 'Cleo', mon: 'Night', tue: 'Night', wed: 'Late', thu: 'Off', fri: 'Early' },
	{ id: 'dev', name: 'Dev', mon: 'Off', tue: 'Late', wed: 'Night', thu: 'Night', fri: 'Off' },
]

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Week>
	table.setAttribute('aria-label', 'Shift roster')
	table.rows = roster
	table.columns = columns
	host.append(table)
	const line = document.createElement('p')
	line.dataset.testid = 'active'
	host.append(line)
	// The view names the active cell by id, so the line reads it from the data.
	const update = () => {
		const cell = table.api?.getView().activeCell
		const person = cell && roster.find((row) => row.id === cell.rowId)
		const day = cell && columns.find((column) => column.id === cell.columnId)
		line.textContent = `Active: ${cell ? `${person?.name}, ${day?.header}` : 'No shift is active.'}`
	}
	update()
	return table.api?.subscribe(update)
}
