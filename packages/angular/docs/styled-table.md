# A styled table for an app

Build the table component of your design system on the headless table: the order of the work, and for each control what the library gives and what your app writes.

The example uses the [reference table](./reference-implementation.md) to show how search, column visibility and pagination work together. For your own design system, build on the [native parts](./table-components.md). Each page can then pass rows and columns to the same styled table.

```angular-ts title="toolbar.ts"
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
```

Type an author into the search field, take Year out of the table with its box, and step through the pages. Each control reads the view and calls the controller; the table holds the state.

## The order of the work

1. **The wrapper.** Wrap your renderer’s table and forward its options, change events and custom cell content. Expose its controller so the controls can read and change the same table.
2. **The looks of the table.** Style the parts by `data-slot` and the state by `data-*` and `aria-*` attributes. See [Styling](https://ui-sdk-table.fdts.dev/docs/styling.md).
3. **The controls beside the table.** A toolbar, a search field, filters, a column menu, the pages, an export menu. Read the current view with `getView()`, follow changes with `subscribe()`, and call the controller when a control changes.
4. **The sheet controls**, when the app needs them: a sheet toolbar, a formula bar, a summary of the selected cells.
5. **The words.** Pass `messages` with the texts of your language.

## The wrapper

- **What the library gives:** the reference table and its controller; `rowAttrs`, `cellAttrs` and `sectionAttrs` for classes.
- **What the app writes:** the options, change notifications and custom content it forwards, and its own lead columns, such as a checkbox column (`lead: true`).
- An option that a page does not set must reach the table as not set, so the table keeps its own default.
- Keep `rowAttrs` and `cellAttrs` the same functions for the life of the table, and read the props inside them. A new function is a new option, and the table renders again.
- Keep functions, arrays and objects stable while they say the same: a constant, or `useCallback` and `useMemo` in React. An option that is no state, such as `canSelect`, `hasDetail` or `messages`, counts as changed when it is another value or another object, and every part on screen then reads its attributes again. `getRowId` and `canGroup` must give the same answer for the same row, so a new function of either is no change.
- If your design system also exports a table, give the imported table a local alias. On the web, wrap `ui-reference-table` in your own element.

## Looks

- **What the library gives:** `data-slot` on every part, state as attributes, the CSS variables of widths, pins and sticky rows. See [Styling](https://ui-sdk-table.fdts.dev/docs/styling.md).
- **What the app writes:** one place for the classes of the design system. A class reaches a row or a cell through `rowAttrs` and `cellAttrs`, which get the `kind` of the row or cell (`header`, `row`, `cell`, `foot`, `group`, `group-total`, `detail`, `empty`, `letters`, `letter`). A caller cannot replace a state attribute of the table with them.
- A state shows through a selector of an attribute, such as `[data-pinned]` or `[aria-selected='true']`, never through a class that a script switches.
- A cell that sticks needs an opaque background, so the rows under it do not show through.

## The toolbar and the search field

- **What the library gives:** the current search text in the view, `inputSearch`, `setSearch`, `flushSearch` and the option `searchDebounce`.
- **What the app writes:** the field of the design system, bound to the view’s `search`. Send input to `inputSearch`; let Escape clear the search and Enter flush the pending text. See [Sort, filter and search](./sort-filter-and-search.md).
- The table says nothing to a screen reader about a search. Announce the rows found when `filter` changes.

## Filter controls

- **What the library gives:** `controller.getFacets(columnId)` with `kind`, `values`, `range` and `days`; `getFacets(columnId, { rows: 'all' })`; `setColumnFilter`, `clearColumnFilters`, `clearFilters`; `sliderBounds`, `isEmptyFilter`, `toText`.
- **What the app writes:** a control for each `kind`: a list of values, a slider with two fields, a date range. A search field in a long list. Which columns have a filter control.
- Read the ends of a slider and of a calendar from `getFacets(columnId, { rows: 'all' })`, so they do not move while a person filters another column. Read the counts of a list from `getFacets(columnId)`.
- A hidden column can still filter. List its filter, so a person can see why rows are gone.

## The column menu

- **What the library gives:** `setColumnVisibility`, `showAllColumns`, `hideAllColumns`, `resetColumnVisibility`, `resetColumnOrder`, `resetColumnPinning`, `resetColumnWidths`, `pinColumn`; the view fields `columns` and `visibleColumns`. `setColumnVisibility` throws for a column with `hideable: false`.
- **What the app writes:** the menu, a box for each column that can be hidden, and the entries for pins and resets that the app wants. See [Columns](https://ui-sdk-table.fdts.dev/docs/column-definitions.md).

## The pages

- **What the library gives:** `setPage`, `setPageSize` (`null` for one page with every row); the view fields `page` (from 1), `pageSize`, `pageCount`, `rowCount`, `pageUnit` and `lastPageKnown`.
- **What the app writes:** the pagination of the design system, a list of page sizes, and the text "11–20 of 23". With pages from a server that gave no count, `lastPageKnown` is false. See [Pages and server mode](./pages-and-server-mode.md).

## The export menu

- **What the library gives:** `controller.exportData(options)`; `toCsv`, `toXlsx`, `downloadCsv` and `downloadXlsx` in `@ui-sdk-table/core/export`; `excelFormulas()` in `@ui-sdk-table/core/formulas`.
- **What the app writes:** the menu, and a message when the file fails. Load the entry with `import()` when a person asks for a file, never with a static import. See [Export](./export.md).

## The sheet toolbar, the formula bar and the summary

- **What the library gives:** `formatCells`, `toggleCellFormat`, `clearCellFormats`, `getCellFormat`, `undo`, `redo`; the view fields `activeCell`, `cellSelection`, `canUndo`, `canRedo`; `getSelectionSummary`; `getColumnFormula`, `setColumnFormula`, `getFormulaFunctions`.
- **What the app writes:** the buttons and lists, their pressed state from `getCellFormat` of the active cell, and focus back to the active cell (`[data-active]`) after a choice. A method that refuses throws: show the `cause` of the error when it is a text, else its `message`. See [Formats](./formats.md), [Undo and redo](./undo-and-redo.md) and [Formulas](./sheet-formulas.md).
- Show the summary in a plain element, not in a live region: a new sum at each step of a selection is noise.

## The words

- **What the library gives:** `defaultMessages` and the type `TableMessages`. Pass your own as `messages`. `describeFormulaIssue` of the formulas entry gives the English words of a formula issue.
- **What the app writes:** the texts of its own controls in its language, and the texts of the table it wants other than English.

See the [More tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=more): `more-app` is one table with many options in one scene.
