<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { createTableController, Table, type ColumnDef } from '@ui-sdk-table/vue'

type Feature = { id: string; feature: string; [plan: string]: string }

const plans = ['Free', 'Starter', 'Team', 'Business', 'Enterprise']
const columns: ColumnDef<Feature>[] = [
	{ id: 'feature', header: 'Feature', width: 140 },
	...plans.map((plan) => ({ id: plan.toLowerCase(), header: plan, width: 110 })),
]

const features: Feature[] = [
	{
		id: 'price',
		feature: 'Price a month',
		free: '€0',
		starter: '€9',
		team: '€29',
		business: '€79',
		enterprise: 'Ask us',
	},
	{
		id: 'seats',
		feature: 'Seats',
		free: '1',
		starter: '3',
		team: '10',
		business: '50',
		enterprise: 'Any',
	},
	{
		id: 'storage',
		feature: 'Storage',
		free: '2 GB',
		starter: '20 GB',
		team: '200 GB',
		business: '1 TB',
		enterprise: '10 TB',
	},
	{
		id: 'sso',
		feature: 'Single sign-on',
		free: '–',
		starter: '–',
		team: '–',
		business: 'Yes',
		enterprise: 'Yes',
	},
	{
		id: 'support',
		feature: 'Support',
		free: 'Forum',
		starter: 'Email',
		team: 'Email',
		business: 'Phone',
		enterprise: 'Own manager',
	},
]

const controller = createTableController()
</script>

<template>
	<div>
		<!-- Each plan pinned to the start goes after the ones pinned there already. -->
		<Button
			v-for="plan in plans"
			:key="plan"
			@click="controller.pinColumn(plan.toLowerCase(), 'start')"
		>
			Keep {{ plan }}
		</Button>
		<Button @click="controller.resetColumnPinning()">Reset</Button>
	</div>
	<div class="pins">
		<Table
			:rows="features"
			:columns="columns"
			:controller="controller"
			:default-column-pinning="{ start: ['feature'] }"
			aria-label="Plans compared"
		/>
	</div>
</template>

<style scoped>
.pins {
	max-inline-size: 440px;
	overflow-x: auto;
}
.pins :deep([data-slot='table']) {
	inline-size: max-content;
	table-layout: fixed;
	border-collapse: separate;
	border-spacing: 0;
}
.pins :deep([data-slot='table-col']) {
	width: var(--table-column-width);
}
/* A pinned cell sticks at its offset, over an opaque background. */
.pins :deep([data-slot='table-cell'][data-pinned]) {
	position: sticky;
	z-index: 1;
	background: Canvas;
}
.pins :deep([data-pinned='start']) {
	inset-inline-start: var(--table-pin-offset);
}
.pins :deep([data-pinned='end']) {
	inset-inline-end: var(--table-pin-offset);
}
/* A line between the pinned columns and the ones that scroll. */
.pins :deep([data-pinned='start'][data-pinned-edge]) {
	box-shadow: inset -2px 0 0 GrayText;
}
.pins :deep([data-pinned='end'][data-pinned-edge]) {
	box-shadow: inset 2px 0 0 GrayText;
}
</style>
