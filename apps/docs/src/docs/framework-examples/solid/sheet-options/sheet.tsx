import { Button } from '@ui-sdk/solid/button'
import { createSignal, onSettled } from 'solid-js'
import { applyEdits, type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

type Item = { id: string; name: string; price: number; stock: number }

const columns: ColumnDef<Item>[] = [
	{ id: 'name', header: 'Item' },
	{ id: 'price', header: 'Price', format: 'decimal' },
	{ id: 'stock', header: 'Stock', format: 'integer' },
]

export default function SheetOptionsSheet() {
	const [rows, setRows] = createSignal<Item[]>([
		{ id: 'i1', name: 'Notebook', price: 4.5, stock: 120 },
		{ id: 'i2', name: 'Pencil', price: 0.8, stock: 640 },
		{ id: 'i3', name: 'Eraser', price: 1.2, stock: 310 },
		{ id: 'i4', name: 'Ruler', price: 2.3, stock: 95 },
	])

	const controller = createTableController()
	const [view, setView] = createSignal<TableView>()
	onSettled(() => {
		const read = () => setView(controller.getView())
		read()
		return controller.subscribe(read)
	})

	return (
		<div class="solid-sheet-options-sheet">
			<style>{`@scope (.solid-sheet-options-sheet) {
		td[data-selected] {background-color: Highlight; color: HighlightText;}
		[data-slot='table-fill-handle'] {display: block; position: absolute; inset-block-end: 0; inset-inline-end: 0; width: 8px; height: 8px; background: Highlight; cursor: crosshair; touch-action: none;}
		td:has([data-slot='table-fill-handle']) {position: relative;}
		}`}</style>
			<div>
				<Button disabled={!view()?.canUndo} onClick={() => controller.undo()}>
					Undo
				</Button>
				<Button disabled={!view()?.canRedo} onClick={() => controller.redo()}>
					Redo
				</Button>
			</div>
			<Table
				rows={rows()}
				columns={columns}
				controller={controller}
				sheet
				aria-label="Stock of the shop"
				onCellEdit={(edits) => setRows((current) => applyEdits(current, edits))}
			/>
		</div>
	)
}
