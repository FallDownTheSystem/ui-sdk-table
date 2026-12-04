import { createSignal, onSettled } from 'solid-js'
import {
	applyEdits,
	rowNumberColumn,
	type CellFormulas,
	type ColumnDef,
	type FormulaView,
	type TableView,
} from '@ui-sdk-table/core'
import { createFormulaEngine } from '@ui-sdk-table/core/formulas'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

// A cell that can hold a formula can hold the text of an error, such as `#DIV/0!`.
type Line = { id: string; item: string; price: number | null; qty: number | null; total?: unknown }

export default function SheetFormulasCells() {
	const [lines, setLines] = createSignal<Line[]>([
		{ id: 'l1', item: 'Desk lamp', price: 39, qty: 4, total: 156 },
		{ id: 'l2', item: 'Monitor arm', price: 89, qty: 2, total: 178 },
		{ id: 'l3', item: 'Keyboard', price: 59, qty: 3, total: 177 },
		{ id: 'sum', item: 'Order total', price: null, qty: null, total: 511 },
	])

	const columns: ColumnDef<Line>[] = [
		rowNumberColumn<Line>(),
		{ id: 'item', header: 'Item', allowFormula: false },
		{ id: 'price', header: 'Price', format: 'decimal' },
		{ id: 'qty', header: 'Qty', format: 'integer' },
		{ id: 'total', header: 'Total', format: 'decimal' },
	]

	// The stored form holds ids: `[price]` is "this row", `[total@l1]` the total of row l1.
	const [formulas, setFormulas] = createSignal<CellFormulas>({
		cells: {
			l1: { total: '=[price]*[qty]' },
			l2: { total: '=[price]*[qty]' },
			l3: { total: '=[price]*[qty]' },
			sum: { total: '=SUM([total@l1]:[total@l3])' },
		},
	})

	// One engine for the life of the table.
	const engine = createFormulaEngine()
	const controller = createTableController()
	const [view, setView] = createSignal<TableView>()
	onSettled(() => {
		const read = () => setView(controller.getView())
		read()
		return controller.subscribe(read)
	})
	const [draft, setDraft] = createSignal<{ at: FormulaView; text: string } | null>(null)
	const [error, setError] = createSignal('')
	const cell = () => draft()?.at ?? view()?.formula
	const text = () => draft()?.text ?? view()?.formula?.text ?? ''
	let frame: HTMLElement | undefined
	const backToCell = () => frame?.querySelector<HTMLElement>('[data-active]')?.focus()
	function input(value: string) {
		const at = cell()
		if (at) setDraft({ at, text: value })
		setError('')
	}
	function cancel() {
		setDraft(null)
		setError('')
	}
	async function commit() {
		const waiting = draft()
		try {
			if (waiting) await controller.editCell(waiting.at.rowId, waiting.at.columnId, waiting.text)
			cancel()

			backToCell()
		} catch (reason) {
			setError(
				reason instanceof Error
					? typeof reason.cause === 'string'
						? reason.cause
						: reason.message
					: String(reason),
			)
		}
	}

	return (
		<>
			<form
				onSubmit={(event) => {
					event.preventDefault()
					void commit()
				}}
			>
				<output data-testid="address">{cell()?.address || '—'}</output>
				<input
					aria-label="Formula of the active cell"
					placeholder="Press a cell"
					value={text()}
					disabled={!cell()}
					aria-invalid={error() ? 'true' : 'false'}
					onInput={(event) => input(event.currentTarget.value)}
					onKeyDown={(event) => {
						if (event.key === 'Escape') {
							event.preventDefault()
							cancel()
							backToCell()
						}
					}}
				/>
				<p role="status">{error()}</p>
			</form>
			<div
				ref={(el) => {
					frame = el
				}}
			>
				<Table
					cellFormulas={formulas()}
					onCellFormulasChange={(next) => setFormulas(next)}
					formulas={engine}
					rows={lines()}
					columns={columns}
					controller={controller}
					locale="en-US"
					sheet
					columnLetters
					aria-label="An order with formulas"
					onCellEdit={(edits) => setLines((current) => applyEdits(current, edits))}
				/>
			</div>
		</>
	)
}
