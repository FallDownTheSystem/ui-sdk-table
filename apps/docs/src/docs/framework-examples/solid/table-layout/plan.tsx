import { usePart, usePrimitive } from '@ui-sdk/solid/primitive'
import { createMemo, createSignal, For, onCleanup } from 'solid-js'
import {
	structureSnapshot,
	table,
	tableLayout,
	type ColumnDef,
	type DataLayoutRow,
} from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRow,
} from '@ui-sdk-table/solid'

type Fruit = { id: string; name: string; price: number }

const fruit: Fruit[] = [
	{ id: 'apples', name: 'Apples', price: 2.4 },
	{ id: 'cherries', name: 'Cherries', price: 9.5 },
	{ id: 'figs', name: 'Figs', price: 6.8 },
	{ id: 'pears', name: 'Pears', price: 3.1 },
	{ id: 'plums', name: 'Plums', price: 4.25 },
]

const columns: ColumnDef[] = [
	{ id: 'name', header: 'Fruit', sortable: true },
	{ id: 'price', header: 'Price per kg', format: 'decimal', sortable: true },
]

export default function TableLayoutPlan() {
	// The renderer owns the primitive, so it has the api that `tableLayout` reads.
	const handle = usePrimitive(table, () => ({ rows: fruit, columns }))
	const api = handle.api
	// A new array only when the rows or the columns changed: a sort, not a focus move.
	const snapshot = structureSnapshot(handle.instance)
	const [structure, setStructure] = createSignal(snapshot())
	onCleanup(handle.instance.subscribe(() => setStructure(snapshot())))
	const layout = createMemo(() => {
		void structure()
		return tableLayout(api)
	})
	// This table has no groups, detail rows or row window: each body row is a data row.
	const rows = () => layout().body.filter((row): row is DataLayoutRow => row.kind === 'row')

	return usePart(
		handle,
		'root',
		undefined,
		{
			'aria-label': 'Fruit prices',
			get children() {
				return (
					<>
						<TableHead>
							<For each={layout().head} keyed={(row) => row.key}>
								{(row) => (
									<TableHeaderRow value={row().value} index={row().index}>
										<For each={row().cells} keyed={(cell) => cell.key}>
											{(cell) => (
												<TableHeaderCell
													value={cell().value}
													row={cell().row}
													col={cell().col}
													header
												>
													<button
														type="button"
														onClick={(event) => api.toggleSort(cell().column.id, { event })}
													>
														{cell().column.header}
													</button>
												</TableHeaderCell>
											)}
										</For>
									</TableHeaderRow>
								)}
							</For>
						</TableHead>
						<TableBody>
							<For each={rows()} keyed={(row) => row.key}>
								{(row) => (
									<TableRow value={row().value} index={row().index}>
										<For each={row().cells} keyed={(cell) => cell.key}>
											{(cell) => (
												<TableCell value={cell().value} row={cell().row} col={cell().col}>
													{api.text(row().node.row, cell().column, row().flat.id)}
												</TableCell>
											)}
										</For>
									</TableRow>
								)}
							</For>
						</TableBody>
					</>
				)
			},
		},
		'table',
	)
}
