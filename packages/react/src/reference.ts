'use client'

import { usePart, usePrimitive } from '@ui-sdk/react/primitive'
import {
	createElement,
	useLayoutEffect,
	useMemo,
	useReducer,
	useRef,
	useSyncExternalStore,
	type ComponentType,
	type MouseEvent,
	type ReactNode,
} from 'react'
import { table, type TableOptions } from 'ui-sdk-table-core'
import {
	referenceStructureKeys,
	referencePresentationKeys,
	renderReference,
	type ReferenceFactory,
	type ReferenceOptions,
	type ReferenceSlots,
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
	row: parts.TableRow,
	cell: parts.TableCell,
	'header-cell': parts.TableHeaderCell,
	editor: parts.TableEditor,
	'edit-error': parts.TableEditError,
	'fill-handle': parts.TableFillHandle,
	resizer: parts.TableResizer,
}

// The primitive emits HTML attribute names. React expects property names for native cell spans.
const renderCell =
	(tag: 'th' | 'td') =>
	({ colspan, rowspan, ...props }: Record<string, unknown>) =>
		createElement(tag, { ...props, colSpan: colspan, rowSpan: rowspan })
const cell = renderCell('td')
const headerCell = renderCell('th')

const element: ReferenceFactory<ReactNode> = (kind, attrs, children) => {
	const props = { key: kind, ...attrs }
	if (kind === 'button' || kind === 'colgroup') {
		const click = attrs.onClick
		return createElement(
			kind,
			typeof click === 'function'
				? {
						...props,
						onClick: (event: MouseEvent) => click(event.nativeEvent),
					}
				: props,
			children?.({}),
		)
	}
	// Each descriptor supplies the props of its named part. Children receive that part's live state.
	return createElement(elements[kind] as ComponentType<Record<string, unknown>>, {
		...props,
		render: kind === 'cell' ? cell : kind === 'header-cell' ? headerCell : undefined,
		children,
	})
}

export type TableProps<Row> = Omit<parts.TableRootProps<Row>, 'children'> &
	TableAttrsProps<Row> & {
		slots?: ReferenceSlots<Row, ReactNode>
	}

export function Table<Row>({ rowAttrs, cellAttrs, sectionAttrs, slots, ...root }: TableProps<Row>) {
	const options: Record<string, unknown> = {}
	const attrs: Record<string, unknown> = {}
	for (const [name, value] of Object.entries(root)) {
		if (Object.hasOwn(table.options ?? {}, name) || name === 'debug') options[name] = value
		else attrs[name] = value
	}
	const handle = usePrimitive(table, options as TableOptions)
	const [, refresh] = useReducer((n: number) => n + 1, 0)
	const previous = useRef(options)
	useLayoutEffect(() => {
		// Some option changes do not touch primitive state. Render their layout after the SDK commit.
		if (referencePresentationKeys.some((key) => options[key] !== previous.current[key])) refresh()
		previous.current = options
	})
	const structure = useMemo(() => {
		let last: readonly unknown[] = []
		return () => {
			const state = handle.instance.get()
			const next = referenceStructureKeys.map((key) => state[key])
			if (next.some((value, i) => value !== last[i]) || next.length !== last.length) last = next
			return last
		}
	}, [handle.instance])
	useSyncExternalStore(handle.instance.subscribe, structure, structure)
	const view = { rowAttrs, cellAttrs, sectionAttrs, slots } as ReferenceOptions<ReactNode>
	return usePart(
		handle,
		'root',
		{},
		{ ...attrs, children: () => renderReference(handle.api, element, view) },
		'table',
	)
}
