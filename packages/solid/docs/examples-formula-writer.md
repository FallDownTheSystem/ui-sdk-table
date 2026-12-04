# Solid: A formula writer

[All examples and setup](./examples.md)

## writer

```tsx title="writer.tsx"
import { For, createMemo, createSignal, onSettled } from 'solid-js'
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
	FORMULA_FUNCTIONS,
	createFormulaEngine,
	formulaHelp,
	insertReference,
} from '@ui-sdk-table/core/formulas'
import { type CellAttrsContext } from '@ui-sdk-table/core/reference'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

type Line = { id: string; item: string; price: number | null; qty: number | null; total?: unknown }

export default function FormulaWriterWriter() {
	const [lines, setLines] = createSignal<Line[]>([
		{ id: 'l1', item: 'Desk lamp', price: 39, qty: 4, total: 156 },
		{ id: 'l2', item: 'Monitor arm', price: 89, qty: 2, total: 178 },
		{ id: 'l3', item: 'Keyboard', price: 59, qty: 3, total: 177 },
		{ id: 'l4', item: 'Order total', price: null, qty: null, total: null },
	])

	const columns: ColumnDef<Line>[] = [
		rowNumberColumn<Line>(),
		{ id: 'item', header: 'Item', allowFormula: false },
		{ id: 'price', header: 'Price', format: 'decimal' },
		{ id: 'qty', header: 'Qty', format: 'integer' },
		{ id: 'total', header: 'Total', format: 'decimal' },
	]

	const [formulas, setFormulas] = createSignal<CellFormulas>({
		cells: {
			l1: { total: '=[price]*[qty]' },
			l2: { total: '=[price]*[qty]' },
			l3: { total: '=[price]*[qty]' },
		},
	})

	const engine = createFormulaEngine()
	const controller = createTableController()
	const [view, setView] = createSignal<TableView>()
	onSettled(() => {
		const read = () => {
			const next = controller.getView()
			const at = draft()?.at
			if (at && (at.rowId !== next.formula?.rowId || at.columnId !== next.formula?.columnId))
				cancel()
			setView(next)
		}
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
	function endPicking() {
		setEditing(false)
		setPicked(null)
		setSaid('')
	}
	function cancel() {
		endPicking()
		setDraft(null)
		setError('')
	}
	async function commit() {
		endPicking()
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
	let field: HTMLInputElement | undefined
	const [caret, setCaret] = createSignal({ start: 0, end: 0 })
	const [picked, setPicked] = createSignal<{ start: number; end: number } | null>(null)
	// A screen reader hears nothing when a script changes the text of a field, so
	// the status line says the address of each pick.
	const [said, setSaid] = createSignal('')

	const help = createMemo(() => formulaHelp(text(), caret().end, { locale: 'en-US' }))
	const formula = createMemo(() => text().startsWith('='))
	const [editing, setEditing] = createSignal(false)
	const picking = createMemo(
		() =>
			editing() &&
			!!draft() &&
			formula() &&
			caret().start > 0 &&
			(help().reference || picked() !== null),
	)

	// The functions whose name starts with the word at the caret.
	const word = createMemo(() => {
		const token = help().token
		return token && (token.kind === 'name' || token.kind === 'function') ? token : null
	})
	const suggestions = createMemo(() => {
		const typed = word()?.text.toUpperCase()
		return typed ? FORMULA_FUNCTIONS.filter((info) => info.name.startsWith(typed)).slice(0, 6) : []
	})

	function readCaret() {
		const el = field
		if (!el) return
		const start = el.selectionStart ?? 0
		const end = el.selectionEnd ?? 0
		if (start !== end || picked()?.end !== end) setPicked(null)
		setCaret({ start, end })
	}
	function place(start: number, end = start) {
		setCaret({ start, end })
		queueMicrotask(() => field?.setSelectionRange(start, end))
	}
	function typed(event: Event) {
		setEditing(field?.matches(':focus') ?? false)
		setPicked(null)
		setSaid('')
		input((event.target as HTMLInputElement).value)
		readCaret()
	}
	function choose(name: string) {
		const token = word()
		if (!token) return
		const next = insertReference(text(), token, `${name}(`)
		input(next.text)
		setPicked(null)
		field?.focus()
		setEditing(field?.matches(':focus') ?? false)
		place(next.end)
	}
	function pick(cells: CellPick | null) {
		if (!cells || !picking()) return
		const address = controller.getRangeAddress(cells)
		if (!address) return
		const next = insertReference(text(), picked() ?? caret(), address)
		input(next.text)
		setPicked({ start: next.start, end: next.end })
		setSaid(`Picked ${address}`)
		place(next.end)
	}
	const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] as const
	function arrow(event: KeyboardEvent) {
		const key = ARROWS.find((name) => name === event.key)
		if (!key || !picking() || event.altKey) return
		event.preventDefault()
		controller.movePick(key, {
			extend: event.shiftKey,
			edge: event.ctrlKey || event.metaKey,
			// After a typed character, a pick starts again from the cell of the field.
			start: picked() === null,
		})
	}

	// Each reference of the text and its cells get one colour, by its place in the text.
	const references = createMemo(() => {
		const at = cell()
		return formula() && at ? controller.getFormulaReferences(text(), at) : []
	})
	// The table says which reference holds a cell, and at which edges of its block.
	const cellAttrs = createMemo(() => {
		const found = references()
		// New rows move the places of the document, so the marks are asked again.
		void lines()
		if (!found.length) return undefined
		const mark = controller.getReferenceMarks(found)
		return (context: CellAttrsContext<Line>) => {
			const at = context.kind === 'cell' ? mark(context.node.id, context.column.id) : undefined
			return (
				at && {
					'data-reference': String(at.index % 4),
					'data-reference-edge': at.edges || undefined,
				}
			)
		}
	})
	const hint = () => {
		const call = help().call
		return (
			call?.info && (
				<p data-testid="hint">
					{call.name}(
					{call.info.arguments.map((arg, index) => (
						<>
							{index > 0 && ', '}
							{index === call.argument ? <strong>{arg.name}</strong> : arg.name}
						</>
					))}
					)
				</p>
			)
		)
	}

	return (
		<div class="solid-formula-writer-writer">
			<style>{`@scope (.solid-formula-writer-writer) {
		[data-reference='0'] {box-shadow: inset 0 0 0 2px #4466cc;}
		[data-reference='1'] {box-shadow: inset 0 0 0 2px #aa3377;}
		[data-reference='2'] {box-shadow: inset 0 0 0 2px #228833;}
		[data-reference='3'] {box-shadow: inset 0 0 0 2px #aa7700;}
		}`}</style>
			<form
				class="writer"
				onSubmit={(event) => {
					event.preventDefault()
					void commit()
				}}
			>
				<output data-testid="address">{cell()?.address || '—'}</output>
				<input
					ref={(el) => {
						field = el
					}}
					aria-label="Formula of the active cell"
					placeholder="Press a cell, then type ="
					autocomplete="off"
					spellcheck={false}
					value={text()}
					disabled={!cell()}
					aria-invalid={error() ? 'true' : 'false'}
					onFocus={readCaret}
					onBlur={endPicking}
					onInput={typed}
					onSelect={readCaret}
					onKeyUp={readCaret}
					onClick={readCaret}
					onKeyDown={(event) => {
						if (event.key === 'Escape') {
							event.preventDefault()
							cancel()
							backToCell()
						} else arrow(event)
					}}
				/>
				{hint()}
				<ul aria-label="Functions" hidden={!suggestions().length}>
					<For each={suggestions()}>
						{(info) => (
							<li>
								<button
									type="button"
									onPointerDown={(event) => event.preventDefault()}
									onClick={() => choose(info.name)}
								>
									<strong>{info.name}</strong> {info.help}
								</button>
							</li>
						)}
					</For>
				</ul>
				<p role="status">{error() || said()}</p>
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
					pickCells={picking()}
					cellAttrs={cellAttrs()}
					locale="en-US"
					sheet
					columnLetters
					aria-label="An order with a formula writer"
					onPickedCellsChange={pick}
					onCellEdit={(edits) => setLines((current) => applyEdits(current, edits))}
				/>
			</div>
		</div>
	)
}
```
