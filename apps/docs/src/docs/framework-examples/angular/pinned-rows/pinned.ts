import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core'
import { type ColumnDef, type RowPinning } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table, TableSlot } from '@ui-sdk-table/angular/reference'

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

@Component({
	selector: 'app-pinned-rows-pinned',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table, TableSlot],
	styles: `
		@scope (.angular-rows-pinned) {
			.frame {
				max-block-size: 230px;
				overflow: auto;
				border: 1px solid light-dark(#e4e4e7, #3a3937);
			}

			.frame tr[data-sticky] > * {
				background: light-dark(#fff, #1a1a19);
			}

			.frame table {
				border-spacing: 0;
			}
			.frame tr[data-sticky] > * {
				position: sticky;
				z-index: 2;
			}
			.frame tr[data-sticky='top'] > * {
				inset-block-start: var(--table-sticky-offset, 0px);
			}
			.frame tr[data-sticky='bottom'] > * {
				inset-block-end: var(--table-sticky-offset, 0px);
			}
		}
	`,
	template: `
		<div class="angular-rows-pinned">
			<div class="frame">
				<table
					uiReferenceTable
					aria-label="Products, the pinned ones on top"
					stickyHeader
					[rows]="products"
					[columns]="columns"
					[controller]="controller"
					[(rowPinning)]="pinning"
				>
					<ng-template uiTableSlot="col-name" [uiTableSlotRows]="products" let-cell>
						<button
							type="button"
							[attr.aria-pressed]="!!cell.pinned"
							[attr.aria-label]="'Pin ' + cell.text + ' to the top'"
							(click)="controller.pinRow(cell.row.id, cell.pinned ? null : 'top')"
						>
							{{ cell.pinned ? '★' : '☆' }}
						</button>
						{{ cell.text }}
					</ng-template>
				</table>
			</div>
		</div>
	`,
})
export default class ProductsTable {
	readonly products = products
	readonly columns = columns
	readonly controller = createTableController()
	readonly pinning = signal<RowPinning>({ top: ['p4'] })
}
