import { Button } from '@ui-sdk/solid/button'
import { createSignal } from 'solid-js'
import { type ColumnDef, type ColumnPinning, type ColumnVisibility } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

type City = { id: string; name: string; country: string; people: number; area: number }

const cities: City[] = [
	{ id: 'c1', name: 'Lisbon', country: 'Portugal', people: 545000, area: 100 },
	{ id: 'c2', name: 'Vienna', country: 'Austria', people: 1982000, area: 415 },
	{ id: 'c3', name: 'Oslo', country: 'Norway', people: 709000, area: 454 },
]

const columns: ColumnDef<City>[] = [
	// A city has no name to hide: the column stays.
	{ id: 'name', header: 'City', width: 140, hideable: false },
	{ id: 'country', header: 'Country', width: 140 },
	{ id: 'people', header: 'People', width: 130, format: 'integer' },
	{ id: 'area', header: 'Area, km²', width: 130, format: 'integer' },
]

export default function ColumnDefinitionsLayout() {
	const controller = createTableController()
	const [visibility, setVisibility] = createSignal<ColumnVisibility>({})
	const [pinning, setPinning] = createSignal<ColumnPinning>({})

	return (
		<div class="solid-column-definitions-layout">
			<style>{`@scope (.solid-column-definitions-layout) {
		table {table-layout: fixed; border-spacing: 0; width: max-content;}
		col {width: var(--table-column-width);}
		th {position: relative;}
		[data-slot='table-resizer'] {position: absolute; inset-block: 0; inset-inline-end: 0; width: 7px; cursor: col-resize; touch-action: none; border-inline-end: 1px solid GrayText;}
		[data-pinned='start'] {position: sticky; inset-inline-start: var(--table-pin-offset); background: Canvas;}
		}`}</style>
			<div>
				<Button onClick={() => controller.toggleColumnVisibility('country')}>
					{visibility().country === false ? 'Show' : 'Hide'} the country
				</Button>
				<Button
					onClick={() =>
						controller.pinColumn('name', pinning().start?.includes('name') ? null : 'start')
					}
				>
					{pinning().start?.includes('name') ? 'Free' : 'Pin'} the city
				</Button>
				<Button onClick={() => controller.resetColumnWidths()}>Reset the widths</Button>
			</div>
			<Table
				columnVisibility={visibility()}
				onColumnVisibilityChange={(next) => setVisibility(next)}
				columnPinning={pinning()}
				onColumnPinningChange={(next) => setPinning(next)}
				rows={cities}
				columns={columns}
				controller={controller}
				resizable
				reorderable
				aria-label="Cities"
			/>
		</div>
	)
}
