'use client'

import { useState } from 'react'
import { Table } from '@ui-sdk-table/react/reference'
import { applyEdits, type ColumnDef, type StandardSchemaV1 } from '@ui-sdk-table/core'

type Product = { id: string; name: string; price: number; stock: number }

function check(test: (value: unknown) => string | undefined): StandardSchemaV1 {
	return {
		'~standard': {
			version: 1,
			vendor: 'example',
			validate: (value) => {
				const message = test(value)
				return message === undefined ? { value } : { issues: [{ message }] }
			},
		},
	}
}

const columns: ColumnDef<Product>[] = [
	{ id: 'name', header: 'Product', editable: false },
	{
		id: 'price',
		header: 'Price',
		format: 'decimal',
		numberKeyboard: true,
		schema: check((value) =>
			typeof value === 'number' && value >= 0 ? undefined : 'A price is a number, zero or more.',
		),
	},
	{
		id: 'stock',
		header: 'In stock',
		format: 'integer',
		numberKeyboard: true,
		schema: check((value) =>
			Number.isInteger(value) && Number(value) >= 0 ? undefined : 'Stock is a whole number.',
		),
	},
]

const initialRows: Product[] = [
	{ id: 'p1', name: 'Green tea', price: 6.5, stock: 40 },
	{ id: 'p2', name: 'Dark coffee', price: 9.9, stock: 12 },
	{ id: 'p3', name: 'Oat cookies', price: 3.2, stock: 75 },
]

export default function Prices() {
	const [rows, setRows] = useState<Product[]>(initialRows)
	const [last, setLast] = useState('Nothing edited yet.')
	return (
		<>
			<Table
				rows={rows}
				columns={columns}
				aria-label="Prices"
				editable
				onCellEdit={(edits, details) => {
					setRows((current) => applyEdits(current, edits))
					const [edit] = edits
					if (edit)
						setLast(
							`${edit.row.name}: ${edit.column.header} ${String(edit.previous)} to ${String(edit.value)}, by ${details.reason}`,
						)
				}}
			/>
			<p role="status">{last}</p>
		</>
	)
}
