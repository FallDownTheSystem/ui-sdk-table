# Pinned and sticky rows

Keep rows, the header and the footer at an edge of the frame while the other rows scroll.

Pinned rows are for what a person wants to see at all times: a starred product, their own place on a leaderboard, an "Other" line at the bottom. Sticky header and footer rows keep the column names and the totals in view. Turn them on with `rowPinning`, `stickyHeader` and `stickyFooter`.

```angular-ts title="pinned.ts"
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
```

Press the star before Honey to pin it. It moves to the top with Dark coffee, and a sort leaves both there.

## What it does

- **Pinned rows.** `rowPinning` holds the ids of the rows that stay at the top or the bottom edge, in order.
- **Out of the list.** A sort, a filter or a page does not move or hide a pinned row.
- **Totals.** The totals are of the rows that pass the filter, so a pinned row that the filter refuses is in view and not in a total.
- **Sticky header and footer.** `stickyHeader` and `stickyFooter` keep the header rows and the footer row in view while the rows scroll.
- **Marks, not styles.** The rows get `data-sticky` with their edge; your style makes them stick.

## Use it

### Pin rows

`rowPinning` is `{ top?: ids, bottom?: ids }`. Start with `defaultRowPinning`, or hold it yourself with `rowPinning` and `onRowPinningChange` ([State and events](./state-and-events.md)).

```ts
defaultRowPinning: { top: ['p4'], bottom: ['other'] }
```

A row with child rows cannot be pinned.

### Make them stick

A pinned row has `data-pinned` and `data-sticky` with its edge. Style it as a sticky row, in a frame with a height limit and `overflow: auto`:

```css
[data-slot='table'] tr[data-sticky] > * {
	position: sticky;
	z-index: 2;
	background: Canvas;
}
[data-slot='table'] tr[data-sticky='top'] > * {
	inset-block-start: var(--table-sticky-offset, 0);
}
[data-slot='table'] tr[data-sticky='bottom'] > * {
	inset-block-end: var(--table-sticky-offset, 0);
}
```

The full rules, with pinned columns, are in [Styling](https://ui-sdk-table.fdts.dev/docs/styling.md#sticky-rows-and-pinned-columns).

### Let a person pin

Custom [cell content](./cells-and-slots.md) receives `pinned`, the edge of the row or nothing. A button calls `controller.pinRow(rowId, 'top' | 'bottom' | null)`.

## Pin to the bottom

Rows in `bottom` stay below the others, in their order. A sort leaves them there.



## Pin from code

`controller.pinRow(rowId, 'top' | 'bottom' | null)` pins and frees a row. A row pinned at one edge moves to the other; a row that is at that edge already keeps its place. It throws for a row with child rows and for an edge that is not `top`, `bottom` or `null`.

```ts
controller.pinRow('rome', 'top')
controller.pinRow('rome', null)
```



## Sticky header and footer

`stickyHeader` and `stickyFooter` keep the header rows and the footer row in view while the rows scroll. The rows get `data-sticky` (`top` for the header, `bottom` for the footer); the style makes them stick, as for pinned rows. The footer is there when a column has an `aggregate` ([Groups and totals](./groups-and-totals.md)).



## Pinned rows and totals

A filter or a page does not hide a pinned row. The totals are of the rows that pass the filter, so a pinned row that the filter refuses is in view and not in a total.



## Examples

### Your place on a leaderboard

A leaderboard of forty players where your own row is pinned to the bottom, so it stays in view however far you scroll, under a sticky header.



### Watchlist on every page

A paged list of stocks where a star pins a stock to the top. A page does not hide a pinned row, so a starred stock shows on every page.



## API reference

### Options

| Option | What it does |
| --- | --- |
| `rowPinning`, `defaultRowPinning` | The rows that stay at an edge: `{ top?: ids, bottom?: ids }` |
| `onRowPinningChange(value, details)` | Runs when a row is pinned or freed |
| `stickyHeader` | Keeps the header rows at the top of the scroll frame. Defaults to false |
| `stickyFooter` | Keeps the footer row at the bottom of the scroll frame. Defaults to false |

### Methods

| Method | What it does |
| --- | --- |
| `pinRow(rowId, edge)` | Pins a row to `'top'` or `'bottom'`, or frees it with `null` |

### Attributes

- A pinned row has `data-pinned` and `data-sticky` with its edge.
- A sticky header row has `data-sticky="top"`, a sticky footer row `data-sticky="bottom"`.
- Cell content receives `pinned`.

### Names

- **Types:** `RowPin`, `RowPinning`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=rows).
