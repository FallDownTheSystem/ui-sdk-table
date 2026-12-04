'use client'

import { useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef, ColumnPinning } from '@ui-sdk-table/core'
import { Button } from '@ui-sdk/react/button'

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
.demo-column-pinning { max-inline-size: 440px; overflow-x: auto; }
.demo-column-pinning [data-slot='table'] { inline-size: max-content; table-layout: fixed; border-collapse: separate; border-spacing: 0; }
.demo-column-pinning [data-slot='table-col'] { width: var(--table-column-width); }
.demo-column-pinning [data-slot='table-cell'][data-pinned] { position: sticky; z-index: 1; background: Canvas; }
.demo-column-pinning [data-pinned='start'] { inset-inline-start: var(--table-pin-offset); }
.demo-column-pinning [data-pinned='end'] { inset-inline-end: var(--table-pin-offset); }
.demo-column-pinning [data-pinned='start'][data-pinned-edge] { box-shadow: inset -2px 0 0 GrayText; }
.demo-column-pinning [data-pinned='end'][data-pinned-edge] { box-shadow: inset 2px 0 0 GrayText; }
`

export default function Pin() {
	const [controller] = useState(createTableController)
	const [pinning, setPinning] = useState<ColumnPinning>({})
	const pinned = (id: string) => !!(pinning.start?.includes(id) || pinning.end?.includes(id))
	return (
		<div>
			<style>{styles}</style>
			<div>
				<Button onClick={() => controller.pinColumn('name', pinned('name') ? null : 'start')}>
					{pinned('name') ? 'Free' : 'Pin'} the name
				</Button>
				<Button onClick={() => controller.pinColumn('total', pinned('total') ? null : 'end')}>
					{pinned('total') ? 'Free' : 'Pin'} the total
				</Button>
			</div>
			<div className="demo-column-pinning">
				<Table
					rows={weeks}
					columns={columns}
					controller={controller}
					columnPinning={pinning}
					onColumnPinningChange={setPinning}
					aria-label="Hours by day"
				/>
			</div>
		</div>
	)
}
