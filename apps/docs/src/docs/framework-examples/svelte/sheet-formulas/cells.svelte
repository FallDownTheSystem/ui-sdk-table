<script lang="ts">
	import {
		applyEdits,
		rowNumberColumn,
		type CellEdit,
		type CellFormulas,
		type ColumnDef,
		type TableView,
		type FormulaView,
	} from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount } from 'svelte'
	import { createFormulaEngine } from '@ui-sdk-table/core/formulas'

	// A cell that can hold a formula can hold the text of an error, such as `#DIV/0!`.
	type Line = { id: string; item: string; price: number | null; qty: number | null; total?: unknown }

	let lines = $state.raw<Line[]>([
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
	let formulas = $state.raw<CellFormulas>({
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
	let view = $state.raw<TableView>()
	onMount(() => {
		const read = () => {
			view = controller.getView()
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
	function cancel() {
		draft = null
		error = ''
	}
	async function commit() {
		if (!draft) return
		try {
			await controller.editCell(draft.at.rowId, draft.at.columnId, draft.text)
			cancel()
			frame?.querySelector<HTMLElement>('[data-active]')?.focus()
		} catch (reason) {
			error = reason instanceof Error ? String(reason.cause ?? reason.message) : String(reason)
		}
	}
	let frame: HTMLElement
</script>

<form onsubmit={(event) => { event.preventDefault(); void commit() }}>
	<output data-testid="address">{at?.address || '—'}</output>
	<input
		aria-label="Formula of the active cell"
		placeholder="Press a cell"
		value={text}
		disabled={!at}
		aria-invalid={!!error}
		oninput={(event) => input(event.currentTarget.value)}
		onkeydown={(event) => { if (event.key === 'Escape') { event.preventDefault(); cancel(); frame?.querySelector<HTMLElement>('[data-active]')?.focus() } }}
	/>
	<p role="status">{error}</p>
</form>
<div bind:this={frame}>
	<Table
		bind:cellFormulas={formulas}
		formulas={engine}
		rows={lines}
		{columns}
		{controller}
		locale="en-US"
		sheet
		columnLetters
		aria-label="An order with formulas"
		onCellEdit={(edits: readonly CellEdit<Line>[]) => (lines = applyEdits(lines, edits))}
	/>
</div>
