import type { PropsOf, SlotName, TypesOf } from '@ui-sdk/core'
import {
	createParts,
	wrappedChild,
	type Parts,
	type UiDetailedChangeEvent,
	type UiElement,
} from '@ui-sdk/web'
import { table, type TableOptions } from 'ui-sdk-table-core'

const methods = [
	'rows',
	'columns',
	'headerRows',
	'headerRowCount',
	'text',
	'sortBy',
	'toggleSort',
	'sortOf',
	'setSearch',
	'setColumnFilter',
	'setPage',
	'setPageSize',
	'setGroupBy',
	'toggleExpanded',
	'select',
	'toggleSelected',
	'isSelected',
	'clearSelection',
	'exportData',
] as const satisfies readonly (keyof TypesOf<typeof table>['api'])[]

export type TableElementApi = Pick<TypesOf<typeof table>['api'], (typeof methods)[number]>

export type TableEvents<Row = unknown> = {
	[
		K in keyof TableOptions<Row> as K extends `on${infer Name}` ? Lowercase<Name> : never
	]-?: NonNullable<TableOptions<Row>[K]> extends (
		value: infer V,
		details: infer D extends { reason: string },
	) => void
		? UiDetailedChangeEvent<V, D>
		: never
}

export type TableElement<Row = unknown> = UiElement<TableEvents<Row>> &
	Omit<TableOptions<Row>, 'controller' | `on${string}`> & { readonly api?: TableElementApi }

type PartElements = {
	[S in Exclude<SlotName<typeof table>, 'root'> as `ui-table-${S}`]: HTMLElement &
		Partial<PropsOf<typeof table, S>>
}

declare global {
	interface HTMLElementTagNameMap extends PartElements {
		'ui-table': TableElement
	}
}

// The type names its slots, so that a declaration file does not write out the
// whole type of `table` that the options of the parts hold.
export function defineTableElements(): Parts<Record<SlotName<typeof table>, unknown>> {
	return createParts(table, {
		root: {
			tag: 'ui-table',
			display: 'table',
			kinds: { controller: null },
			api: [...methods],
			defaults: { groupTotals: true, sortChildren: true },
		},
		head: { tag: 'ui-table-head', display: 'table-header-group' },
		body: { tag: 'ui-table-body', display: 'table-row-group' },
		foot: { tag: 'ui-table-foot', display: 'table-row-group' },
		col: 'ui-table-col',
		'header-row': { tag: 'ui-table-header-row', display: 'table-row' },
		'plain-row': { tag: 'ui-table-plain-row', display: 'table-row' },
		spacer: { tag: 'ui-table-spacer', display: 'table-row' },
		'col-spacer': 'ui-table-col-spacer',
		'cell-spacer': { tag: 'ui-table-cell-spacer', display: 'table-cell' },
		row: { tag: 'ui-table-row', display: 'table-row' },
		cell: { tag: 'ui-table-cell', display: 'table-cell' },
		editor: { tag: 'ui-table-editor', target: wrappedChild('input'), display: 'contents' },
		'edit-error': 'ui-table-edit-error',
		'fill-handle': 'ui-table-fill-handle',
		resizer: 'ui-table-resizer',
	})
}
