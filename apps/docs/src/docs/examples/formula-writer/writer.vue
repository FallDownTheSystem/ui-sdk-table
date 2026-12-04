<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	rowNumberColumn,
	Table,
	useTableView,
	type CellAttrsContext,
	type CellEdit,
	type CellFormulas,
	type CellPick,
	type ColumnDef,
} from '@ui-sdk-table/vue'
import {
	createFormulaEngine,
	FORMULA_FUNCTIONS,
	formulaHelp,
	insertReference,
	useFormulaBar,
} from '@ui-sdk-table/vue/formulas'
import { computed, nextTick, shallowRef, useTemplateRef, watch } from 'vue'

type Line = { id: string; item: string; price: number | null; qty: number | null; total?: unknown }

const lines = shallowRef<Line[]>([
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

const formulas = shallowRef<CellFormulas>({
	cells: {
		l1: { total: '=[price]*[qty]' },
		l2: { total: '=[price]*[qty]' },
		l3: { total: '=[price]*[qty]' },
	},
})

const engine = createFormulaEngine()
const controller = createTableController()
const bar = useFormulaBar(controller)
const field = useTemplateRef<HTMLInputElement>('field')
const frame = useTemplateRef<HTMLElement>('frame')

// The caret of the field, and the reference that the last pick put there:
// the next pick replaces it, so a drag writes one reference.
const caret = shallowRef({ start: 0, end: 0 })
const picked = shallowRef<{ start: number; end: number } | null>(null)
// A screen reader hears nothing when a script changes the text of a field, so
// the status line says the address of each pick.
const said = shallowRef('')

const text = computed(() => bar.text.value)
const help = computed(() => formulaHelp(text.value, caret.value.end, { locale: 'en-US' }))
const formula = computed(() => text.value.startsWith('='))
const editing = shallowRef(false)
const picking = computed(
	() =>
		editing.value &&
		formula.value &&
		caret.value.start > 0 &&
		(help.value.reference || picked.value !== null),
)
const view = useTableView(controller)
watch(() => view.value?.formula?.address, cancel)

// The functions whose name starts with the word at the caret.
const word = computed(() => {
	const token = help.value.token
	return token && (token.kind === 'name' || token.kind === 'function') ? token : null
})
const suggestions = computed(() => {
	const typed = word.value?.text.toUpperCase()
	return typed ? FORMULA_FUNCTIONS.filter((info) => info.name.startsWith(typed)).slice(0, 6) : []
})

function readCaret() {
	const el = field.value
	if (!el) return
	const start = el.selectionStart ?? 0
	const end = el.selectionEnd ?? 0
	if (start !== end || picked.value?.end !== end) picked.value = null
	caret.value = { start, end }
}
function place(start: number, end = start) {
	caret.value = { start, end }
	void nextTick(() => field.value?.setSelectionRange(start, end))
}
function typed(event: Event) {
	editing.value = field.value === document.activeElement
	picked.value = null
	said.value = ''
	bar.input((event.target as HTMLInputElement).value)
	readCaret()
}
function choose(name: string) {
	const token = word.value
	if (!token) return
	const next = insertReference(text.value, token, `${name}(`)
	field.value?.focus()
	editing.value = true
	bar.input(next.text)
	picked.value = null
	place(next.end)
}
function pick(cells: CellPick | null) {
	const address = cells && controller.getRangeAddress(cells)
	if (!address) return
	const next = insertReference(text.value, picked.value ?? caret.value, address)
	bar.input(next.text)
	picked.value = { start: next.start, end: next.end }
	said.value = `Picked ${address}`
	place(next.end)
}
const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] as const
function arrow(event: KeyboardEvent) {
	const key = ARROWS.find((name) => name === event.key)
	if (!key || !picking.value || event.altKey) return
	event.preventDefault()
	controller.movePick(key, {
		extend: event.shiftKey,
		edge: event.ctrlKey || event.metaKey,
		// After a typed character, a pick starts again from the cell of the field.
		start: picked.value === null,
	})
}
function endPicking() {
	editing.value = false
	picked.value = null
	said.value = ''
}
function cancel() {
	endPicking()
	bar.cancel()
}
function commit() {
	endPicking()
	// After the field, focus goes back to the active cell.
	if (bar.commit()) frame.value?.querySelector<HTMLElement>('[data-active]')?.focus()
}

// Each reference of the text and its cells get one colour, by its place in the text.
const references = computed(() => {
	const at = bar.cell.value
	return formula.value && at ? controller.getFormulaReferences(text.value, at) : []
})
// The table says which reference holds a cell, and at which edges of its block.
const cellAttrs = computed(() => {
	const found = references.value
	// New rows move the places of the document, so the marks are asked again.
	void lines.value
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

<template>
	<form class="writer" @submit.prevent="commit">
		<output data-testid="address">{{ bar.address.value || '—' }}</output>
		<input
			ref="field"
			aria-label="Formula of the active cell"
			placeholder="Press a cell, then type ="
			autocomplete="off"
			spellcheck="false"
			:value="text"
			:disabled="!bar.ready.value"
			:aria-invalid="!!bar.error.value"
			@input="typed"
			@select="readCaret"
			@keyup="readCaret"
			@click="readCaret"
			@keydown="arrow"
			@blur="endPicking"
			@keydown.escape.prevent="cancel"
		/>
		<p v-if="help.call?.info" data-testid="hint">
			{{ help.call.name }}(<template v-for="(arg, index) in help.call.info.arguments" :key="index"
				><template v-if="index">, </template
				><strong v-if="index === help.call.argument">{{ arg.name }}</strong
				><template v-else>{{ arg.name }}</template></template
			>)
		</p>
		<ul v-if="suggestions.length" aria-label="Functions">
			<li v-for="info in suggestions" :key="info.name">
				<button type="button" @pointerdown.prevent @click="choose(info.name)">
					<strong>{{ info.name }}</strong> {{ info.help }}
				</button>
			</li>
		</ul>
		<p role="status">{{ bar.error.value || said }}</p>
	</form>
	<div ref="frame">
		<Table
			v-model:cell-formulas="formulas"
			:formulas="engine"
			:rows="lines"
			:columns="columns"
			:controller="controller"
			:pick-cells="picking"
			:cell-attrs="cellAttrs"
			locale="en-US"
			sheet
			column-letters
			aria-label="An order with a formula writer"
			@picked-cells-change="pick"
			@cell-edit="(edits: readonly CellEdit<Line>[]) => (lines = applyEdits(lines, edits))"
		/>
	</div>
</template>
