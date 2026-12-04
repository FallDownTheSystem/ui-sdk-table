'use client'

import { useEffect, useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import { applyEdits, type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { Button } from '@ui-sdk/react/button'

type Item = { id: string; name: string; price: number; stock: number }

const columns: ColumnDef<Item>[] = [
	{ id: 'name', header: 'Item' },
	{ id: 'price', header: 'Price', format: 'decimal' },
	{ id: 'stock', header: 'Stock', format: 'integer' },
]

const initialRows: Item[] = [
	{ id: 'i1', name: 'Notebook', price: 4.5, stock: 120 },
	{ id: 'i2', name: 'Pencil', price: 0.8, stock: 640 },
	{ id: 'i3', name: 'Eraser', price: 1.2, stock: 310 },
	{ id: 'i4', name: 'Ruler', price: 2.3, stock: 95 },
]

const styles = `
.demo-sheet-options-sheet td { position: relative; }
.demo-sheet-options-sheet td[data-selected] { background: var(--picked, light-dark(#dbeafe, #24375b)); }
.demo-sheet-options-sheet [data-slot='table-fill-handle'] {
 position: absolute;
 inset-block-end: -3px;
 inset-inline-end: -3px;
 width: 8px;
 height: 8px;
 background: Highlight;
 cursor: crosshair;
 touch-action: none;
 z-index: 1;
}
`

export default function Sheet() {
	const [rows, setRows] = useState<Item[]>(initialRows)
	const [controller] = useState(createTableController)
	const [view, setView] = useState<TableView>()
	useEffect(() => {
		const read = () => setView(controller.getView())
		const stop = controller.subscribe(read)
		read()
		return stop
	}, [controller])
	return (
		<div className="demo-sheet-options-sheet">
			<style>{styles}</style>
			<div>
				<Button disabled={!view?.canUndo} onClick={() => controller.undo()}>
					Undo
				</Button>
				<Button disabled={!view?.canRedo} onClick={() => controller.redo()}>
					Redo
				</Button>
			</div>
			<Table
				rows={rows}
				columns={columns}
				aria-label="Stock of the shop"
				controller={controller}
				sheet
				onCellEdit={(edits) => setRows((current) => applyEdits(current, edits))}
			/>
		</div>
	)
}
