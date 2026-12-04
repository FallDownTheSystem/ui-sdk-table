import type { ColumnDef, ColumnWidths } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Book = { id: string; title: string; author: string; year: number; pages: number }

const columns: ColumnDef<Book>[] = [
	{ id: 'title', header: 'Title', width: 200 },
	{ id: 'author', header: 'Author', width: 150 },
	{ id: 'year', header: 'Year', width: 80 },
	{ id: 'pages', header: 'Pages', width: 80, format: 'integer' },
]

const books: Book[] = [
	{
		id: 'b1',
		title: 'The Left Hand of Darkness',
		author: 'Ursula K. Le Guin',
		year: 1969,
		pages: 304,
	},
	{ id: 'b2', title: 'Beloved', author: 'Toni Morrison', year: 1987, pages: 324 },
	{ id: 'b3', title: 'The Remains of the Day', author: 'Kazuo Ishiguro', year: 1989, pages: 258 },
	{ id: 'b4', title: 'Piranesi', author: 'Susanna Clarke', year: 2020, pages: 272 },
]

// The table is as wide as its columns, and each column as wide as its width.
const styles = `
.web-column-resize { overflow-x: auto; }
.web-column-resize [data-slot='table'] { inline-size: var(--table-width); table-layout: fixed; }
.web-column-resize [data-slot='table-col'] { width: var(--table-column-width); }
.web-column-resize [data-slot='table-cell'] { position: relative; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.web-column-resize [data-slot='table-resizer'] {
 position: absolute; inset-block: 0; inset-inline-end: 0; inline-size: 7px;
 background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat;
 cursor: col-resize; touch-action: none;
}
.web-column-resize [data-slot='table-resizer']:is(:hover, :focus-visible, [data-dragging]) {
 background-image: linear-gradient(Highlight, Highlight); background-size: 3px 100%; outline: none;
}
`

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const style = document.createElement('style')
	style.textContent = styles
	const frame = document.createElement('div')
	frame.className = 'web-column-resize'
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Book>
	table.setAttribute('aria-label', 'Reading list')
	table.rows = books
	table.columns = columns
	table.resizable = true
	// Empty until a person resizes a column: then it holds every width.
	table.columnWidths = {}
	const status = document.createElement('p')
	status.dataset.testid = 'widths'
	const show = (widths: ColumnWidths) => {
		status.textContent = `Widths: ${columns
			.map((column) => `${column.header} ${widths[column.id] ?? column.width}`)
			.join(', ')}`
	}
	table.addEventListener('columnwidthschange', ({ detail }) => {
		table.columnWidths = detail.value
		show(detail.value)
	})
	show({})
	frame.append(table, status)
	host.append(style, frame)
}
