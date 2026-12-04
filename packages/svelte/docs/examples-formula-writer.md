# Svelte: A formula writer

[All examples and setup](./examples.md)

## writer

```svelte title="writer.svelte"
<script lang="ts">
	import type { CellAttrsContext } from '@ui-sdk-table/core/reference'
	import {
		applyEdits,
		rowNumberColumn,
		type CellEdit,
		type CellFormulas,
		type CellPick,
		type ColumnDef,
		type TableView,
		type FormulaView,
	} from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount, tick } from 'svelte'
	import {
		createFormulaEngine,
		FORMULA_FUNCTIONS,
		formulaHelp,
		insertReference,
	} from '@ui-sdk-table/core/formulas'

	type Line = { id: string; item: string; price: number | null; qty: number | null; total?: unknown }

	let lines = $state.raw<Line[]>([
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

	let formulas = $state.raw<CellFormulas>({
		cells: {
			l1: { total: '=[price]*[qty]' },
			l2: { total: '=[price]*[qty]' },
			l3: { total: '=[price]*[qty]' },
		},
	})

	const engine = createFormulaEngine()
	const controller = createTableController()
	let view = $state.raw<TableView>()
	onMount(() => {
		const read = () => {
			view = controller.getView()
			if (draft && (draft.at.rowId !== view.formula?.rowId || draft.at.columnId !== view.formula?.columnId)) cancel()
		}
		read()
		return controller.subscribe(read)
	})
	let draft = $state.raw<{ at: FormulaView; text: string } | null>(null)
	let error = $state('')
	let at = $derived(draft?.at ?? view?.formula)
	let text = $derived(draft?.text ?? at?.text ?? '')
	function input(value: string) {
		if (at) draft = { at, text: value }
		error = ''
	}
	function endPicking() {
		editing = false
		picked = null
		said = ''
	}
	function cancel() {
		endPicking()
		draft = null
		error = ''
	}
	const focusCell = () => frame?.querySelector<HTMLElement>('[data-active]')?.focus()
	async function commit() {
		endPicking()
		try {
			if (draft) await controller.editCell(draft.at.rowId, draft.at.columnId, draft.text)
			cancel()
			focusCell()
		} catch (reason) {
			error = reason instanceof Error ? String(reason.cause ?? reason.message) : String(reason)
		}
	}
	let field: HTMLInputElement
	let frame: HTMLElement

	// The caret of the field, and the reference that the last pick put there:
	// the next pick replaces it, so a drag writes one reference.
	let caret = $state.raw({ start: 0, end: 0 })
	let picked = $state.raw<{ start: number; end: number } | null>(null)
	// A screen reader hears nothing when a script changes the text of a field, so
	// the status line says the address of each pick.
	let said = $state('')

	let help = $derived.by(() => formulaHelp(text, caret.end, { locale: 'en-US' }))
	let formula = $derived(text.startsWith('='))
	let editing = $state(false)
	let picking = $derived(editing && !!draft && formula && caret.start > 0 && (help.reference || picked !== null))

	// The functions whose name starts with the word at the caret.
	let word = $derived.by(() => {
		const token = help.token
		return token && (token.kind === 'name' || token.kind === 'function') ? token : null
	})
	let suggestions = $derived.by(() => {
		const typed = word?.text.toUpperCase()
		return typed ? FORMULA_FUNCTIONS.filter((info) => info.name.startsWith(typed)).slice(0, 6) : []
	})

	function readCaret() {
		const el = field
		if (!el) return
		const start = el.selectionStart ?? 0
		const end = el.selectionEnd ?? 0
		if (start !== end || picked?.end !== end) picked = null
		caret = { start, end }
	}
	function place(start: number, end = start) {
		caret = { start, end }
		void tick().then(() => field?.setSelectionRange(start, end))
	}
	function typed(event: Event) {
		editing = field.matches(':focus')
		picked = null
		said = ''
		input((event.target as HTMLInputElement).value)
		readCaret()
	}
	function choose(name: string) {
		const token = word
		if (!token) return
		const next = insertReference(text, token, `${name}(`)
		input(next.text)
		picked = null
		field.focus()
		editing = field.matches(':focus')
		place(next.end)
	}
	function pick(cells: CellPick | null) {
		if (!cells || !picking) return
		const address = controller.getRangeAddress(cells)
		if (!address) return
		const next = insertReference(text, picked ?? caret, address)
		input(next.text)
		picked = { start: next.start, end: next.end }
		said = `Picked ${address}`
		place(next.end)
	}
	const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] as const
	function arrow(event: KeyboardEvent) {
		const key = ARROWS.find((name) => name === event.key)
		if (!key || !picking || event.altKey) return
		event.preventDefault()
		controller.movePick(key, {
			extend: event.shiftKey,
			edge: event.ctrlKey || event.metaKey,
			// After a typed character, a pick starts again from the cell of the field.
			start: picked === null,
		})
	}

	// Each reference of the text and its cells get one colour, by its place in the text.
	let references = $derived.by(() => {
		return formula && at ? controller.getFormulaReferences(text, at) : []
	})
	// The table says which reference holds a cell, and at which edges of its block.
	let cellAttrs = $derived.by(() => {
		const found = references
		// New rows move the places of the document, so the marks are asked again.
		void lines
		if (!found.length) return undefined
		const mark = controller.getReferenceMarks(found)
		return (context: CellAttrsContext<Line>) => {
			const at = context.kind === 'cell' ? mark(context.node.id, context.column.id) : undefined
			return (
				at && { 'data-reference': String(at.index % 4), 'data-reference-edge': at.edges || undefined }
			)
		}
	})
</script>

<form class="writer" onsubmit={(event) => { event.preventDefault(); void commit() }}>
	<output data-testid="address">{at?.address || '—'}</output>
	<input
		bind:this={field}
		aria-label="Formula of the active cell"
		placeholder="Press a cell, then type ="
		autocomplete="off"
		spellcheck="false"
		value={text}
		disabled={!at}
		aria-invalid={!!error}
		onfocus={readCaret}
		onblur={endPicking}
		oninput={typed}
		onselect={readCaret}
		onkeyup={readCaret}
		onclick={readCaret}
		onkeydown={(event) => {
			if (event.key === 'Escape') { event.preventDefault(); cancel(); focusCell() }
			else arrow(event)
		}}
	/>
	{#if help.call?.info}
		<p data-testid="hint">{help.call.name}({#each help.call.info.arguments as arg, index (arg.name)}{#if index}, {/if}{#if index === help.call.argument}<strong>{arg.name}</strong>{:else}{arg.name}{/if}{/each})</p>
	{/if}
	{#if suggestions.length}
		<ul aria-label="Functions">
			{#each suggestions as info (info.name)}
				<li><button type="button" onpointerdown={(event) => event.preventDefault()} onclick={() => choose(info.name)}><strong>{info.name}</strong> {info.help}</button></li>
			{/each}
		</ul>
	{/if}
	<p role="status">{error || said}</p>
</form>
<div bind:this={frame}>
	<Table
		bind:cellFormulas={formulas}
		formulas={engine}
		rows={lines}
		{columns}
		{controller}
		pickCells={picking}
		{cellAttrs}
		locale="en-US"
		sheet
		columnLetters
		aria-label="An order with a formula writer"
		onPickedCellsChange={pick}
		onCellEdit={(edits: readonly CellEdit<Line>[]) => (lines = applyEdits(lines, edits))}
	/>
</div>
```
