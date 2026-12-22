# Introduction

Choose your framework, give your coding agent a setup prompt, and build your first table.

UI SDK Table combines row and column logic with [UI SDK’s behaviors](https://ui-sdk.dev/docs). **New to UI SDK?** Start with its guide to primitives and framework parts. Prefer to install by hand? Go to [Installation](./installation.md).

> **Independent project.** UI SDK Table is not affiliated with Vercel or the original UI SDK project.

```vue title="toolbar.vue"
<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { Checkbox, CheckboxIndicator } from '@ui-sdk/vue/checkbox'
import { Input } from '@ui-sdk/vue/input'
import {
	createTableController,
	Table,
	useTableSearch,
	useTableView,
	type ColumnDef,
} from '@ui-sdk-table/vue'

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
const view = useTableView(controller)
const search = useTableSearch(controller)
// A constant, not a literal in the template: a new object at each render is a new state.
const firstPage = { page: 1, pageSize: 2 }
const page = () => view.value?.page ?? 1
const pageCount = () => view.value?.pageCount ?? 1
</script>

<template>
	<div class="book-shelf">
		<div role="toolbar" aria-label="Books">
			<Input
				type="search"
				aria-label="Search the books"
				:value="search.text.value"
				@value-change="(text) => (search.text.value = text)"
			/>
			<label
				v-for="column in view?.columns.filter((each) => each.hideable !== false)"
				:key="column.id"
			>
				<Checkbox
					:checked="view?.visibleColumns.includes(column) ?? true"
					@checked-change="(next) => controller.setColumnVisibility(column.id, next === true)"
				>
					<CheckboxIndicator>
						<svg
							aria-hidden="true"
							width="16"
							height="16"
							viewBox="0 0 16 16"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
						</svg>
					</CheckboxIndicator>
				</Checkbox>
				{{ column.header }}
			</label>
		</div>
		<Table
			:rows="books"
			:columns="columns"
			:controller="controller"
			:default-page="firstPage"
			aria-label="Books"
		/>
		<nav aria-label="Pages of the books">
			<Button :disabled="page() === 1" @click="controller.setPage(page() - 1)">Previous</Button>
			<span role="status">Page {{ page() }} of {{ pageCount() }}</span>
			<Button :disabled="page() === pageCount()" @click="controller.setPage(page() + 1)"
				>Next</Button
			>
		</nav>
	</div>
</template>

<style>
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
</style>
```

This is a table built on UI SDK Table. Type an author into the search field, take Year out of the table with its box, and step through the pages. Every control reads the view and calls the controller; the table holds the state.

## Quick start

Vue is selected on your first visit. Choose another framework in the header or below. The site remembers your choice in this browser. Switching frameworks updates the examples without leaving the guide. The homepage’s **Copy Prompt** button uses the same framework.

```text prompt setup
Set up UI SDK and the independent UI SDK Table extension in this project.

Inspect the project first. Use its existing framework, package manager and lockfile. Install only the matching adapter pair:
React: @ui-sdk/react and @ui-sdk-table/react
Vue: @ui-sdk/vue and @ui-sdk-table/vue
Svelte: @ui-sdk/svelte and @ui-sdk-table/svelte
Solid: @ui-sdk/solid and @ui-sdk-table/solid
Angular: @ui-sdk/angular and @ui-sdk-table/angular
Web Components with a bundler: @ui-sdk/web and @ui-sdk-table/web

Use the npm latest release of the table adapter. Read its published peerDependencies and those of its table core. Install @ui-sdk/core and the matching UI SDK adapter at the versions those peers require. Honor exact peer versions. Reuse compatible framework packages. If a release is missing or incompatible, stop and explain; do not force peer resolution or change release-age settings.

For plain HTML without a bundler, do not add a framework or package manager. Pin each module to one exact release, so the page keeps running the code you checked: take the UI SDK address with a version, such as https://ui-sdk.dev/web@<version>.js, from https://ui-sdk.dev/web.md, and use the output of `npm view @ui-sdk-table/web version` in https://cdn.jsdelivr.net/npm/@ui-sdk-table/web@<version>/dist/table.js. Do not use web.js or @latest, which follow the newest release. Load both as modules, or serve the local table build’s dist/table.js next to the HTML. Check that both modules are available. The UI SDK module alone does not register the table. Read the Web Components guide for the plain HTML setup.

Follow the ui-sdk and ui-sdk-table skills if installed. If the project uses npm packages, read the installed adapters’ docs/llms.txt files. Report which packages or browser modules you used.
```

Then ask your agent to build something small enough to verify:

```text prompt
Build a table of orders using the native table parts for my framework. Give it an accessible name, stable order IDs, and Customer, Status and Total columns. Let me sort by Total and select an order with the keyboard. Use the app’s existing styles. Check that sorting keeps the same order selected.
```

## How the table works

Sorting changes row order. Selection tracks row IDs, so it stays with the same records after a sort. Grid focus follows the visible cells. A person can sort with a key or a click; an agent can request the same change through a named action. Both use the table’s rules and state.

## The layers

- UI SDK supplies interaction behaviors such as focus, range selection and inline editing, plus controls such as pagination.
- UI SDK Table connects those behaviors to rows and columns. Its controller exposes views, facets, totals and subscriptions.
- Your app composes the framework parts and styles them. The [reference implementation](./reference-implementation.md) is one complete composition, not a required design. The guides show how to use it in the selected framework.

## Set it up yourself

Use [Installation](./installation.md) for manual commands and peer dependencies. Follow the guide for [React](./react.md), [Vue](./vue.md), [Svelte](./svelte.md), [Solid](./solid.md), [Angular](./angular.md) or [Web Components](./web-components.md) for a first table written in that framework.
