# Web Components: A formula writer

[All examples and setup](./examples.md)

## writer

```ts title="writer.ts"
import {
	type ColumnDef,
	type FormulaView,
	applyEdits,
	rowNumberColumn,
	type CellFormulas,
} from '@ui-sdk-table/core'
import {
	createFormulaEngine,
	FORMULA_FUNCTIONS,
	formulaHelp,
	insertReference,
} from '@ui-sdk-table/core/formulas'
import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Line = { id: string; item: string; price: number | null; qty: number | null; total?: unknown }

const lines: Line[] = [
	{ id: 'l1', item: 'Desk lamp', price: 39, qty: 4, total: 156 },
	{ id: 'l2', item: 'Monitor arm', price: 89, qty: 2, total: 178 },
	{ id: 'l3', item: 'Keyboard', price: 59, qty: 3, total: 177 },
	{ id: 'l4', item: 'Order total', price: null, qty: null, total: null },
]

const columns: ColumnDef<Line>[] = [
	rowNumberColumn<Line>(),
	{ id: 'item', header: 'Item', allowFormula: false },
	{ id: 'price', header: 'Price', format: 'decimal' },
	{ id: 'qty', header: 'Qty', format: 'integer' },
	{ id: 'total', header: 'Total', format: 'decimal' },
]

const formulas: CellFormulas = {
	cells: {
		l1: { total: '=[price]*[qty]' },
		l2: { total: '=[price]*[qty]' },
		l3: { total: '=[price]*[qty]' },
	},
}

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Line>
	table.setAttribute('aria-label', 'An order with a formula writer')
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
	let editing = false
	const focusCell = () => table.querySelector<HTMLElement>('[data-active]')?.focus()
	function endPicking() {
		editing = false
		if (picked) status.textContent = ''
		picked = null
		if (table.pickCells) table.pickCells = false
	}
	function cancel() {
		draft = null
		endPicking()
		status.textContent = ''
		field.removeAttribute('aria-invalid')
	}
	function read() {
		const cell = table.api?.getView().formula
		if (draft && (draft.rowId !== cell?.rowId || draft.columnId !== cell?.columnId)) cancel()
		address.textContent = cell?.address || '—'
		field.disabled = !cell
		if (!draft && field.value !== (cell?.text ?? '')) field.value = cell?.text ?? ''
		help()
	}
	field.addEventListener('input', () => {
		editing = field.matches(':focus')
		draft ??= table.api?.getView().formula ?? null
		field.removeAttribute('aria-invalid')
		status.textContent = ''
		picked = null
		help()
	})
	field.addEventListener('keydown', (event) => {
		if (event.key !== 'Escape') return
		event.preventDefault()
		cancel()
		read()
		focusCell()
	})
	form.addEventListener('submit', (event) => {
		event.preventDefault()
		void commit()
	})
	async function commit() {
		endPicking()
		const cell = draft
		try {
			if (cell) await table.api?.editCell(cell.rowId, cell.columnId, field.value)
			cancel()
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
	const hint = document.createElement('p')
	hint.dataset.testid = 'hint'
	const suggestions = document.createElement('ul')
	suggestions.setAttribute('aria-label', 'Functions')
	form.insertBefore(hint, status)
	form.insertBefore(suggestions, status)
	let picked: { start: number; end: number } | null = null
	let marksKey = ''
	let markedRows: readonly Line[] | undefined
	function help() {
		const api = table.api
		if (!api) return
		const value = field.value
		const caret = field.selectionEnd ?? 0
		const help = formulaHelp(value, caret, { locale: 'en-US' })
		const picking =
			editing &&
			!!draft &&
			value.startsWith('=') &&
			(field.selectionStart ?? 0) > 0 &&
			(help.reference || !!picked)
		if (table.pickCells !== picking) table.pickCells = picking
		hint.replaceChildren()
		const call = help.call
		if (call?.info) {
			hint.append(`${call.name}(`)
			call.info.arguments.forEach((arg, i) => {
				if (i) hint.append(', ')
				if (i !== call.argument) hint.append(arg.name)
				else {
					const current = document.createElement('strong')
					current.textContent = arg.name
					hint.append(current)
				}
			})
			hint.append(')')
		}
		suggestions.replaceChildren()
		const token = help.token
		if (draft && token && (token.kind === 'name' || token.kind === 'function')) {
			for (const info of FORMULA_FUNCTIONS.filter((info) =>
				info.name.startsWith(token.text.toUpperCase()),
			).slice(0, 6)) {
				const item = document.createElement('li')
				const choose = button(`${info.name} ${info.help}`, () => {
					const next = insertReference(field.value, token, `${info.name}(`)
					field.value = next.text
					picked = null
					field.focus()
					editing = field.matches(':focus')
					field.setSelectionRange(next.end, next.end)
					helpAtCaret()
				})
				choose.addEventListener('pointerdown', (event) => event.preventDefault())
				item.append(choose)
				suggestions.append(item)
			}
		}
		const cell = draft ?? api.getView().formula
		const key = JSON.stringify([cell?.rowId, cell?.columnId, value])
		if (key !== marksKey || markedRows !== table.rows) {
			marksKey = key
			markedRows = table.rows
			const refs = cell && value.startsWith('=') ? api.getFormulaReferences(value, cell) : []
			const mark = api.getReferenceMarks(refs)
			table.cellAttrs = refs.length
				? (ctx) => {
						const hit = ctx.kind === 'cell' && mark(ctx.node.id, ctx.column.id)
						return hit
							? {
									'data-reference': String(hit.index % 4),
									'data-reference-edge': hit.edges || undefined,
								}
							: undefined
					}
				: undefined
		}
	}
	function helpAtCaret() {
		if (field.selectionStart !== field.selectionEnd || picked?.end !== field.selectionEnd)
			picked = null
		help()
	}
	for (const event of ['focus', 'select', 'click', 'keyup'])
		field.addEventListener(event, helpAtCaret)
	field.addEventListener('blur', endPicking)
	table.addEventListener('pickedcellschange', ({ detail }) => {
		if (!detail.value || !table.pickCells) return
		const ref = table.api?.getRangeAddress(detail.value)
		if (!ref) return
		const next = insertReference(
			field.value,
			picked ?? { start: field.selectionStart ?? 0, end: field.selectionEnd ?? 0 },
			ref,
		)
		field.value = next.text
		picked = { start: next.start, end: next.end }
		status.textContent = `Picked ${ref}`
		field.setSelectionRange(next.end, next.end)
		help()
	})
	field.addEventListener('keydown', (event) => {
		if (!table.pickCells || event.altKey) return
		const arrows = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] as const
		const key = arrows.find((key) => key === event.key)
		if (!key) return
		event.preventDefault()
		table.api?.movePick(key, {
			extend: event.shiftKey,
			edge: event.ctrlKey || event.metaKey,
			start: picked === null,
		})
	})
	host.append(table)
	read()
	return table.api?.subscribe(read)
}
```
