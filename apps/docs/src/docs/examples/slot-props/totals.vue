<script setup lang="ts">
import { Table, type AggregateName, type ColumnDef } from '@ui-sdk-table/vue'

type Sale = { id: string; region: string; rep: string; amount: number }

const sales: Sale[] = [
	{ id: 's1', region: 'North', rep: 'Ada Lindqvist', amount: 12400 },
	{ id: 's2', region: 'North', rep: 'Leo Brandt', amount: 5300 },
	{ id: 's3', region: 'South', rep: 'Tomas Reyes', amount: 18750 },
	{ id: 's4', region: 'South', rep: 'Maya Okafor', amount: 9100 },
	{ id: 's5', region: 'South', rep: 'Nina Sato', amount: 2200 },
]

const columns: ColumnDef<Sale>[] = [
	{ id: 'region', header: 'Region' },
	{ id: 'rep', header: 'Rep' },
	{ id: 'amount', header: 'Amount', format: 'integer', aggregate: 'sum' },
]

const choices: AggregateName[] = ['sum', 'mean', 'min', 'max', 'count']
</script>

<template>
	<Table
		:rows="sales"
		:columns="columns"
		:group-by="['region']"
		:default-expanded="['group/region=North', 'group/region=South']"
		:default-column-visibility="{ region: false }"
		locale="en-US"
		aria-label="Sales by region"
	>
		<!-- `groupProps`: the text of the group, whether it is open, and the way to open it. -->
		<template #group="{ text, expanded, toggleExpanded, group }">
			<button type="button" @click="toggleExpanded">{{ expanded ? '▾' : '▸' }} {{ text }}</button>
			({{ group.leaves.length }} reps)
		</template>
		<!-- `footProps`: the total, its function, and the way to choose another. -->
		<template #foot-amount="{ text, aggregate, setAggregate }">
			<select
				aria-label="Total of Amount"
				:value="aggregate"
				@change="setAggregate(($event.target as HTMLSelectElement).value as AggregateName)"
			>
				<option v-for="name in choices" :key="name" :value="name">{{ name }}</option>
			</select>
			{{ text }}
		</template>
	</Table>
</template>
