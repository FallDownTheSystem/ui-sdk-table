<script lang="ts">
	import type { ColumnDef, PageState, TableView } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount } from 'svelte'
	import {
		Pagination,
		PaginationEllipsis,
		PaginationItem,
		PaginationLink,
		PaginationList,
		PaginationNext,
		PaginationPrevious,
	} from '@ui-sdk/svelte/pagination'

	type Invoice = { id: string; number: string; client: string; amount: number }

	const CLIENTS = ['Northway', 'Sola', 'Arc', 'Brightline', 'Kestrel']
	const invoices: Invoice[] = Array.from({ length: 23 }, (_, index) => ({
		id: `i${index + 1}`,
		number: `INV-${String(1001 + index)}`,
		client: CLIENTS[index % CLIENTS.length] ?? '',
		amount: 400 + ((index * 137) % 900),
	}))

	const columns: ColumnDef<Invoice>[] = [
		{ id: 'number', header: 'Invoice' },
		{ id: 'client', header: 'Client', sortable: true },
		{ id: 'amount', header: 'Amount', sortable: true, format: 'integer' },
	]

	const controller = createTableController()
	let view = $state.raw<TableView>()
	onMount(() => {
		const read = () => {
			view = controller.getView()
		}
		read()
		return controller.subscribe(read)
	})
	let page = $state.raw<PageState | undefined>({ page: 1, pageSize: 5 })
</script>

<Table
	bind:page
	rows={invoices}
	{columns}
	{controller}
	aria-label="Invoices"
/>
{#if view}
	<Pagination aria-label="Pages of the invoices" page={view.page} pageCount={view.pageCount} onPageChange={(next) => controller.setPage(next)}>
		<PaginationList>
			{#snippet children(state)}
				<PaginationItem><PaginationPrevious>Previous</PaginationPrevious></PaginationItem>
				{#each state.items as item (item)}
					<PaginationItem>
						{#if typeof item === 'number'}<PaginationLink page={item} />{:else}<PaginationEllipsis />{/if}
					</PaginationItem>
				{/each}
				<PaginationItem><PaginationNext>Next</PaginationNext></PaginationItem>
			{/snippet}
		</PaginationList>
	</Pagination>
	<p role="status">Page {view.page} of {view.pageCount}, {view.rowCount} invoices</p>
{/if}
