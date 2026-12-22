import { NgTemplateOutlet } from '@angular/common'
import {
	ChangeDetectionStrategy,
	Component,
	computed,
	contentChildren,
	DestroyRef,
	Directive,
	effect,
	ElementRef,
	forwardRef,
	inject,
	input,
	signal,
	TemplateRef,
	untracked,
	type InputSignal,
	type Signal,
} from '@angular/core'
import { applyGiven } from '@ui-sdk/core/renderer'
import { structureSnapshot } from '@ui-sdk-table/core'
import {
	renderReference,
	type PartAttrs,
	type ReferenceContent as Content,
	type ReferenceFactory,
	type ReferenceKind,
	type ReferenceSlots,
	type ReferenceState,
	type TableAttrsProps,
} from '@ui-sdk-table/core/reference'
import {
	TableBody,
	TableCell,
	TableCellSpacer,
	TableCol,
	TableColSpacer,
	TableEditError,
	TableEditor,
	TableFillHandle,
	TableFoot,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TablePlainRow,
	TableResizer,
	TableRoot,
	TableRow,
	TableSpacer,
} from './index.js'

/** The props of the parts, which their inputs take. A part gets those that its kind has. */
type PartProps = {
	value: string
	index: number
	size: number
	row: number
	col: number
	header?: boolean
	footer?: boolean
	colspan?: number
	rowspan?: number
	span?: number
}
const partProps: ReadonlySet<string> = new Set([
	'key',
	'value',
	'index',
	'size',
	'row',
	'col',
	'header',
	'footer',
	'colspan',
	'rowspan',
	'span',
])

type Plan = {
	kind: ReferenceKind
	props: PartAttrs
	children?: ((state: ReferenceState) => Content<Plan | View>) | undefined
}
type View = { kind: 'template'; template: TemplateRef<unknown>; context: { $implicit: unknown } }
/** What the template loops over: the plan of the core as a flat list, each item with a key. */
type Item =
	| { key: string; kind: 'text'; text: string }
	| (View & { key: string })
	| (Omit<Plan, 'props'> & { key: string; props: PartProps; attrs: PartAttrs })

const plan: ReferenceFactory<Plan | View> = (kind, props, children) => ({ kind, props, children })

function itemsOf(content: Content<Plan | View>, into: Item[] = []): Item[] {
	if (Array.isArray(content)) {
		for (const child of content) itemsOf(child, into)
	} else if (typeof content === 'string') {
		into.push({ key: `text:${into.length}`, kind: 'text', text: content })
	} else if (content?.kind === 'template') {
		into.push({ ...content, key: `template:${into.length}` })
	} else if (content) {
		const { kind, props, children } = content
		const attrs = Object.fromEntries(Object.entries(props).filter(([name]) => !partProps.has(name)))
		into.push({
			// The key holds the kind, so a part that stays keeps its element.
			key: `${kind}:${(props.key as string | undefined) ?? ''}`,
			kind,
			props: props as PartProps,
			attrs,
			children,
		})
	}
	return into
}

/**
 * Writes the attributes of the caller on an element beside those of its part:
 * a class and a style join, and a function under `on…` listens.
 */
function useAttrs(read: () => PartAttrs) {
	const el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
	let listeners = new Map<string, EventListener>()
	const listen = (attrs: PartAttrs) => {
		for (const [name, listener] of listeners) el.removeEventListener(name, listener)
		listeners = new Map()
		for (const [name, value] of Object.entries(attrs)) {
			if (typeof value !== 'function' || !/^on/i.test(name)) continue
			const event = name.slice(2).toLowerCase()
			listeners.set(event, value as EventListener)
			el.addEventListener(event, value as EventListener)
		}
	}
	effect(() => {
		const attrs = read()
		untracked(() => {
			applyGiven(el, attrs, 'reference')
			listen(attrs)
		})
	})
	inject(DestroyRef).onDestroy(() => listen({}))
}

/**
 * What stands inside one part. A component for each part and not one template
 * for the table: a new selection then runs the template of its row only. An app
 * does not use it; the compiler needs its export to check the template of `Table`.
 */
@Component({
	selector: '[uiReferenceContent]',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		NgTemplateOutlet,
		TableBody,
		TableCell,
		TableCellSpacer,
		TableCol,
		TableColSpacer,
		TableEditError,
		TableEditor,
		TableFillHandle,
		TableFoot,
		TableHead,
		TableHeaderCell,
		TableHeaderRow,
		TablePlainRow,
		TableResizer,
		TableRow,
		TableSpacer,
	],
	template: `
		@for (item of items(); track item.key) {
			@switch (item.kind) {
				@case ('cell') {
					<td
						uiTableCell
						#part="uiTableCell"
						[value]="item.props.value"
						[row]="item.props.row"
						[col]="item.props.col"
						[colspan]="item.props.colspan"
						[span]="item.props.span"
						[uiReferenceContent]="item"
						[state]="part.state"
					></td>
				}
				@case ('text') {
					<ng-container>{{ item.text }}</ng-container>
				}
				@case ('template') {
					<ng-container
						[ngTemplateOutlet]="item.template"
						[ngTemplateOutletContext]="item.context"
					/>
				}
				@case ('row') {
					<tr
						uiTableRow
						#part="uiTableRow"
						[value]="item.props.value"
						[index]="item.props.index"
						[uiReferenceContent]="item"
						[state]="part.state"
					></tr>
				}
				@case ('spacer') {
					<tr uiTableSpacer [value]="item.props.value" [size]="item.props.size"></tr>
				}
				@case ('cell-spacer') {
					<td uiTableCellSpacer [value]="item.props.value" [size]="item.props.size"></td>
				}
				@case ('header-cell') {
					<th
						uiTableHeaderCell
						#part="uiTableHeaderCell"
						[value]="item.props.value"
						[row]="item.props.row"
						[col]="item.props.col"
						[header]="item.props.header"
						[colspan]="item.props.colspan"
						[rowspan]="item.props.rowspan"
						[span]="item.props.span"
						[uiReferenceContent]="item"
						[state]="part.state"
					></th>
				}
				@case ('header-row') {
					<tr
						uiTableHeaderRow
						[value]="item.props.value"
						[index]="item.props.index"
						[uiReferenceContent]="item"
					></tr>
				}
				@case ('plain-row') {
					<tr
						uiTablePlainRow
						[index]="item.props.index"
						[footer]="item.props.footer"
						[uiReferenceContent]="item"
					></tr>
				}
				@case ('button') {
					<button type="button" [uiReferenceContent]="item"></button>
				}
				@case ('resizer') {
					<span uiTableResizer [value]="item.props.value"></span>
				}
				@case ('fill-handle') {
					<span uiTableFillHandle></span>
				}
				@case ('editor') {
					<input uiTableEditor [value]="item.props.value" />
				}
				@case ('edit-error') {
					<span uiTableEditError [value]="item.props.value" [uiReferenceContent]="item"></span>
				}
				@case ('colgroup') {
					<colgroup [uiReferenceContent]="item"></colgroup>
				}
				@case ('col') {
					<col uiTableCol [value]="item.props.value" />
				}
				@case ('col-spacer') {
					<col uiTableColSpacer [value]="item.props.value" [size]="item.props.size" />
				}
				@case ('head') {
					<thead uiTableHead [uiReferenceContent]="item"></thead>
				}
				@case ('body') {
					<tbody uiTableBody [uiReferenceContent]="item"></tbody>
				}
				@case ('foot') {
					<tfoot uiTableFoot [uiReferenceContent]="item"></tfoot>
				}
			}
		}
	`,
})
export class ReferenceContent {
	readonly uiReferenceContent = input.required<Omit<Plan, 'props'> & { attrs: PartAttrs }>()
	readonly state = input<Signal<ReferenceState>>()
	protected readonly items = computed(() =>
		itemsOf(this.uiReferenceContent().children?.(this.state()?.() ?? {})),
	)

	constructor() {
		useAttrs(() => this.uiReferenceContent().attrs)
	}
}

type Slots<Row> = ReferenceSlots<Row, unknown>
/** The places of the reference table that a template can fill, such as `col-name` or `empty`. */
export type TableSlotName = keyof Slots<unknown>
/** What `let-…` of a slot reads. */
export type TableSlotContext<Row, Name extends TableSlotName> = {
	$implicit: Parameters<NonNullable<Slots<Row>[Name]>>[0]
}

/**
 * Fills one place of the reference table: `<ng-template uiTableSlot="col-name" let-cell>`.
 * `col-{column id}` wins over `cell`, as `header-…`, `foot-…`, `edit-…` and
 * `group-total-…` win over the slot for every column.
 */
@Directive({ selector: 'ng-template[uiTableSlot]' })
export class TableSlot<Row = any, Name extends TableSlotName = TableSlotName> {
	/** Which place the template fills. */
	readonly uiTableSlot = input.required<Name>()
	/** The rows of the table. Only their type counts: it gives `let-…` the type of your rows. */
	readonly uiTableSlotRows = input<readonly Row[]>()
	readonly template = inject<TemplateRef<TableSlotContext<Row, Name>>>(TemplateRef)

	static ngTemplateContextGuard<Row, Name extends TableSlotName>(
		_directive: TableSlot<Row, Name>,
		_context: unknown,
	): _context is TableSlotContext<Row, Name> {
		return true
	}
}

/**
 * The reference table, for a `table`: it takes the inputs and outputs of
 * `uiTable` and renders every row and cell itself.
 */
@Component({
	selector: '[uiReferenceTable]',
	exportAs: 'uiReferenceTable',
	changeDetection: ChangeDetectionStrategy.OnPush,
	providers: [{ provide: TableRoot, useExisting: forwardRef(() => Table) }],
	imports: [ReferenceContent, TableBody, TableFoot, TableHead],
	template: `
		@for (item of items(); track item.key) {
			@switch (item.kind) {
				@case ('colgroup') {
					<colgroup [uiReferenceContent]="item"></colgroup>
				}
				@case ('head') {
					<thead uiTableHead [uiReferenceContent]="item"></thead>
				}
				@case ('body') {
					<tbody uiTableBody [uiReferenceContent]="item"></tbody>
				}
				@case ('foot') {
					<tfoot uiTableFoot [uiReferenceContent]="item"></tfoot>
				}
			}
		}
	`,
})
export class Table<Row = any> extends TableRoot<Row> {
	/** Attributes of a `tr`, for each row that the table renders. Pass a function that stays the same. */
	readonly rowAttrs: InputSignal<TableAttrsProps<Row>['rowAttrs']> = input()
	/** Attributes of a `th` or `td`, for each cell that the table renders. Pass a function that stays the same. */
	readonly cellAttrs: InputSignal<TableAttrsProps<Row>['cellAttrs']> = input()
	/** Attributes of the `thead`, `tbody` and `tfoot`. */
	readonly sectionAttrs: InputSignal<TableAttrsProps<Row>['sectionAttrs']> = input()

	protected readonly templates = contentChildren(TableSlot)
	readonly #structure = signal<readonly unknown[] | undefined>(undefined)
	readonly #slots = computed(() => {
		const slots: Record<string, (props: unknown) => View> = {}
		for (const slot of this.templates())
			slots[slot.uiTableSlot()] = (props) => ({
				kind: 'template',
				template: slot.template,
				context: { $implicit: props },
			})
		return slots
	})
	protected readonly items = computed(() => {
		this.#structure()
		return itemsOf(
			renderReference<Plan | View>(this.handle.api, plan, {
				slots: this.#slots() as ReferenceSlots<unknown, View>,
				rowAttrs: this.rowAttrs() as TableAttrsProps<unknown>['rowAttrs'],
				cellAttrs: this.cellAttrs() as TableAttrsProps<unknown>['cellAttrs'],
				sectionAttrs: this.sectionAttrs(),
			}),
		)
	})

	constructor() {
		super()
		effect((onCleanup) => {
			const instance = this.handle.instance
			const snapshot = structureSnapshot(instance)
			const changed = () => untracked(() => this.#structure.set(snapshot()))
			onCleanup(instance.subscribe(changed))
			changed()
		})
	}
}
