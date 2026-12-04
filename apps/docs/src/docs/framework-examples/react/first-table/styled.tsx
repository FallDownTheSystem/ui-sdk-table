'use client'

import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef } from '@ui-sdk-table/core'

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

const firstSort = [{ id: 'score', desc: true }]

const styles = `
.demo-first-table-styled table {
	border-collapse: collapse;
	font-size: 14px;
}

.demo-first-table-styled [data-slot='table-cell'] {
	padding: 8px 14px;
	border-block-end: 1px solid light-dark(#e3e3e8, #3a3937);
	text-align: start;
}

.demo-first-table-styled thead th {
	color: var(--muted-foreground,GrayText);
	font-weight: 500;
}

.demo-first-table-styled [data-format='decimal'] {
	text-align: end;
	font-variant-numeric: tabular-nums;
}

.demo-first-table-styled th button {
	padding: 0;
	border: 0;
	background: none;
	font: inherit;
	color: inherit;
	cursor: pointer;
}

.demo-first-table-styled [data-sorted='asc'] button::after {
	content: ' ↑';
}

.demo-first-table-styled [data-sorted='desc'] button::after {
	content: ' ↓';
}

.demo-first-table-styled tbody tr:hover {
	background: var(--muted, ButtonFace);
}

.demo-first-table-styled [data-slot='table-cell']:focus-visible {
	outline: 2px solid Highlight;
	outline-offset: -2px;
}
`

export default function Styled() {
	return (
		<div className="demo-first-table-styled">
			<style>{styles}</style>
			<Table
				rows={people}
				columns={columns}
				aria-label="People by score"
				defaultSort={firstSort}
				alwaysSorted
			/>
		</div>
	)
}
