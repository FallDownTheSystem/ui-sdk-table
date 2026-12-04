'use client'

import { useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef } from '@ui-sdk-table/core'
import { Button } from '@ui-sdk/react/button'

type Order = { id: string; customer: string; city: string; total: number }

const orders: Order[] = [
	{ id: 'o1', customer: 'Northway', city: 'Oslo', total: 1240 },
	{ id: 'o2', customer: 'Sola', city: 'Seville', total: 860.5 },
	{ id: 'o3', customer: 'Arc', city: 'Lyon', total: 2310 },
]

const columns: ColumnDef<Order>[] = [
	{ id: 'customer', header: 'Customer', sortable: true },
	{ id: 'city', header: 'City' },
	{ id: 'total', header: 'Total', format: 'decimal', aggregate: 'sum' },
	// The id is for the screen only.
	{ id: 'id', header: 'Id', exportable: false },
]

export default function Files() {
	const [controller] = useState(createTableController)
	const [csv, setCsv] = useState('')
	async function preview() {
		const { toCsv } = await import('@ui-sdk-table/core/export')
		setCsv(toCsv(controller.exportData({ totals: true })))
	}
	async function download() {
		const { downloadXlsx } = await import('@ui-sdk-table/core/export')
		await downloadXlsx(controller.exportData(), 'orders')
	}
	return (
		<>
			<div>
				<Button onClick={() => preview()}>Show the CSV</Button>
				<Button onClick={() => download()}>Download Excel</Button>
			</div>
			<Table
				rows={orders}
				columns={columns}
				aria-label="Orders to export"
				controller={controller}
				locale="en-US"
			/>
			{csv && <pre data-testid="csv">{csv}</pre>}
		</>
	)
}
