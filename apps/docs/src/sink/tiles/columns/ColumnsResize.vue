<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, type ColumnDef, type ColumnWidths } from '@ui-sdk-table/vue'
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue'
import { euro, orders, type Order } from '../../data'

// A few orders, so the table stands whole in its tile.
const rows = orders.slice(0, 4)

const columns: ColumnDef<Order>[] = [
	{ id: 'customer', header: 'Customer', width: 200, minWidth: 80, maxWidth: 320 },
	{ id: 'city', header: 'City', width: 150 },
	// A status is one short word, so its column keeps its width.
	{ id: 'status', header: 'Status', width: 100, resizable: false },
	{ id: 'total', header: 'Total', width: 150, format: 'currency', formatOptions: euro },
]
const props = defineProps<{ compact?: boolean }>()
const frame = useTemplateRef('frame')
const available = shallowRef(280)
let observer: ResizeObserver | undefined
onMounted(() => {
	if (!props.compact || !frame.value) return
	observer = new ResizeObserver(([entry]) => {
		if (entry) available.value = Math.floor(entry.contentRect.width)
	})
	observer.observe(frame.value)
})
onBeforeUnmount(() => observer?.disconnect())
const startWidth = computed(() =>
	props.compact ? Math.min(160, Math.floor(available.value / 2)) : 200,
)
const shown = computed<ColumnDef<Order>[]>(() =>
	props.compact
		? [
				{
					id: 'customer',
					header: 'Customer',
					width: startWidth.value,
					minWidth: 80,
					maxWidth: Math.max(80, available.value - 80),
				},
				{ id: 'total', header: 'Total', resizable: false, format: 'currency', formatOptions: euro },
			]
		: columns,
)
const controller = createTableController()
const widths = shallowRef<ColumnWidths>({})
// A drag reports each step, and its end once: the moment to save the widths.
const saved = shallowRef(0)
</script>

<template>
	<div class="demo">
		<div class="demo-bar">
			<Button :disabled="!Object.keys(widths).length" @click="controller.resetColumnWidths()">
				Reset the widths
			</Button>
			<p class="demo-note end" data-testid="column-widths">
				Customer {{ widths.customer ?? startWidth }} px, saved {{ saved }} times
			</p>
		</div>
		<div ref="frame" class="sink-frame" :data-compact-resize="compact || undefined">
			<Table
				v-model:column-widths="widths"
				:rows="rows"
				:columns="shown"
				:controller="controller"
				:column-min-width="60"
				resizable
				sticky-header
				aria-label="Orders, with columns of any width"
				@column-widths-commit="saved++"
			/>
		</div>
	</div>
</template>
