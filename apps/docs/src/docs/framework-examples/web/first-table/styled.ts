import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Person = { id: string; name: string; team: string; score: number }

const people: Person[] = [
	{ id: 'p1', name: 'Ines Moreau', team: 'Design', score: 82.5 },
	{ id: 'p2', name: 'Kofi Mensah', team: 'Platform', score: 91 },
	{ id: 'p3', name: 'Wren Takahashi', team: 'Design', score: 77.25 },
	{ id: 'p4', name: 'Hollis Grant', team: 'Support', score: 88 },
]

const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'team', header: 'Team', sortable: true },
	{ id: 'score', header: 'Score', sortable: true, format: 'decimal' },
]

export default function mount(host: HTMLElement) {
	const style = document.createElement('style')
	style.textContent = `
	.people-scores { border-collapse: collapse; font-size: 14px }
	.people-scores [data-slot='table-cell'] { padding: 8px 14px; border-block-end: 1px solid GrayText; text-align: start }
	.people-scores [data-format='decimal'] { text-align: end; font-variant-numeric: tabular-nums }
	.people-scores [data-sorted='asc'] button::after { content: ' ↑' }
	.people-scores [data-sorted='desc'] button::after { content: ' ↓' }
	.people-scores [data-slot='table-cell']:focus-visible { outline: 2px solid Highlight; outline-offset: -2px }
	`
	host.append(style)
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Person>
	table.setAttribute('aria-label', 'People by score')
	table.rows = people
	table.columns = columns
	table.className = 'people-scores'
	table.defaultSort = [{ id: 'score', desc: true }]
	table.alwaysSorted = true

	host.append(table)
}
