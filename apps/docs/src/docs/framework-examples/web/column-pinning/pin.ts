import type { ColumnDef, ColumnPinning } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Week = {
	id: string
	name: string
	team: string
	mon: number
	tue: number
	wed: number
	thu: number
	fri: number
	total: number
}

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name', width: 110 },
	{ id: 'team', header: 'Team', width: 110 },
	{ id: 'mon', header: 'Mon', width: 80, format: 'decimal' },
	{ id: 'tue', header: 'Tue', width: 80, format: 'decimal' },
	{ id: 'wed', header: 'Wed', width: 80, format: 'decimal' },
	{ id: 'thu', header: 'Thu', width: 80, format: 'decimal' },
	{ id: 'fri', header: 'Fri', width: 80, format: 'decimal' },
	{ id: 'total', header: 'Total', width: 90, format: 'decimal' },
]

const weeks: Week[] = [
	{ id: 'w1', name: 'Ada', team: 'Design', mon: 7.5, tue: 8, wed: 6, thu: 8, fri: 5, total: 34.5 },
	{ id: 'w2', name: 'Ben', team: 'Support', mon: 8, tue: 7.5, wed: 8, thu: 8, fri: 6.5, total: 38 },
	{
		id: 'w3',
		name: 'Cleo',
		team: 'Platform',
		mon: 6,
		tue: 6,
		wed: 7.5,
		thu: 8,
		fri: 8,
		total: 35.5,
	},
	{ id: 'w4', name: 'Dev', team: 'Platform', mon: 8, tue: 8, wed: 8, thu: 4, fri: 0, total: 28 },
]

// A pinned cell sticks at its offset, over an opaque background.
const styles = `
.web-column-pinning { max-inline-size: 440px; overflow-x: auto; }
.web-column-pinning [data-slot='table'] { inline-size: max-content; table-layout: fixed; border-collapse: separate; border-spacing: 0; }
.web-column-pinning [data-slot='table-col'] { width: var(--table-column-width); }
.web-column-pinning [data-slot='table-cell'][data-pinned] { position: sticky; z-index: 1; background: Canvas; }
.web-column-pinning [data-pinned='start'] { inset-inline-start: var(--table-pin-offset); }
.web-column-pinning [data-pinned='end'] { inset-inline-end: var(--table-pin-offset); }
.web-column-pinning [data-pinned='start'][data-pinned-edge] { box-shadow: inset -2px 0 0 GrayText; }
.web-column-pinning [data-pinned='end'][data-pinned-edge] { box-shadow: inset 2px 0 0 GrayText; }
`

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const style = document.createElement('style')
	style.textContent = styles
	const frame = document.createElement('div')
	frame.className = 'web-column-pinning'
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Week>
	table.setAttribute('aria-label', 'Hours by day')
	table.rows = weeks
	table.columns = columns
	table.columnPinning = {}
	const pinned = (id: string) =>
		!!(table.columnPinning?.start?.includes(id) || table.columnPinning?.end?.includes(id))
	const name = button('Pin the name', () =>
		table.api?.pinColumn('name', pinned('name') ? null : 'start'),
	)
	const total = button('Pin the total', () =>
		table.api?.pinColumn('total', pinned('total') ? null : 'end'),
	)
	table.addEventListener('columnpinningchange', ({ detail }) => {
		table.columnPinning = detail.value as ColumnPinning
		name.textContent = `${pinned('name') ? 'Free' : 'Pin'} the name`
		total.textContent = `${pinned('total') ? 'Free' : 'Pin'} the total`
	})
	const tools = document.createElement('div')
	tools.append(name, total)
	frame.append(table)
	host.append(style, tools, frame)
}
