<script setup lang="ts">
import {
	applyEdits,
	createTableController,
	Table,
	useTableView,
	type CellEdit,
	type ColumnDef,
	type TableEditDetails,
} from '@ui-sdk-table/vue'
import { shallowRef } from 'vue'

type Invoice = { id: string; client: string; amount: number }

const columns: ColumnDef<Invoice>[] = [
	{ id: 'client', header: 'Client', editable: false },
	{ id: 'amount', header: 'Amount', format: 'integer' },
]

const rows = shallowRef<Invoice[]>([
	{ id: 'v1', client: 'Harbor Books', amount: 1200 },
	{ id: 'v2', client: 'Lumen Studio', amount: 860 },
])
const sent = shallowRef(false)
const said = shallowRef('')

const controller = createTableController()
const view = useTableView(controller)

// Once the invoices are sent, an undo is refused: the step stays, and `undo` throws.
function onCellEdit(edits: readonly CellEdit<Invoice>[], details: TableEditDetails) {
	if (details.reason === 'undo' && sent.value) return details.cancel()
	rows.value = applyEdits(rows.value, edits)
}

function undo() {
	try {
		controller.undo()
		said.value = ''
	} catch (error) {
		said.value = error instanceof Error ? error.message : String(error)
	}
}
</script>

<template>
	<div role="toolbar" aria-label="Invoices" class="buttons">
		<button type="button" @click="controller.editCell('v1', 'amount', 1500)">Raise Harbor</button>
		<button type="button" :aria-pressed="sent" @click="sent = !sent">Sent</button>
		<button type="button" :disabled="!view?.canUndo" @click="undo">Undo</button>
	</div>
	<Table
		:rows="rows"
		:columns="columns"
		:controller="controller"
		editable
		history
		aria-label="Invoices"
		@cell-edit="onCellEdit"
	/>
	<p v-if="said">{{ said }}</p>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
.buttons [aria-pressed='true'] {
	font-weight: 600;
}
</style>
