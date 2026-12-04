<script setup lang="ts">
import { createTableController, Table, useTableView, type ColumnDef } from '@ui-sdk-table/vue'

type Task = { id: string; title: string; owner: string; children?: Task[] }

const tasks: Task[] = [
	{
		id: 'launch',
		title: 'Launch the shop',
		owner: 'Mira',
		children: [
			{
				id: 'launch/site',
				title: 'Build the site',
				owner: 'Jonah',
				children: [
					{ id: 'launch/site/cart', title: 'Cart', owner: 'Jonah' },
					{ id: 'launch/site/pay', title: 'Payments', owner: 'Ines' },
				],
			},
			{ id: 'launch/photos', title: 'Take photos', owner: 'Tomas' },
		],
	},
	{
		id: 'stock',
		title: 'Fill the stock',
		owner: 'Ines',
		children: [{ id: 'stock/order', title: 'Order from suppliers', owner: 'Ines' }],
	},
]

const getChildren = (task: Task) => task.children

const columns: ColumnDef<Task>[] = [
	{ id: 'title', header: 'Task' },
	{ id: 'owner', header: 'Owner' },
]

const controller = createTableController()
const view = useTableView(controller)
</script>

<template>
	<div role="toolbar" aria-label="Open tasks" class="buttons">
		<button type="button" :disabled="!view?.hasExpandable" @click="controller.expandAll()">
			Expand all
		</button>
		<button type="button" :disabled="!view?.hasExpanded" @click="controller.collapseAll()">
			Collapse all
		</button>
	</div>
	<Table
		:rows="tasks"
		:columns="columns"
		:controller="controller"
		:get-children="getChildren"
		aria-label="Tasks and their steps"
	>
		<template #col-title="{ text, expandable, expanded, level, toggleExpanded }">
			<span :style="{ paddingInlineStart: `${level * 1.25}em` }">
				<button
					v-if="expandable"
					type="button"
					:aria-expanded="expanded"
					:aria-label="`Task ${text}`"
					@click="toggleExpanded"
				>
					{{ expanded ? '▾' : '▸' }}
				</button>
				{{ text }}
			</span>
		</template>
	</Table>
</template>

<style scoped>
.buttons {
	display: flex;
	gap: 8px;
}
</style>
