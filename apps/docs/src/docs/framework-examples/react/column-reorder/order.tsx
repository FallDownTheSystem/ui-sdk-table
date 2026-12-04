'use client'

import { useState } from 'react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef } from '@ui-sdk-table/core'

type Planet = { id: string; name: string; moons: number; day: number; year: number }

const columns: ColumnDef<Planet>[] = [
	{ id: 'name', header: 'Planet' },
	{ id: 'moons', header: 'Moons', format: 'integer' },
	{ id: 'day', header: 'Day, hours', format: 'decimal' },
	{ id: 'year', header: 'Year, days', format: 'integer' },
]

const planets: Planet[] = [
	{ id: 'p1', name: 'Mercury', moons: 0, day: 4222.6, year: 88 },
	{ id: 'p2', name: 'Venus', moons: 0, day: 2802, year: 225 },
	{ id: 'p3', name: 'Earth', moons: 1, day: 24, year: 365 },
	{ id: 'p4', name: 'Mars', moons: 2, day: 24.7, year: 687 },
]

// The whole header cell is the grip; a header that is picked up has data-moving.
const styles = `
.demo-column-reorder th[data-slot='table-cell'] { cursor: grab; user-select: none; }
.demo-column-reorder th[data-moving] { outline: 2px dashed Highlight; outline-offset: -2px; }
.demo-column-reorder th[data-grabbed] { cursor: grabbing; background: color-mix(in oklab, Highlight 15%, Canvas); }
`

export default function Order() {
	// Empty until a person moves a column: then it holds every id in its place.
	const [order, setOrder] = useState<readonly string[]>([])
	return (
		<div className="demo-column-reorder">
			<style>{styles}</style>
			<Table
				rows={planets}
				columns={columns}
				columnOrder={order}
				onColumnOrderChange={setOrder}
				reorderable
				aria-label="Planets"
			/>
			<p data-testid="order">Order: {order.length ? order.join(', ') : 'as defined'}</p>
		</div>
	)
}
