import { createComponent, Dynamic, type JSX } from '@solidjs/web'
import { usePart, usePrimitive } from '@ui-sdk/solid/primitive'
import {
	createEffect,
	createSignal,
	For,
	merge,
	omit,
	onCleanup,
	untrack,
	type Accessor,
	type Component,
} from 'solid-js'
import { structureSnapshot, table, type TableOptions } from 'ui-sdk-table-core'
import {
	referencePresentationKeys,
	renderReference,
	type ReferenceContent,
	type ReferenceFactory,
	type ReferenceKind,
	type ReferenceOptions,
	type ReferenceSlots,
	type ReferenceState,
	type TableAttrsProps,
} from 'ui-sdk-table-core/reference'
import * as parts from './index'

const elements = {
	head: parts.TableHead,
	body: parts.TableBody,
	foot: parts.TableFoot,
	col: parts.TableCol,
	'header-row': parts.TableHeaderRow,
	'plain-row': parts.TablePlainRow,
	spacer: parts.TableSpacer,
	'col-spacer': parts.TableColSpacer,
	'cell-spacer': parts.TableCellSpacer,
	row: parts.TableRow,
	cell: parts.TableCell,
	'header-cell': parts.TableHeaderCell,
	editor: parts.TableEditor,
	'edit-error': parts.TableEditError,
	'fill-handle': parts.TableFillHandle,
	resizer: parts.TableResizer,
}

const marker = Symbol('table-part')
type Item = Plan | JSX.Element
type Plan = {
	[marker]: true
	kind: ReferenceKind
	props: Record<string, unknown>
	children?: (state: ReferenceState) => ReferenceContent<Item>
}
const plan: ReferenceFactory<Item> = (kind, props, children) => ({
	[marker]: true,
	kind,
	props,
	children,
})
const isPart = (value: Item): value is Plan =>
	typeof value === 'object' && value !== null && marker in value

function flatten(value: ReferenceContent<Item>, into: Item[]): Item[] {
	if (Array.isArray(value)) {
		for (const child of value) flatten(child, into)
	} else if (value != null) into.push(value)
	return into
}

function list(read: () => ReferenceContent<Item>): JSX.Element {
	return For({
		get each() {
			return flatten(read(), [])
		},
		keyed: (item: Item) => {
			if (!isPart(item)) return typeof item === 'string' ? `text:${item}` : item
			const key = item.props.key
			return typeof key === 'string' || typeof key === 'number' ? `${item.kind}:${key}` : item.kind
		},
		children: (item: Accessor<Item>) => {
			const first = untrack(item)
			if (!isPart(first)) return first
			// The list key includes the kind. A moved part keeps its element and reads its new coordinates.
			const current = () => item() as Plan
			const attrs = omit(
				merge(() => current().props),
				'key',
			)
			if (first.kind === 'colgroup' || first.kind === 'button') {
				return createComponent(
					Dynamic as Component<Record<string, unknown>>,
					merge(attrs, {
						component: first.kind,
						get children() {
							return list(() => current().children?.({}))
						},
					}),
				)
			}
			const render = elements[first.kind] as Component<Record<string, unknown>>
			return createComponent(
				render,
				merge(attrs, {
					children: (state: ReferenceState) => list(() => current().children?.(state)),
				}),
			)
		},
	})
}

export type TableProps<Row> = Omit<parts.TableRootProps<Row>, 'children'> &
	TableAttrsProps<Row> & {
		slots?: ReferenceSlots<Row, JSX.Element>
	}

const optionNames = [
	...Object.keys(table.options ?? {}),
	'debug',
] as (keyof parts.TableRootProps<unknown>)[]

export function Table<Row>(props: TableProps<Row>) {
	const readOptions = () => {
		const options: Record<string, unknown> = {}
		for (const key of optionNames)
			if (key in props) options[key] = props[key as keyof TableProps<Row>]
		return options as TableOptions
	}
	const handle = usePrimitive(table, readOptions)
	const attrs = omit(
		props,
		'slots',
		'rowAttrs',
		'cellAttrs',
		'sectionAttrs',
		...(optionNames as (keyof TableProps<Row>)[]),
	)
	const [revision, setRevision] = createSignal(0)
	// The SDK commits new options in an effect. Read the layout after that commit.
	createEffect(
		() => referencePresentationKeys.map((key) => props[key]),
		() => {
			setRevision((n) => n + 1)
		},
	)
	const snapshot = structureSnapshot(handle.instance)
	let previous = snapshot()
	onCleanup(
		handle.instance.subscribe(() => {
			const next = snapshot()
			if (next !== previous) setRevision((n) => n + 1)
			previous = next
		}),
	)
	return usePart(
		handle,
		'root',
		undefined,
		merge(attrs, {
			get children() {
				return list(() => {
					revision()
					return renderReference(handle.api, plan, props as ReferenceOptions<Item>)
				})
			},
		}),
		'table',
	)
}
