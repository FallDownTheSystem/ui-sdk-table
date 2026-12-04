import { usePart, usePrimitive } from '@ui-sdk/solid/primitive'
import { createMemo, createSignal, For, onCleanup } from 'solid-js'
import {
	cellProps,
	structureSnapshot,
	table,
	tableLayout,
	type ColumnDef,
	type DataLayoutRow,
	type PartState,
} from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRow,
} from '@ui-sdk-table/solid'

type Pick = { id: string; item: string; qty: number }

const picks: Pick[] = [
	{ id: 'p1', item: 'Desk lamp', qty: 2 },
	{ id: 'p2', item: 'Office chair', qty: 1 },
	{ id: 'p3', item: 'Monitor arm', qty: 4 },
	{ id: 'p4', item: 'Cable tray', qty: 6 },
	{ id: 'p5', item: 'Footrest', qty: 3 },
]

const columns: ColumnDef[] = [
	{ id: 'item', header: 'Item' },
	{ id: 'qty', header: 'Qty', format: 'integer' },
	{ id: 'status', header: 'Status', value: () => '' },
]

export default function SlotPropsPicking() {
	const handle = usePrimitive(table, () => ({
		rows: picks,
		columns,
		selection: 'multiple' as const,
	}))
	const api = handle.api
	const snapshot = structureSnapshot(handle.instance)
	const [structure, setStructure] = createSignal(snapshot())
	onCleanup(handle.instance.subscribe(() => setStructure(snapshot())))
	const layout = createMemo(() => {
		void structure()
		return tableLayout(api)
	})
	const rows = () => layout().body.filter((row): row is DataLayoutRow => row.kind === 'row')

	const grid = usePart(
		handle,
		'root',
		undefined,
		{
			'aria-label': 'Picking list',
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
													{cell().column.header}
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
									// The states come from the parts, so a new selection renders the row and no other.
									<TableRow value={row().value} index={row().index}>
										{(rowState: PartState) => (
											<For each={row().cells} keyed={(cell) => cell.key}>
												{(cell) => (
													<TableCell value={cell().value} row={cell().row} col={cell().col}>
														{(cellState: PartState) => {
															const props = () => cellProps(api, row(), cell(), rowState, cellState)
															return cell().column.id === 'status' ? (
																<label>
																	<input
																		type="checkbox"
																		checked={props().selected}
																		onChange={() => props().toggleSelected()}
																	/>{' '}
																	{props().selected ? 'Picked' : 'Waiting'}
																</label>
															) : (
																props().text
															)
														}}
													</TableCell>
												)}
											</For>
										)}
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
	return (
		<div class="solid-slot-props-picking">
			<style>{`@scope (.solid-slot-props-picking) { tr[data-selected] {background: light-dark(#e8f5e9, #1a3a2a);} label { display: inline-flex; align-items: center; gap: 6px; } }`}</style>
			{grid}
		</div>
	)
}
