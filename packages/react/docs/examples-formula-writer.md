# React: A formula writer

[All examples and setup](./examples.md)

## writer

```tsx title="writer.tsx"
'use client'

import { useEffect, useLayoutEffect, useState, useRef, Fragment, type KeyboardEvent } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import {
	applyEdits,
	rowNumberColumn,
	type CellFormulas,
	type CellPick,
	type ColumnDef,
	type FormulaView,
	type TableView,
} from '@ui-sdk-table/core'
import {
	createFormulaEngine,
	formulaHelp,
	insertReference,
	FORMULA_FUNCTIONS,
} from '@ui-sdk-table/core/formulas'

type Line = { id: string; item: string; price: number | null; qty: number | null; total?: unknown }

const initialLines: Line[] = [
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

const initialFormulas: CellFormulas = {
	cells: {
		l1: { total: '=[price]*[qty]' },
		l2: { total: '=[price]*[qty]' },
		l3: { total: '=[price]*[qty]' },
	},
}

export default function Writer() {
	const [lines, setLines] = useState<Line[]>(initialLines)
	const [formulas, setFormulas] = useState<CellFormulas>(initialFormulas)
	const [controller] = useState(createTableController)
	const [engine] = useState(createFormulaEngine)
	const [view, setView] = useState<TableView>()
	useEffect(() => {
		let address: string | undefined
		const read = () => {
			const next = controller.getView()
			if (address !== next?.formula?.address) cancel()
			address = next?.formula?.address
			setView(next)
		}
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
		endPicking()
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
	const field = useRef<HTMLInputElement>(null)
	const [caret, setCaret] = useState({ start: 0, end: 0 })
	const [picked, setPicked] = useState<{ start: number; end: number } | null>(null)
	const [said, setSaid] = useState('')
	const place = useRef<number | null>(null)
	const help = formulaHelp(text, caret.end, { locale: 'en-US' })
	const formula = text.startsWith('=')
	const [editing, setEditing] = useState(false)
	const picking = editing && formula && caret.start > 0 && (help.reference || picked !== null)
	function endPicking() {
		setEditing(false)
		setPicked(null)
		setSaid('')
	}
	const word =
		help.token && (help.token.kind === 'name' || help.token.kind === 'function') ? help.token : null
	const suggestions = word
		? FORMULA_FUNCTIONS.filter((info) => info.name.startsWith(word.text.toUpperCase())).slice(0, 6)
		: []
	const refs = formula && at ? controller.getFormulaReferences(text, at) : []
	const mark = refs.length ? controller.getReferenceMarks(refs) : null
	function readCaret() {
		const el = field.current
		if (!el) return
		const start = el.selectionStart ?? 0
		const end = el.selectionEnd ?? 0
		if (start !== end || picked?.end !== end) setPicked(null)
		setCaret({ start, end })
	}
	function moveCaret(end: number) {
		place.current = end
		setCaret({ start: end, end })
	}
	useLayoutEffect(() => {
		const end = place.current
		if (end !== null) {
			field.current?.setSelectionRange(end, end)
			place.current = null
		}
	})
	function choose(name: string) {
		if (!word) return
		const next = insertReference(text, word, `${name}(`)
		field.current?.focus()
		setEditing(true)
		input(next.text)
		setPicked(null)
		moveCaret(next.end)
	}
	function pick(cells: CellPick | null) {
		const address = cells && controller.getRangeAddress(cells)
		if (!address) return
		const next = insertReference(text, picked ?? caret, address)
		input(next.text)
		setPicked({ start: next.start, end: next.end })
		setSaid(`Picked ${address}`)
		moveCaret(next.end)
	}
	function arrow(event: KeyboardEvent<HTMLInputElement>) {
		const key = event.key
		if (key === 'Escape') {
			event.preventDefault()
			cancel()
			return
		}
		if (
			!picking ||
			event.altKey ||
			!(key === 'ArrowLeft' || key === 'ArrowDown' || key === 'ArrowUp' || key === 'ArrowRight')
		)
			return
		event.preventDefault()
		controller.movePick(key, {
			extend: event.shiftKey,
			edge: event.ctrlKey || event.metaKey,
			start: picked === null,
		})
	}
	return (
		<>
			<form
				className="writer"
				onSubmit={(event) => {
					event.preventDefault()
					endPicking()
					void commit()
				}}
			>
				<output data-testid="address">{at?.address || '—'}</output>
				<input
					ref={field}
					aria-label="Formula of the active cell"
					placeholder="Press a cell, then type ="
					autoComplete="off"
					spellCheck={false}
					value={text}
					disabled={!at}
					aria-invalid={!!error}
					onBlur={endPicking}
					onChange={(event) => {
						setEditing(event.currentTarget === document.activeElement)
						setPicked(null)
						setSaid('')
						input(event.currentTarget.value)
						readCaret()
					}}
					onSelect={readCaret}
					onKeyUp={readCaret}
					onClick={readCaret}
					onKeyDown={arrow}
				/>
				{help.call?.info && (
					<p data-testid="hint">
						{help.call.name}(
						{help.call.info.arguments.map((arg, index) => (
							<Fragment key={arg.name}>
								{index > 0 && ', '}
								{index === help.call?.argument ? <strong>{arg.name}</strong> : arg.name}
							</Fragment>
						))}
						)
					</p>
				)}
				{suggestions.length > 0 && (
					<ul aria-label="Functions">
						{suggestions.map((info) => (
							<li key={info.name}>
								<button
									type="button"
									onPointerDown={(event) => event.preventDefault()}
									onClick={() => choose(info.name)}
								>
									<strong>{info.name}</strong> {info.help}
								</button>
							</li>
						))}
					</ul>
				)}
				<p role="status">{error || said}</p>
			</form>
			<div ref={frame}>
				<Table
					rows={lines}
					columns={columns}
					aria-label="An order with a formula writer"
					controller={controller}
					locale="en-US"
					sheet
					columnLetters
					cellFormulas={formulas}
					onCellFormulasChange={setFormulas}
					formulas={engine}
					onCellEdit={(edits) => setLines((current) => applyEdits(current, edits))}
					pickCells={picking}
					onPickedCellsChange={pick}
					cellAttrs={(context) => {
						if (!mark || context.kind !== 'cell') return
						const hit = mark(context.node.id, context.column.id)
						return hit
							? {
									'data-reference': String(hit.index % 4),
									'data-reference-edge': hit.edges || undefined,
								}
							: undefined
					}}
				/>
			</div>
		</>
	)
}
```
