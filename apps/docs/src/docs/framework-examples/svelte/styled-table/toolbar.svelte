<script lang="ts">
	import type { ColumnDef, TableView } from '@ui-sdk-table/core'
	import { createTableController } from '@ui-sdk-table/svelte'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { onMount } from 'svelte'
	import { Button } from '@ui-sdk/svelte/button'
	import { Checkbox, CheckboxIndicator } from '@ui-sdk/svelte/checkbox'
	import { Input } from '@ui-sdk/svelte/input'

	type Book = { id: string; title: string; author: string; year: number }

	const books: Book[] = [
		{ id: 'b1', title: 'The Long Field', author: 'Ines Moreau', year: 2019 },
		{ id: 'b2', title: 'Salt and Iron', author: 'Tom Ashby', year: 2021 },
		{ id: 'b3', title: 'Small Hours', author: 'Ines Moreau', year: 2016 },
		{ id: 'b4', title: 'North Light', author: 'Kai Lund', year: 2023 },
		{ id: 'b5', title: 'The River Road', author: 'Tom Ashby', year: 2012 },
	]

	const columns: ColumnDef<Book>[] = [
		// The title stays: a person cannot hide it.
		{ id: 'title', header: 'Title', sortable: true, hideable: false },
		{ id: 'author', header: 'Author', sortable: true },
		{ id: 'year', header: 'Year', sortable: true },
	]

	// The controls read the view and call the controller; the table holds the state.
	const controller = createTableController()
	let view = $state.raw<TableView>()
	onMount(() => {
		const read = () => {
			view = controller.getView()
		}
		read()
		return controller.subscribe(read)
	})

	const firstPage = { page: 1, pageSize: 2 }
	const page = () => view?.page ?? 1
	const pageCount = () => view?.pageCount ?? 1
</script>

<div class="book-shelf">
	<div role="toolbar" aria-label="Books">
		<Input
			type="search"
			aria-label="Search the books"
			value={view?.search ?? ''}
			onValueChange={(text) => controller.inputSearch(text)}
		/>
		{#each view?.columns.filter(column => column.hideable !== false) ?? [] as column (column.id)}
			<label>
				<Checkbox checked={view?.visibleColumns.some(each => each.id === column.id) ?? true} aria-label={column.header ?? column.id}
					onCheckedChange={(next) => controller.setColumnVisibility(column.id, next === true)}>
					<CheckboxIndicator>
						<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none"
							stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
							<path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
						</svg>
					</CheckboxIndicator>
				</Checkbox>
				{column.header}
			</label>
		{/each}
	</div>
	<Table
		rows={books}
		{columns}
		{controller}
		defaultPage={firstPage}
		aria-label="Books"
	/>
	<nav aria-label="Pages of the books">
		<Button disabled={page() === 1} onclick={() => controller.setPage(page() - 1)}>Previous</Button>
		<span role="status">Page {page()} of {pageCount()}</span>
		<Button disabled={page() === pageCount()} onclick={() => controller.setPage(page() + 1)}>Next</Button>
	</nav>
</div>

<style>
	:global {
		.book-shelf {
			container-type: inline-size;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			gap: 16px;
			inline-size: 100%;
		}
		.book-shelf :where([role='toolbar'], nav, label) {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			gap: 8px 12px;
		}
		.book-shelf label {
			gap: 6px;
			cursor: pointer;
		}
		.book-shelf input[type='search'] {
			min-inline-size: 0;
			max-inline-size: 100%;
			flex: 1 1 12rem;
		}
		@container (max-width: 26rem) {
			.book-shelf [role='toolbar'] > :first-child {
				flex: 1 0 100%;
				inline-size: 100%;
			}
		}
		.book-shelf [data-slot='table'] {
			inline-size: 100%;
		}
		.book-shelf nav {
			justify-content: flex-end;
		}
		.book-shelf [data-slot='checkbox'] {
			box-sizing: border-box;
			display: inline-grid;
			place-items: center;
			inline-size: 18px;
			block-size: 18px;
			padding: 0;
			border: 1px solid var(--control-line, GrayText);
			border-radius: 4px;
			background: var(--surface-1, Canvas);
			cursor: pointer;
		}
		.book-shelf [data-slot='checkbox'][aria-checked='true'] {
			border-color: var(--ink, CanvasText);
			background: var(--ink, CanvasText);
			color: var(--surface-1, Canvas);
		}
		.book-shelf [aria-checked='true'] [data-slot='checkbox-indicator'] {
			display: grid;
		}
		.book-shelf [data-slot='checkbox']:focus-visible {
			outline: 2px solid var(--accent-line, Highlight);
			outline-offset: 2px;
		}
	}
</style>
