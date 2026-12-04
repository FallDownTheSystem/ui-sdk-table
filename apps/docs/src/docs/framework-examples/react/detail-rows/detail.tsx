'use client'

import { useState } from 'react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef } from '@ui-sdk-table/core'

type Order = { id: string; customer: string; state: string; note: string }

const orders: Order[] = [
	{ id: 'o1', customer: 'Northway', state: 'Paid', note: '' },
	{ id: 'o2', customer: 'Sola', state: 'Late', note: 'Ten days late. Send a reminder today.' },
	{ id: 'o3', customer: 'Arc', state: 'Open', note: 'Waits for the signed contract.' },
]

const columns: ColumnDef<Order>[] = [
	{ id: 'customer', header: 'Customer' },
	{ id: 'state', header: 'State' },
]

const hasDetail = (order: Order) => order.state !== 'Paid'

const initialOpen: readonly string[] = []

export default function Detail() {
	const [open, setOpen] = useState<readonly string[]>(initialOpen)

	return (
		<Table
			rows={orders}
			columns={columns}
			aria-label="Orders with notes"
			expanded={open}
			onExpandedChange={setOpen}
			hasDetail={hasDetail}
			slots={{
				'col-customer': ({ text, expandable, expanded, toggleExpanded }) => (
					<>
						{expandable && (
							<button
								type="button"
								aria-label={`Note of ${text}`}
								aria-expanded={expanded}
								onClick={(event) => toggleExpanded(event.nativeEvent)}
							>
								{expanded ? '▾' : '▸'}
							</button>
						)}{' '}
						{text}
					</>
				),
				detail: ({ row }) => row.note,
			}}
		/>
	)
}
