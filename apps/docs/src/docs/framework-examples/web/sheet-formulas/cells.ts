import {
	type ColumnDef,
	type FormulaView,
	applyEdits,
	rowNumberColumn,
	type CellFormulas,
} from '@ui-sdk-table/core'
import { createFormulaEngine } from '@ui-sdk-table/core/formulas'
import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Line = { id: string; item: string; price: number | null; qty: number | null; total?: unknown }

const lines: Line[] = [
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

// The stored form holds ids: `[price]` is "this row", `[total@l1]` the total of row l1.
const formulas: CellFormulas = {
	cells: {
		l1: { total: '=[price]*[qty]' },
		l2: { total: '=[price]*[qty]' },
		l3: { total: '=[price]*[qty]' },
		sum: { total: '=SUM([total@l1]:[total@l3])' },
	},
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Line>
	table.setAttribute('aria-label', 'An order with formulas')
	table.rows = lines
	table.columns = columns
	table.locale = 'en-US'
	table.sheet = true
	table.columnLetters = true
	table.addEventListener('celledit', ({ detail }) => {
		table.rows = applyEdits(table.rows ?? [], detail.value)
	})
	table.formulas = createFormulaEngine()
	table.cellFormulas = formulas
	table.addEventListener('cellformulaschange', ({ detail }) => {
		table.cellFormulas = detail.value
	})
	const form = document.createElement('form')
	const address = document.createElement('output')
	address.dataset.testid = 'address'
	const field = document.createElement('input')
	field.setAttribute('aria-label', 'Formula of the active cell')
	field.placeholder = 'Press a cell, then type ='
	field.autocomplete = 'off'
	field.spellcheck = false
	const status = document.createElement('p')
	status.setAttribute('role', 'status')
	form.append(address, field, status)
	host.append(form)
	let draft: FormulaView | null = null
	const focusCell = () => table.querySelector<HTMLElement>('[data-active]')?.focus()
	function read() {
		const cell = draft ?? table.api?.getView().formula
		address.textContent = cell?.address || '—'
		field.disabled = !cell
		if (!draft && field.value !== (cell?.text ?? '')) field.value = cell?.text ?? ''
	}
	field.addEventListener('input', () => {
		draft ??= table.api?.getView().formula ?? null
		field.removeAttribute('aria-invalid')
		status.textContent = ''
	})
	field.addEventListener('keydown', (event) => {
		if (event.key !== 'Escape') return
		event.preventDefault()
		draft = null

		status.textContent = ''
		field.removeAttribute('aria-invalid')
		read()
		focusCell()
	})
	form.addEventListener('submit', (event) => {
		event.preventDefault()
		void commit()
	})
	async function commit() {
		const cell = draft
		try {
			if (cell) await table.api?.editCell(cell.rowId, cell.columnId, field.value)
			draft = null

			field.removeAttribute('aria-invalid')
			status.textContent = ''
			read()
			focusCell()
		} catch (error) {
			field.setAttribute('aria-invalid', 'true')
			status.textContent =
				error instanceof Error
					? typeof error.cause === 'string'
						? error.cause
						: error.message
					: String(error)
		}
	}
	host.append(table)
	read()
	return table.api?.subscribe(read)
}
