'use client'

import { useEffect, useState, useRef } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import {
	applyEdits,
	rowNumberColumn,
	type CellFormulas,
	type ColumnDef,
	type FormulaView,
	type TableView,
} from '@ui-sdk-table/core'
import { createFormulaEngine } from '@ui-sdk-table/core/formulas'

type Line = { id: string; item: string; price: number | null; qty: number | null; total?: unknown }

const initialLines: Line[] = [
	{ id: 'l1', item: 'Desk lamp', price: 39, qty: 4, total: 156 },
	{ id: 'l2', item: 'Monitor arm', price: 89, qty: 2, total: 178 },
	{ id: 'l3', item: 'Keyboard', price: 59, qty: 3, total: 177 },
	{ id: 'sum', item: 'Order total', price: null, qty: null, total: 511 },
]

const columns: ColumnDef<Line>[] = [
	rowNumberColumn<Line>(),
	{ id: 'item', header: 'Item', allowFormula: false },
	{ id: 'price', header: 'Price', format: 'decimal' },
	{ id: 'qty', header: 'Qty', format: 'integer' },
	{ id: 'total', header: 'Total', format: 'decimal' },
]

const initialFormulas: CellFormulas = {
	cells: {
		l1: { total: '=[price]*[qty]' },
		l2: { total: '=[price]*[qty]' },
		l3: { total: '=[price]*[qty]' },
		sum: { total: '=SUM([total@l1]:[total@l3])' },
	},
}

export default function Cells() {
	const [lines, setLines] = useState<Line[]>(initialLines)
	const [formulas, setFormulas] = useState<CellFormulas>(initialFormulas)
	const [controller] = useState(createTableController)
	const [engine] = useState(createFormulaEngine)
	const [view, setView] = useState<TableView>()
	useEffect(() => {
		const read = () => setView(controller.getView())
		const stop = controller.subscribe(read)
		read()
		return stop
	}, [controller])
	const frame = useRef<HTMLDivElement>(null)
	const [draft, setDraft] = useState<{ at: FormulaView; text: string } | null>(null)
	const [error, setError] = useState('')
	const at = draft?.at ?? view?.formula
	const text = draft?.text ?? at?.text ?? ''
	function input(value: string) {
		if (at) {
			setDraft({ at, text: value })
			setError('')
		}
	}
	function cancel() {
		setDraft(null)
		setError('')
	}
	async function commit() {
		if (draft) {
			try {
				await controller.editCell(draft.at.rowId, draft.at.columnId, draft.text)
				cancel()
			} catch (reason) {
				setError(
					reason instanceof Error
						? typeof reason.cause === 'string'
							? reason.cause
							: reason.message
						: String(reason),
				)
				return
			}
		}
		frame.current?.querySelector<HTMLElement>('[data-active]')?.focus()
	}
	return (
		<>
			<form
				onSubmit={(event) => {
					event.preventDefault()
					void commit()
				}}
			>
				<output data-testid="address">{at?.address || '—'}</output>
				<input
					aria-label="Formula of the active cell"
					placeholder="Press a cell"
					value={text}
					disabled={!at}
					aria-invalid={!!error}
					onChange={(event) => input(event.currentTarget.value)}
					onKeyDown={(event) => {
						if (event.key === 'Escape') {
							event.preventDefault()
							cancel()
							frame.current?.querySelector<HTMLElement>('[data-active]')?.focus()
						}
					}}
				/>
				<p role="status">{error}</p>
			</form>
			<div ref={frame}>
				<Table
					rows={lines}
					columns={columns}
					aria-label="An order with formulas"
					controller={controller}
					locale="en-US"
					sheet
					columnLetters
					cellFormulas={formulas}
					onCellFormulasChange={setFormulas}
					formulas={engine}
					onCellEdit={(edits) => setLines((current) => applyEdits(current, edits))}
				/>
			</div>
		</>
	)
}
