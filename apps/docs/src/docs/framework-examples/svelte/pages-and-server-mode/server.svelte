<script lang="ts">
	import type { ColumnDef, PageState, SortRule, TableView } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount } from 'svelte'
	import { Button } from '@ui-sdk/svelte/button'

	type Person = { id: string; name: string; score: number }

	// A server in this file: 40 people, sorted and cut into pages after a short wait.
	const PEOPLE: Person[] = Array.from({ length: 40 }, (_, index) => ({
		id: `p${index + 1}`,
		name: `Person ${index + 1}`,
		score: (index * 37) % 100,
	}))

	function fetchPeople(sort: readonly SortRule[], page: PageState) {
		const [rule] = sort
		const sorted = rule
			? PEOPLE.toSorted((a, b) => {
					const order = rule.id === 'score' ? a.score - b.score : a.name.localeCompare(b.name)
					return rule.desc ? -order : order
				})
			: PEOPLE
		const start = (page.page - 1) * page.pageSize
		return new Promise<{ rows: Person[]; total: number }>((resolve) =>
			setTimeout(
				() => resolve({ rows: sorted.slice(start, start + page.pageSize), total: PEOPLE.length }),
				200,
			),
		)
	}

	const columns: ColumnDef<Person>[] = [
		{ id: 'name', header: 'Name', sortable: true },
		{ id: 'score', header: 'Score', sortable: true, format: 'integer' },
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
	let sort = $state.raw<readonly SortRule[]>([])
	let page = $state.raw<PageState | undefined>({ page: 1, pageSize: 5 })
	let rows = $state.raw<Person[]>([])
	let total = $state<number>()
	let loading = $state(false)
	$effect(() => {
		if (!page) return
		let current = true
		loading = true
		void fetchPeople(sort, page).then((answer) => {
			if (!current) return
			rows = answer.rows
			total = answer.total
			loading = false
		})
		return () => {
			current = false
		}
	})
</script>

<Table
	bind:sort
	bind:page
	{rows}
	{columns}
	{controller}
	rowCount={total}
	{loading}
	manualSort
	manualPage
	aria-label="People from a server"
/>
{#if view}
<div>
	<Button disabled={view.page <= 1} onclick={() => controller.previousPage()}>Previous</Button>
	<Button disabled={view.page >= view.pageCount} onclick={() => controller.nextPage()}>Next</Button>
	<span role="status">{loading ? 'Loading' : `Page ${view.page} of ${view.pageCount}`}</span>
</div>
{/if}
