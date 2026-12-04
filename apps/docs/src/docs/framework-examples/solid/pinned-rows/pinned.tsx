import { createSignal } from 'solid-js'
import { type ColumnDef, type RowPinning } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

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

export default function RowsPinned() {
	const controller = createTableController()
	const [pinning, setPinning] = createSignal<RowPinning>({ top: ['p4'] })

	return (
		<div class="solid-rows-pinned">
			<style>{`@scope (.solid-rows-pinned) {
		.frame {
			max-block-size: 230px;
			overflow: auto;
			border: 1px solid light-dark(#e4e4e7, #3a3937);
		}


		.frame tr[data-sticky] > * {
			background: light-dark(#fff, #1a1a19);
		}


		.frame table {border-spacing: 0;}
		.frame tr[data-sticky] > * {position: sticky; z-index: 2;}
		.frame tr[data-sticky='top'] > * {inset-block-start: var(--table-sticky-offset, 0px);}
		.frame tr[data-sticky='bottom'] > * {inset-block-end: var(--table-sticky-offset, 0px);}
		}`}</style>
			<div class="frame">
				<Table
					rowPinning={pinning()}
					onRowPinningChange={(next) => setPinning(next)}
					rows={products}
					columns={columns}
					controller={controller}
					stickyHeader
					aria-label="Products, the pinned ones on top"
					slots={{
						'col-name': ({ row, text, pinned }) => (
							<>
								<button
									type="button"
									aria-pressed={pinned ? 'true' : 'false'}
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
		</div>
	)
}
