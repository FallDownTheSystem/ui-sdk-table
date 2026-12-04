import { usePart, usePrimitive, type PrimitiveHandle } from '@ui-sdk/vue/primitive'
import { tableArrived } from './controller'
import {
	table as tablePrimitive,
	type CellEdit,
	type CellFormats,
	type CellFormulas,
	type CellPick,
	type CellRange,
	type ColumnAggregates,
	type ColumnPinning,
	type ColumnVisibility,
	type ColumnWidths,
	type FilterState,
	type PageState,
	type RowPinning,
	type SortRule,
	type TableChangeDetails,
	type TableCommitDetails,
	type TableController,
	type TableEditDetails,
	type TableLoadMoreDetails,
	type TableOptions,
	structureSnapshot,
} from 'ui-sdk-table-core'
import {
	Comment,
	defineComponent,
	h,
	onBeforeUnmount,
	onMounted,
	shallowRef,
	Text,
	type ComponentObjectPropsOptions,
	type PropType,
	type PublicProps,
	type SetupContext,
	type TableHTMLAttributes,
	type VNode,
	type VNodeChild,
} from 'vue'
import {
	referencePresentationKeys,
	renderReference,
	type ReferenceFactory,
	type ReferenceKind,
	type ReferenceSlots,
	type ReferenceState,
	type TableAttrsProps,
} from 'ui-sdk-table-core/reference'
export type {
	CellAttrsContext,
	CellSlotProps,
	DetailSlotProps,
	EditorSlotProps,
	FootSlotProps,
	GroupSlotProps,
	GroupTotalSlotProps,
	HeaderSlotProps,
	LetterSlotProps,
	PartAttrs,
	RowAttrsContext,
	RowHeaderSlotProps,
	TableAttrsProps,
} from 'ui-sdk-table-core/reference'

/**
 * What a slot rendered, or `undefined` when that is nothing a person can
 * see. A slot whose `v-if` is false still gives a list, with a comment in it.
 */
function shown(content: VNodeChild): VNodeChild | undefined {
	const visible = (item: VNodeChild): boolean => {
		if (item === null || item === undefined || typeof item === 'boolean') return false
		if (Array.isArray(item)) return item.some(visible)
		if (typeof item !== 'object') return String(item).trim() !== ''
		const node: VNode = item
		if (node.type === Comment) return false
		// The text of a text node is a string. Any other node shows something.
		return node.type !== Text || typeof node.children !== 'string' || node.children.trim() !== ''
	}
	return visible(content) ? content : undefined
}
import {
	TableBody,
	TableCell,
	TableCol,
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
	TableColSpacer,
	TableCellSpacer,
} from './parts'

type Handle = PrimitiveHandle<typeof tablePrimitive>

const MODELS = [
	'sort',
	'filter',
	'groupBy',
	'page',
	'expanded',
	'selected',
	'columnVisibility',
	'columnOrder',
	'columnWidths',
	'columnPinning',
	'rowPinning',
	'columnAggregates',
	'cellFormats',
	'cellFormulas',
	'cellRange',
	'pickedCells',
] as const
type Model = (typeof MODELS)[number]

const OPTIONS = [
	'rows',
	'columns',
	'getRowId',
	'getChildren',
	'locale',
	'searchMode',
	'fuzzyThreshold',
	'sortChildren',
	'canGroup',
	'selection',
	'canSelect',
	'resizable',
	'reorderable',
	'columnMinWidth',
	'columnMaxWidth',
	'messages',
	'controller',
	'multiSort',
	'alwaysSorted',
	'searchDebounce',
	'groupTotals',
	'totals',
	'rowWindow',
	'rowHeight',
	'estimatedRowHeight',
	'overscan',
	'columnWindow',
	'stickyHeader',
	'stickyFooter',
	'hasDetail',
	'sheet',
	'history',
	'fillHandle',
	'editable',
	'entry',
	'cellSelection',
	'columnLetters',
	'pickCells',
	'manualSort',
	'manualFilter',
	'facets',
	'manualPage',
	'rowCount',
	'loading',
	'hasMore',
	...MODELS,
	'defaultSort',
	'defaultFilter',
	'defaultGroupBy',
	'defaultPage',
	'defaultExpanded',
	'defaultSelected',
	'defaultColumnVisibility',
	'defaultColumnOrder',
	'defaultColumnWidths',
	'defaultColumnPinning',
	'defaultRowPinning',
	'defaultColumnAggregates',
	'defaultCellFormats',
	'formulas',
	'defaultCellFormulas',
	'formatColors',
	'defaultCellRange',
	'defaultPickedCells',
] as const

// Vue must know which options are booleans, or the short form `<Table
// resizable>` passes an empty text, which reads as false.
const BOOLEANS: readonly string[] = [
	'sortChildren',
	'alwaysSorted',
	'groupTotals',
	'resizable',
	'reorderable',
	'rowWindow',
	'columnWindow',
	'stickyHeader',
	'stickyFooter',
	'sheet',
	'editable',
	'entry',
	'cellSelection',
	'columnLetters',
	'pickCells',
	'manualSort',
	'manualFilter',
	'manualPage',
	'loading',
	'hasMore',
]

const ATTRS = ['rowAttrs', 'cellAttrs', 'sectionAttrs'] as const

// An option that takes `true` or another value. Without `Boolean` in its
// type, the short form `<Table history>` passes an empty text.
const MIXED: Readonly<Record<string, unknown[]>> = {
	history: [Boolean, Object],
	fillHandle: [Boolean, String],
}

export type TableProps<Row> = Omit<TableOptions<Row>, `on${string}`> & TableAttrsProps<Row>

const PROPS = Object.fromEntries(
	[...OPTIONS, ...ATTRS].map((name) => [
		name,
		BOOLEANS.includes(name)
			? { type: Boolean, default: undefined }
			: name in MIXED
				? { type: MIXED[name], default: undefined }
				: null,
	]),
) as ComponentObjectPropsOptions<TableProps<unknown>>

export type TableEmits = {
	'update:sort': (value: readonly SortRule[]) => void
	'update:filter': (value: FilterState) => void
	'update:groupBy': (value: readonly string[]) => void
	'update:page': (value: PageState | undefined) => void
	'update:expanded': (value: readonly string[]) => void
	'update:selected': (value: string[]) => void
	'update:columnVisibility': (value: ColumnVisibility) => void
	'update:columnOrder': (value: readonly string[]) => void
	'update:columnWidths': (value: ColumnWidths) => void
	'update:columnPinning': (value: ColumnPinning) => void
	'update:rowPinning': (value: RowPinning) => void
	'update:columnAggregates': (value: ColumnAggregates) => void
	'update:cellFormats': (value: CellFormats) => void
	'update:cellFormulas': (value: CellFormulas) => void
	'update:cellRange': (value: CellRange | null) => void
	'update:pickedCells': (value: CellPick | null) => void
	sortChange: (value: readonly SortRule[], details: TableChangeDetails) => void
	filterChange: (value: FilterState, details: TableChangeDetails) => void
	groupByChange: (value: readonly string[], details: TableChangeDetails) => void
	pageChange: (value: PageState | undefined, details: TableChangeDetails) => void
	expandedChange: (value: readonly string[], details: TableChangeDetails) => void
	selectedChange: (value: string[], details: TableChangeDetails) => void
	columnVisibilityChange: (value: ColumnVisibility, details: TableChangeDetails) => void
	columnOrderChange: (value: readonly string[], details: TableChangeDetails) => void
	columnWidthsChange: (value: ColumnWidths, details: TableChangeDetails) => void
	columnWidthsCommit: (value: ColumnWidths, details: TableCommitDetails) => void
	columnPinningChange: (value: ColumnPinning, details: TableChangeDetails) => void
	rowPinningChange: (value: RowPinning, details: TableChangeDetails) => void
	columnAggregatesChange: (value: ColumnAggregates, details: TableChangeDetails) => void
	cellFormatsChange: (value: CellFormats, details: TableChangeDetails) => void
	cellFormulasChange: (value: CellFormulas, details: TableChangeDetails) => void
	cellRangeChange: (value: CellRange | null, details: TableChangeDetails) => void
	cellRangeCommit: (value: CellRange | null, details: TableCommitDetails) => void
	pickedCellsChange: (value: CellPick | null, details: TableChangeDetails) => void
	pickedCellsCommit: (value: CellPick, details: TableCommitDetails) => void
	/** Cells got new values. Put them into the rows; `details.cancel()` refuses them. */
	cellEdit: (edits: readonly CellEdit<any>[], details: TableEditDetails) => void
	loadMore: (details: TableLoadMoreDetails) => void
}

export type TableSlots<Row> = ReferenceSlots<Row, VNodeChild>
const partComponents = {
	head: TableHead,
	body: TableBody,
	foot: TableFoot,
	row: TableRow,
	cell: TableCell,
	'header-row': TableHeaderRow,
	'header-cell': TableHeaderCell,
	'plain-row': TablePlainRow,
	spacer: TableSpacer,
	'col-spacer': TableColSpacer,
	'cell-spacer': TableCellSpacer,
	col: TableCol,
	editor: TableEditor,
	'edit-error': TableEditError,
	'fill-handle': TableFillHandle,
	resizer: TableResizer,
} satisfies Record<Exclude<ReferenceKind, 'button' | 'colgroup'>, unknown>
const renderPart: ReferenceFactory<VNodeChild> = (kind, props, children) => {
	if (kind === 'button' || kind === 'colgroup')
		return h(kind, props, children ? [children({})] : undefined)
	return h(
		partComponents[kind],
		props,
		children ? { default: ({ state }: { state: ReferenceState }) => children(state) } : undefined,
	)
}
// `usePart` gives the render function of a component, so the root element needs a component of its own.
const RootPart = defineComponent({
	name: 'TableRootPart',
	inheritAttrs: false,
	props: { handle: { type: Object as PropType<Handle>, required: true } },
	setup: (props) => usePart(props.handle, 'root', undefined, undefined, 'table'),
})

const TableImpl = defineComponent(
	(props: TableProps<unknown>, context: SetupContext) => {
		const { emit, attrs } = context
		const slots = context.slots as TableSlots<unknown>

		function report(key: Model) {
			return (value: unknown, details: TableChangeDetails) => {
				const send = emit as (name: string, ...args: unknown[]) => void
				send(`${key}Change`, value, details)
				// A listener can refuse the change. Then `v-model` must not take the value.
				if (!details.canceled) send(`update:${key}`, value)
			}
		}

		const callbacks = {
			onSortChange: report('sort'),
			onFilterChange: report('filter'),
			onGroupByChange: report('groupBy'),
			onPageChange: report('page'),
			onExpandedChange: report('expanded'),
			onSelectedChange: report('selected'),
			onColumnVisibilityChange: report('columnVisibility'),
			onColumnOrderChange: report('columnOrder'),
			onColumnWidthsChange: report('columnWidths'),
			onColumnPinningChange: report('columnPinning'),
			onRowPinningChange: report('rowPinning'),
			onColumnAggregatesChange: report('columnAggregates'),
			onCellFormatsChange: report('cellFormats'),
			onCellFormulasChange: report('cellFormulas'),
			onCellRangeChange: report('cellRange'),
			onPickedCellsChange: report('pickedCells'),
			onPickedCellsCommit: (value: CellPick, details: TableCommitDetails) =>
				(emit as (name: string, ...args: unknown[]) => void)('pickedCellsCommit', value, details),
			onCellRangeCommit: (value: CellRange | null, details: TableCommitDetails) =>
				(emit as (name: string, ...args: unknown[]) => void)('cellRangeCommit', value, details),
			onCellEdit: (edits: readonly CellEdit[], details: TableEditDetails) =>
				(emit as (name: string, ...args: unknown[]) => void)('cellEdit', edits, details),
			onColumnWidthsCommit: (value: ColumnWidths, details: TableCommitDetails) =>
				(emit as (name: string, ...args: unknown[]) => void)('columnWidthsCommit', value, details),
			onLoadMore: (details: TableLoadMoreDetails) =>
				(emit as (name: string, ...args: unknown[]) => void)('loadMore', details),
		}

		const handle = usePrimitive(tablePrimitive, () => {
			// The primitive gets its own options only: the attribute props are for this component.
			const options: Record<string, unknown> = { ...callbacks }
			for (const name of OPTIONS) options[name] = props[name]
			return options as TableOptions
		}) as Handle
		const api = handle.api

		context.expose({ api } satisfies { api: TableController })

		// A listener that was given to the controller before this table existed starts now.
		onMounted(() => tableArrived(props.controller))

		// The rows and the columns come from the api, and the api is not reactive.
		// So this ref holds the snapshot of the keys that decide which rows and
		// columns there are, a new array only when one changed, and the render reads it. A
		// read of `handle.state` would render every row again for each row that
		// is selected and for each step of a resize: it follows the state as a whole.
		const snapshot = structureSnapshot(handle.instance)
		const structure = shallowRef(snapshot())
		onBeforeUnmount(handle.instance.subscribe(() => (structure.value = snapshot())))
		return () => {
			// Messages and other options can change what a part shows without a state change.
			for (const name of referencePresentationKeys) void props[name]
			const { rowAttrs, cellAttrs, sectionAttrs } = props
			void structure.value
			// A new function at each render: the root part then renders its content again.
			return h(RootPart, { handle, ...attrs }, () =>
				renderReference(api, renderPart, { rowAttrs, cellAttrs, sectionAttrs, slots, shown }),
			)
		}
	},
	{ name: 'Table', inheritAttrs: false, props: PROPS },
)

type TableListeners = {
	[Name in keyof TableEmits as `on${Capitalize<Name>}`]?: TableEmits[Name]
}

export type TableInstance<Row> = {
	$props: TableProps<Row> & TableListeners & PublicProps & TableHTMLAttributes
	$slots: Readonly<TableSlots<Row>>
	$emit: <Name extends keyof TableEmits>(name: Name, ...args: Parameters<TableEmits[Name]>) => void
	/** The methods of the table, the same as on a controller. */
	api: TableController
}

/**
 * A table without styles. It renders `table`, `thead`, `tbody`, `tr`, `th`
 * and `td` elements with the grid roles, keyboard navigation and state of the
 * table primitive. Each cell is a slot, and each state has a `v-model`.
 *
 * The component is generic in the row type. Vue cannot state that for a
 * component with dynamic slot names, so the type is given here by hand.
 */
export const Table = TableImpl as unknown as new <Row>(
	props: TableInstance<Row>['$props'],
) => TableInstance<Row>
