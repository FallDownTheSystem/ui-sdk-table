'use client'

import { useState } from 'react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef, ColumnWidths } from '@ui-sdk-table/core'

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
.demo-column-resize { overflow-x: auto; }
.demo-column-resize [data-slot='table'] { inline-size: var(--table-width); table-layout: fixed; }
.demo-column-resize [data-slot='table-col'] { width: var(--table-column-width); }
.demo-column-resize [data-slot='table-cell'] { position: relative; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.demo-column-resize [data-slot='table-resizer'] {
 position: absolute; inset-block: 0; inset-inline-end: 0; inline-size: 7px;
 background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat;
 cursor: col-resize; touch-action: none;
}
.demo-column-resize [data-slot='table-resizer']:is(:hover, :focus-visible, [data-dragging]) {
 background-image: linear-gradient(Highlight, Highlight); background-size: 3px 100%; outline: none;
}
`

export default function Widths() {
	// Empty until a person resizes a column: then it holds every width.
	const [widths, setWidths] = useState<ColumnWidths>({})
	return (
		<div className="demo-column-resize">
			<style>{styles}</style>
			<Table
				rows={books}
				columns={columns}
				columnWidths={widths}
				onColumnWidthsChange={setWidths}
				resizable
				aria-label="Reading list"
			/>
			<p data-testid="widths">
				Widths:{' '}
				{columns
					.map((column) => `${column.header} ${widths[column.id] ?? column.width}`)
					.join(', ')}
			</p>
		</div>
	)
}
