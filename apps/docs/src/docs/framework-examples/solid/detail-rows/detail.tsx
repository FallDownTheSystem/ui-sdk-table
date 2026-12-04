import { createSignal } from 'solid-js'
import { type ColumnDef } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/solid/reference'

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

// A paid order has nothing more to say. Pass the same function at each render.
const hasDetail = (order: Order) => order.state !== 'Paid'

export default function RowsDetail() {
	const [open, setOpen] = createSignal<readonly string[]>([])

	return (
		<Table
			expanded={open()}
			onExpandedChange={(next) => setOpen(next)}
			rows={orders}
			columns={columns}
			hasDetail={hasDetail}
			aria-label="Orders with notes"
			slots={{
				'col-customer': ({ text, expandable, expanded, toggleExpanded }) => (
					<>
						{expandable && (
							<button
								type="button"
								aria-expanded={expanded ? 'true' : 'false'}
								aria-label={`Note of ${text}`}
								onClick={toggleExpanded}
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
