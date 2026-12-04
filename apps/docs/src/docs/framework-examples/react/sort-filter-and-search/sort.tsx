'use client'

import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef } from '@ui-sdk-table/core'

type Runner = { id: string; name: string; club: string; time: number }

const runners: Runner[] = [
	{ id: 'r1', name: 'Jack Ellis', club: 'Harriers', time: 34.12 },
	{ id: 'r2', name: 'Ivy Adams', club: 'Striders', time: 33.48 },
	{ id: 'r3', name: 'Cleo Vance', club: 'Harriers', time: 35.02 },
	{ id: 'r4', name: 'Ben Nolan', club: 'Striders', time: 32.57 },
	{ id: 'r5', name: 'Rosa Diaz', club: 'Pacers', time: 33.9 },
]

const columns: ColumnDef<Runner>[] = [
	{ id: 'name', header: 'Runner', sortable: true },
	{ id: 'club', header: 'Club', sortable: true },
	{
		id: 'time',
		header: '10 km',
		sortable: true,
		format: 'decimal',
		formatOptions: { suffix: ' min' },
	},
]

const styles = `
.demo-sort-filter-and-search-sort th[data-sort-index] {
	color: var(--accent-foreground,LinkText);
}

.demo-sort-filter-and-search-sort th[data-sort-index]::before {
	content: attr(data-sort-index) ' ';
}
`

export default function Sort() {
	return (
		<div className="demo-sort-filter-and-search-sort">
			<style>{styles}</style>
			<Table rows={runners} columns={columns} aria-label="Results of the 10 km run" />
		</div>
	)
}
