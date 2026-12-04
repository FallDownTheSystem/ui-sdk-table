import { createMemo, createSignal, onSettled } from 'solid-js'
import { rowNumberColumn, type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

type City = { id: string; city: string; country: string; people: number }

const cities: City[] = [
	{ id: 'c1', city: 'Porto', country: 'Portugal', people: 232000 },
	{ id: 'c2', city: 'Ghent', country: 'Belgium', people: 265000 },
	{ id: 'c3', city: 'Tartu', country: 'Estonia', people: 97000 },
]

const columns: ColumnDef<City>[] = [
	// A column of row numbers: it stays first, and no range, copy or export holds it.
	rowNumberColumn<City>(),
	{ id: 'city', header: 'City' },
	{ id: 'country', header: 'Country' },
	{ id: 'people', header: 'People', format: 'integer' },
]

export default function RowNumbersAndLettersLetters() {
	const controller = createTableController()
	const [view, setView] = createSignal<TableView>()
	onSettled(() => {
		const read = () => setView(controller.getView())
		read()
		return controller.subscribe(read)
	})
	const said = createMemo(() => {
		const cells = view()?.cellSelection
		return cells ? `${cells.rows} by ${cells.columns} cells` : 'Nothing selected'
	})

	return (
		<div class="solid-row-numbers-and-letters-letters">
			<style>{`@scope (.solid-row-numbers-and-letters-letters) {
		td[data-selected] {background-color: Highlight; color: HighlightText;}
		[data-slot='table-fill-handle'] {display: block; position: absolute; inset-block-end: 0; inset-inline-end: 0; width: 8px; height: 8px; background: Highlight; cursor: crosshair; touch-action: none;}
		td:has([data-slot='table-fill-handle']) {position: relative;}
		}`}</style>
			<Table
				rows={cities}
				columns={columns}
				controller={controller}
				cellSelection
				columnLetters
				aria-label="Cities"
			/>
			<p role="status">{said()}</p>
		</div>
	)
}
