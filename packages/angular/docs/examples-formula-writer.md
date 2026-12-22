# Angular: A formula writer

[All examples and setup](./examples.md)

## writer

```angular-ts title="writer.ts"
import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	ElementRef,
	inject,
	signal,
	viewChild,
	ViewEncapsulation,
} from '@angular/core'
import {
	applyEdits,
	rowNumberColumn,
	type CellFormulas,
	type CellPick,
	type ColumnDef,
	type FormulaView,
	type TableView,
} from '@ui-sdk-table/core'
import {
	FORMULA_FUNCTIONS,
	createFormulaEngine,
	formulaHelp,
	insertReference,
} from '@ui-sdk-table/core/formulas'
import type { CellAttrsContext } from '@ui-sdk-table/core/reference'
import { createTableController, type TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Line = { id: string; item: string; price: number | null; qty: number | null; total?: unknown }

const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] as const

@Component({
	selector: 'app-formula-writer-writer',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table],
	styles: `
		@scope (.angular-formula-writer-writer) {
			[data-reference='0'] {
				box-shadow: inset 0 0 0 2px #4466cc;
			}
			[data-reference='1'] {
				box-shadow: inset 0 0 0 2px #aa3377;
			}
			[data-reference='2'] {
				box-shadow: inset 0 0 0 2px #228833;
			}
			[data-reference='3'] {
				box-shadow: inset 0 0 0 2px #aa7700;
			}
		}
	`,
	template: `
		<div class="angular-formula-writer-writer">
			<form class="writer" (submit)="$event.preventDefault(); commit()">
				<output data-testid="address">{{ cell()?.address || '—' }}</output>
				<input
					#field
					aria-label="Formula of the active cell"
					placeholder="Press a cell, then type ="
					autocomplete="off"
					spellcheck="false"
					[value]="text()"
					[disabled]="!cell()"
					[attr.aria-invalid]="!!error()"
					(focus)="readCaret()"
					(blur)="endPicking()"
					(input)="typed()"
					(select)="readCaret()"
					(keyup)="readCaret()"
					(click)="readCaret()"
					(keydown)="keydown($event)"
				/>
				@if (hint(); as hint) {
					<p data-testid="hint">{{ hint.before }}<strong>{{ hint.now }}</strong>{{ hint.after }}</p>
				}
				<ul aria-label="Functions" [hidden]="!suggestions().length">
					@for (info of suggestions(); track info.name) {
						<li>
							<button
								type="button"
								(pointerdown)="$event.preventDefault()"
								(click)="choose(info.name)"
							>
								<strong>{{ info.name }}</strong> {{ info.help }}
							</button>
						</li>
					}
				</ul>
				<p role="status">{{ error() || said() }}</p>
			</form>
			<div #frame>
				<table
					uiReferenceTable
					aria-label="An order with a formula writer"
					locale="en-US"
					sheet
					columnLetters
					[rows]="lines()"
					[columns]="columns"
					[controller]="controller"
					[formulas]="engine"
					[pickCells]="picking()"
					[cellAttrs]="cellAttrs()"
					[(cellFormulas)]="formulas"
					(pickedCellsChange)="pick($event)"
					(cellEdit)="edit($event)"
				></table>
			</div>
		</div>
	`,
})
export default class FormulaWriter {
	readonly lines = signal<Line[]>([
		{ id: 'l1', item: 'Desk lamp', price: 39, qty: 4, total: 156 },
		{ id: 'l2', item: 'Monitor arm', price: 89, qty: 2, total: 178 },
		{ id: 'l3', item: 'Keyboard', price: 59, qty: 3, total: 177 },
		{ id: 'l4', item: 'Order total', price: null, qty: null, total: null },
	])

	readonly columns: ColumnDef<Line>[] = [
		rowNumberColumn<Line>(),
		{ id: 'item', header: 'Item', allowFormula: false },
		{ id: 'price', header: 'Price', format: 'decimal' },
		{ id: 'qty', header: 'Qty', format: 'integer' },
		{ id: 'total', header: 'Total', format: 'decimal' },
	]

	readonly formulas = signal<CellFormulas>({
		cells: {
			l1: { total: '=[price]*[qty]' },
			l2: { total: '=[price]*[qty]' },
			l3: { total: '=[price]*[qty]' },
		},
	})

	readonly engine = createFormulaEngine()
	readonly controller = createTableController()
	readonly view = signal<TableView | undefined>(undefined)
	readonly draft = signal<{ at: FormulaView; text: string } | null>(null)
	readonly error = signal('')
	readonly cell = computed(() => this.draft()?.at ?? this.view()?.formula)
	readonly text = computed(() => this.draft()?.text ?? this.view()?.formula?.text ?? '')
	readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame')
	readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field')
	readonly caret = signal({ start: 0, end: 0 })
	readonly picked = signal<{ start: number; end: number } | null>(null)
	readonly editing = signal(false)
	// A screen reader hears nothing when a script changes the text of a field, so
	// the status line says the address of each pick.
	readonly said = signal('')

	readonly help = computed(() => formulaHelp(this.text(), this.caret().end, { locale: 'en-US' }))
	readonly formula = computed(() => this.text().startsWith('='))
	readonly picking = computed(
		() =>
			this.editing() &&
			!!this.draft() &&
			this.formula() &&
			this.caret().start > 0 &&
			(this.help().reference || this.picked() !== null),
	)
	// The functions whose name starts with the word at the caret.
	readonly word = computed(() => {
		const token = this.help().token
		return token && (token.kind === 'name' || token.kind === 'function') ? token : null
	})
	readonly suggestions = computed(() => {
		const typed = this.word()?.text.toUpperCase()
		return typed ? FORMULA_FUNCTIONS.filter((info) => info.name.startsWith(typed)).slice(0, 6) : []
	})
	// The arguments of the function around the caret, with the one that it stands in.
	readonly hint = computed(() => {
		const call = this.help().call
		if (!call?.info) return null
		const names = call.info.arguments.map((arg) => arg.name)
		const at = call.argument ?? names.length
		const now = names[at]
		return {
			before: `${call.name}(${names.slice(0, at).join(', ')}${at && now ? ', ' : ''}`,
			now,
			after: `${names
				.slice(at + 1)
				.map((name) => `, ${name}`)
				.join('')})`,
		}
	})
	// Each reference of the text and its cells get one colour, by its place in the text.
	readonly references = computed(() => {
		const at = this.cell()
		return this.formula() && at ? this.controller.getFormulaReferences(this.text(), at) : []
	})
	// The table says which reference holds a cell, and at which edges of its block.
	readonly cellAttrs = computed(() => {
		const found = this.references()
		// New rows move the places of the document, so the marks are asked again.
		this.lines()
		if (!found.length) return undefined
		const mark = this.controller.getReferenceMarks(found)
		return (context: CellAttrsContext<Line>) => {
			const at = context.kind === 'cell' ? mark(context.node.id, context.column.id) : undefined
			return (
				at && {
					'data-reference': String(at.index % 4),
					'data-reference-edge': at.edges || undefined,
				}
			)
		}
	})

	constructor() {
		const read = () => {
			const next = this.controller.getView()
			const at = this.draft()?.at
			if (at && (at.rowId !== next?.formula?.rowId || at.columnId !== next.formula.columnId))
				this.cancel()
			this.view.set(next)
		}
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}

	edit(change: TableCellEdit<Line>) {
		this.lines.update((lines) => applyEdits(lines, change.value))
	}

	input(text: string) {
		const at = this.cell()
		if (at) this.draft.set({ at, text })
		this.error.set('')
	}

	endPicking() {
		this.editing.set(false)
		this.picked.set(null)
		this.said.set('')
	}

	cancel() {
		this.endPicking()
		this.draft.set(null)
		this.error.set('')
	}

	async commit() {
		this.endPicking()
		const waiting = this.draft()
		try {
			if (waiting)
				await this.controller.editCell(waiting.at.rowId, waiting.at.columnId, waiting.text)
			this.cancel()
			this.backToCell()
		} catch (reason) {
			const cause = reason instanceof Error ? (reason.cause ?? reason.message) : reason
			this.error.set(String(cause))
		}
	}

	backToCell() {
		this.frame().nativeElement.querySelector<HTMLElement>('[data-active]')?.focus()
	}

	readCaret() {
		const el = this.field().nativeElement
		const start = el.selectionStart ?? 0
		const end = el.selectionEnd ?? 0
		if (start !== end || this.picked()?.end !== end) this.picked.set(null)
		this.caret.set({ start, end })
	}

	/** Writes a text in the field, with the caret after what it got. */
	write(next: { text: string; end: number }) {
		const el = this.field().nativeElement
		this.input(next.text)
		el.value = next.text
		el.setSelectionRange(next.end, next.end)
		this.caret.set({ start: next.end, end: next.end })
	}

	typed() {
		const el = this.field().nativeElement
		this.editing.set(el.matches(':focus'))
		this.picked.set(null)
		this.said.set('')
		this.input(el.value)
		this.readCaret()
	}

	choose(name: string) {
		const token = this.word()
		if (!token) return
		const el = this.field().nativeElement
		el.focus()
		this.editing.set(el.matches(':focus'))
		this.picked.set(null)
		this.write(insertReference(this.text(), token, `${name}(`))
	}

	pick(cells: CellPick | null) {
		if (!cells || !this.picking()) return
		const address = this.controller.getRangeAddress(cells)
		if (!address) return
		const next = insertReference(this.text(), this.picked() ?? this.caret(), address)
		this.write(next)
		this.picked.set({ start: next.start, end: next.end })
		this.said.set(`Picked ${address}`)
	}

	keydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault()
			this.cancel()
			this.backToCell()
			return
		}
		const key = ARROWS.find((name) => name === event.key)
		if (!key || !this.picking() || event.altKey) return
		event.preventDefault()
		this.controller.movePick(key, {
			extend: event.shiftKey,
			edge: event.ctrlKey || event.metaKey,
			// After a typed character, a pick starts again from the cell of the field.
			start: this.picked() === null,
		})
	}
}
```
