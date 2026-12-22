import {
	ChangeDetectionStrategy,
	Component,
	computed,
	signal,
	ViewEncapsulation,
} from '@angular/core'
import { type ColumnDef, type ColumnWidths } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/angular/reference'

type Book = { id: string; title: string; author: string; year: number; pages: number }

const columns: ColumnDef<Book>[] = [
	{ id: 'title', header: 'Title', width: 200 },
	{ id: 'author', header: 'Author', width: 150 },
	{ id: 'year', header: 'Year', width: 80 },
	{ id: 'pages', header: 'Pages', width: 80, format: 'integer' },
]

const books: Book[] = [
	{
		id: 'b1',
		title: 'The Left Hand of Darkness',
		author: 'Ursula K. Le Guin',
		year: 1969,
		pages: 304,
	},
	{ id: 'b2', title: 'Beloved', author: 'Toni Morrison', year: 1987, pages: 324 },
	{ id: 'b3', title: 'The Remains of the Day', author: 'Kazuo Ishiguro', year: 1989, pages: 258 },
	{ id: 'b4', title: 'Piranesi', author: 'Susanna Clarke', year: 2020, pages: 272 },
]

@Component({
	selector: 'app-column-resize-widths',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table],
	styles: `
		@scope (.angular-column-resize-widths) {
			:scope {
				overflow-x: auto;
			}
			[data-slot='table'] {
				inline-size: var(--table-width);
				table-layout: fixed;
			}
			[data-slot='table-col'] {
				width: var(--table-column-width);
			}
			[data-slot='table-cell'] {
				position: relative;
				overflow: hidden;
				text-overflow: ellipsis;
				white-space: nowrap;
			}
			[data-slot='table-resizer'] {
				position: absolute;
				inset-block: 0;
				inset-inline-end: 0;
				inline-size: 7px;
				background: linear-gradient(GrayText, GrayText) center / 1px 100% no-repeat;
				cursor: col-resize;
				touch-action: none;
			}
			[data-slot='table-resizer']:is(:hover, :focus-visible, [data-dragging]) {
				background-image: linear-gradient(Highlight, Highlight);
				background-size: 3px 100%;
				outline: none;
			}
		}
	`,
	template: `
		<div class="angular-column-resize-widths">
			<table
				uiReferenceTable
				aria-label="Reading list"
				resizable
				[rows]="books"
				[columns]="columns"
				[(columnWidths)]="widths"
			></table>
			<p data-testid="widths">Widths: {{ said() }}</p>
		</div>
	`,
})
export default class ReadingList {
	readonly books = books
	readonly columns = columns
	// Empty until a person resizes a column: then it holds every width.
	readonly widths = signal<ColumnWidths>({})
	readonly said = computed(() =>
		columns
			.map((column) => `${column.header} ${this.widths()[column.id] ?? column.width}`)
			.join(', '),
	)
}
