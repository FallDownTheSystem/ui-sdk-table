import { createSignal } from 'solid-js'
import type { ColumnDef } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/solid/reference'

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

export default function ColumnReorderOrder() {
	// Empty until a person moves a column: then it holds every id in its place.
	const [order, setOrder] = createSignal<readonly string[]>([])

	return (
		<div class="solid-column-reorder-order">
			<style>{`@scope (.solid-column-reorder-order) {
		th[data-slot='table-cell'] {cursor: grab; user-select: none;}
		th[data-moving] {outline: 2px dashed Highlight; outline-offset: -2px;}
		th[data-grabbed] {cursor: grabbing; background: color-mix(in oklab, Highlight 15%, Canvas);}
		}`}</style>
			<Table
				rows={planets}
				columns={columns}
				columnOrder={order()}
				onColumnOrderChange={(next) => setOrder(next)}
				reorderable
				aria-label="Planets"
			/>
			<p data-testid="order">Order: {order().length ? order().join(', ') : 'as defined'}</p>
		</div>
	)
}
