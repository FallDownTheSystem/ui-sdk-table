import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	inject,
	signal,
	ViewEncapsulation,
} from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { Checkbox } from '@ui-sdk/angular/checkbox'
import { Input } from '@ui-sdk/angular/input'
import { Toolbar } from '@ui-sdk/angular/toolbar'
import { type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Book = { id: string; title: string; author: string; year: number }

const books: Book[] = [
	{ id: 'b1', title: 'The Long Field', author: 'Ines Moreau', year: 2019 },
	{ id: 'b2', title: 'Salt and Iron', author: 'Tom Ashby', year: 2021 },
	{ id: 'b3', title: 'Small Hours', author: 'Ines Moreau', year: 2016 },
	{ id: 'b4', title: 'North Light', author: 'Kai Lund', year: 2023 },
	{ id: 'b5', title: 'The River Road', author: 'Tom Ashby', year: 2012 },
]

const columns: ColumnDef<Book>[] = [
	// The title stays: a person cannot hide it.
	{ id: 'title', header: 'Title', sortable: true, hideable: false },
	{ id: 'author', header: 'Author', sortable: true },
	{ id: 'year', header: 'Year', sortable: true },
]

@Component({
	selector: 'app-styled-table-toolbar',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Button, Checkbox, Input, Table, Toolbar],
	styles: `
		.book-shelf {
			container-type: inline-size;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			gap: 16px;
			inline-size: 100%;
		}
		.book-shelf :where([role='toolbar'], nav, label) {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			gap: 8px 12px;
		}
		.book-shelf label {
			gap: 6px;
			cursor: pointer;
		}
		.book-shelf input[type='search'] {
			min-inline-size: 0;
			max-inline-size: 100%;
			flex: 1 1 12rem;
		}
		@container (max-width: 26rem) {
			.book-shelf [role='toolbar'] > :first-child {
				flex: 1 0 100%;
				inline-size: 100%;
			}
		}
		.book-shelf [data-slot='table'] {
			inline-size: 100%;
		}
		.book-shelf nav {
			justify-content: flex-end;
		}
		.book-shelf [data-slot='checkbox'] {
			box-sizing: border-box;
			display: inline-grid;
			place-items: center;
			inline-size: 18px;
			block-size: 18px;
			padding: 0;
			border: 1px solid var(--control-line, GrayText);
			border-radius: 4px;
			background: var(--surface-1, Canvas);
			cursor: pointer;
		}
		.book-shelf [data-slot='checkbox'][aria-checked='true'] {
			border-color: var(--ink, CanvasText);
			background: var(--ink, CanvasText);
			color: var(--surface-1, Canvas);
		}
		.book-shelf [aria-checked='false'] svg {
			display: none;
		}
		.book-shelf [data-slot='checkbox']:focus-visible {
			outline: 2px solid var(--accent-line, Highlight);
			outline-offset: 2px;
		}
	`,
	template: `
		<div class="book-shelf">
			<div uiToolbar aria-label="Books">
				<input
					uiInput
					type="search"
					aria-label="Search the books"
					[value]="view()?.search ?? ''"
					(valueChange)="controller.inputSearch($event)"
				/>
				@for (column of hideable; track column.id) {
					<label>
						<button
							uiCheckbox
							[attr.aria-label]="column.header"
							[checked]="shows(column.id)"
							(checkedChange)="controller.setColumnVisibility(column.id, $event === true)"
						>
							<svg
								aria-hidden="true"
								width="16"
								height="16"
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
							</svg>
						</button>
						{{ column.header }}
					</label>
				}
			</div>
			<table
				uiReferenceTable
				aria-label="Books"
				[rows]="books"
				[columns]="columns"
				[controller]="controller"
				[defaultPage]="firstPage"
			></table>
			<nav aria-label="Pages of the books">
				<button uiButton [disabled]="page() === 1" (click)="controller.setPage(page() - 1)">
					Previous
				</button>
				<span role="status">Page {{ page() }} of {{ pageCount() }}</span>
				<button
					uiButton
					[disabled]="page() === pageCount()"
					(click)="controller.setPage(page() + 1)"
				>
					Next
				</button>
			</nav>
		</div>
	`,
})
export default class BookShelf {
	readonly books = books
	readonly columns = columns
	readonly hideable = columns.filter((column) => column.hideable !== false)
	readonly firstPage = { page: 1, pageSize: 2 }
	// The controls read the view and call the controller; the table holds the state.
	readonly controller = createTableController()
	readonly page = computed(() => this.view()?.page ?? 1)
	readonly pageCount = computed(() => this.view()?.pageCount ?? 1)
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}

	shows(id: string) {
		return this.view()?.visibleColumns.some((column) => column.id === id) ?? true
	}
}
