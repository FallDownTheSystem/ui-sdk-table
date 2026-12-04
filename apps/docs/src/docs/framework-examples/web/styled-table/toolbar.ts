import { type ColumnDef } from '@ui-sdk-table/core'
import '@ui-sdk/web/toolbar'
import '@ui-sdk/web/button'
import '@ui-sdk/web/checkbox'
import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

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

function button(label: string, action: () => void) {
	const wrapper = document.createElement('ui-button')
	const control = document.createElement('button')
	control.type = 'button'
	control.textContent = label
	control.addEventListener('click', action)
	wrapper.append(control)
	return wrapper
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Book>
	table.setAttribute('aria-label', 'Books')
	table.rows = books
	table.columns = columns
	table.defaultPage = { page: 1, pageSize: 2 }
	const toolbar = document.createElement('ui-toolbar')
	toolbar.setAttribute('aria-label', 'Books')
	const search = document.createElement('input')
	search.type = 'search'
	search.setAttribute('aria-label', 'Search the books')
	const field = document.createElement('ui-toolbar-input')
	field.append(search)
	toolbar.append(field)
	search.addEventListener('input', (event) => table.api?.inputSearch(search.value, event))
	const controls = columns
		.filter((column) => column.hideable !== false)
		.map((column) => {
			const name = column.header ?? column.id
			const label = document.createElement('label')
			const box = document.createElement('ui-checkbox')
			box.setAttribute('aria-label', name)
			const indicator = document.createElement('ui-checkbox-indicator')
			indicator.innerHTML = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" /></svg>`
			box.append(indicator)
			box.addEventListener('checkedchange', ({ detail }) =>
				table.api?.setColumnVisibility(column.id, detail.value === true),
			)
			label.append(box, name)
			toolbar.append(label)
			return { id: column.id, box }
		})
	const shelf = document.createElement('div')
	shelf.className = 'book-shelf'
	const style = document.createElement('style')
	style.textContent = `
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
`
	shelf.append(style, toolbar, table)
	host.append(shelf)
	const nav = document.createElement('nav')
	nav.setAttribute('aria-label', 'Pages of the books')
	const previous = button('Previous', () => table.api?.previousPage())
	const next = button('Next', () => table.api?.nextPage())
	const status = document.createElement('span')
	status.setAttribute('role', 'status')
	nav.append(previous, status, next)
	shelf.append(nav)
	const api = table.api
	if (!api) return
	function update() {
		const view = table.api?.getView()
		if (!view) return
		previous.disabled = view.page <= 1
		next.disabled = view.page >= view.pageCount
		if (search.value !== view.search) search.value = view.search
		for (const { id, box } of controls)
			box.checked = view.visibleColumns.some((column) => column.id === id)
		status.textContent = `Page ${view.page} of ${view.pageCount}`
	}
	update()
	return api.subscribe(update)
}
