'use client'

import { useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef, RowPinning } from '@ui-sdk-table/core'

type Product = { id: string; name: string; stock: number }

const products: Product[] = [
	{ id: 'p1', name: 'Oat milk', stock: 42 },
	{ id: 'p2', name: 'Rye bread', stock: 8 },
	{ id: 'p3', name: 'Green tea', stock: 120 },
	{ id: 'p4', name: 'Dark coffee', stock: 3 },
	{ id: 'p5', name: 'Honey', stock: 27 },
	{ id: 'p6', name: 'Rice', stock: 64 },
	{ id: 'p7', name: 'Lentils', stock: 15 },
	{ id: 'p8', name: 'Olive oil', stock: 22 },
	{ id: 'p9', name: 'Sea salt', stock: 90 },
	{ id: 'p10', name: 'Oats', stock: 37 },
]

const columns: ColumnDef<Product>[] = [
	{ id: 'name', header: 'Product', sortable: true },
	{ id: 'stock', header: 'In stock', sortable: true, format: 'integer' },
]

const initialPinning: RowPinning = { top: ['p4'] }

const styles = `
.demo-rows-pinned {
	max-block-size: 230px;
	overflow: auto;
	border: 1px solid var(--line,GrayText);
}

.demo-rows-pinned tr[data-sticky] > * {
	background: var(--background,Canvas);
}

.demo-rows-pinned tr[data-sticky='top'] > * {
 position: sticky;
 inset-block-start: var(--table-sticky-offset, 0);
 z-index: 1;
}
`

export default function Pinned() {
	const [pinning, setPinning] = useState<RowPinning>(initialPinning)
	const [controller] = useState(createTableController)
	return (
		<div className="demo-rows-pinned">
			<style>{styles}</style>
			<Table
				rows={products}
				columns={columns}
				aria-label="Products, the pinned ones on top"
				controller={controller}
				rowPinning={pinning}
				onRowPinningChange={setPinning}
				stickyHeader
				slots={{
					'col-name': ({ row, text, pinned }) => (
						<>
							<button
								type="button"
								aria-pressed={!!pinned}
								aria-label={`Pin ${text} to the top`}
								onClick={() => controller.pinRow(row.id, pinned ? null : 'top')}
							>
								{pinned ? '★' : '☆'}
							</button>{' '}
							{text}
						</>
					),
				}}
			/>
		</div>
	)
}
