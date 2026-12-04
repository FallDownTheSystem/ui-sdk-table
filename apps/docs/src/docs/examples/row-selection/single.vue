<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'
import { computed, shallowRef } from 'vue'

type Plan = { id: string; name: string; seats: number; price: number }

const plans: Plan[] = [
	{ id: 'solo', name: 'Solo', seats: 1, price: 9 },
	{ id: 'team', name: 'Team', seats: 10, price: 49 },
	{ id: 'office', name: 'Office', seats: 50, price: 199 },
	{ id: 'campus', name: 'Campus', seats: 500, price: 990 },
]

const columns: ColumnDef<Plan>[] = [
	{ id: 'name', header: 'Plan' },
	{ id: 'seats', header: 'Seats', format: 'integer' },
	{ id: 'price', header: 'Per month', format: 'currency', formatOptions: { currency: 'EUR' } },
]

// With 'single', a new choice takes the place of the old one.
const selected = shallowRef<string[]>(['team'])
const plan = computed(() => plans.find((item) => item.id === selected.value[0]))
</script>

<template>
	<Table
		v-model:selected="selected"
		:rows="plans"
		:columns="columns"
		selection="single"
		locale="en-US"
		aria-label="Plans"
	/>
	<p data-testid="plan">{{ plan ? `Plan: ${plan.name}` : 'No plan is chosen.' }}</p>
</template>

<style scoped>
:deep([data-slot='table-row'][data-selected]) {
	background: color-mix(in oklab, seagreen 18%, Canvas);
}
</style>
