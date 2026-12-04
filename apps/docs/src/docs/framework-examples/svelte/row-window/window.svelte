<script lang="ts">
	import type { ColumnDef } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { Button } from '@ui-sdk/svelte/button'

	type Reading = { id: string; number: number; sensor: string; value: number }

	const SENSORS = ['North', 'East', 'South', 'West']
	const readings: Reading[] = Array.from({ length: 10_000 }, (_, index) => ({
		id: `r${index + 1}`,
		number: index + 1,
		sensor: SENSORS[index % SENSORS.length] ?? '',
		value: (index * 7919) % 1000,
	}))

	const columns: ColumnDef<Reading>[] = [
		{ id: 'number', header: 'Row', format: 'integer' },
		{ id: 'sensor', header: 'Sensor' },
		{ id: 'value', header: 'Value', format: 'integer' },
	]

	const controller = createTableController()
</script>

<div>
	<Button onclick={() => controller.scrollToRow('r5000', 'center')}>Row 5,000</Button>
	<Button onclick={() => controller.scrollToRow('r1', 'start')}>First row</Button>
</div>
<div class="frame">
	<Table
		rows={readings}
		{columns}
		{controller}
		rowHeight={35}
		rowWindow
		stickyHeader
		aria-label="Ten thousand readings"
	/>
</div>

<style>
	.frame {
		block-size: 280px;
		overflow: auto;
		border: 1px solid light-dark(#e4e4e7, #3a3937);
	}

	.frame :global(table) {
		border-spacing: 0;
	}

	.frame :global(tr[data-sticky] > *) {
		position: sticky;
		inset-block-start: var(--table-sticky-offset, 0);
		background: Canvas;
	}

	.frame :global([data-slot='table-spacer']),
	.frame :global([data-slot='table-spacer'] > td) {
		block-size: var(--table-spacer-size);
		border: 0;
		padding: 0;
	}

	.frame :global([data-slot='table-row']) {
		block-size: var(--table-row-height);
	}
</style>
