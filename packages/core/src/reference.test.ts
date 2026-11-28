import { mount } from '@ui-sdk/core/testing'
import { expect, test, vi } from 'vite-plus/test'
import {
	buildReference,
	referencePresentationKeys,
	type ReferenceChild,
	type ReferenceNode,
} from './reference'
import { table } from './table'

function node(child: ReferenceChild, kind: ReferenceNode['kind']): ReferenceNode {
	if (!child || typeof child === 'string' || Array.isArray(child) || child.kind !== kind) {
		throw new Error(`Expected a ${kind} part`)
	}
	return child
}

function first(child: ReferenceChild): ReferenceChild {
	return Array.isArray(child) ? child[0] : child
}

test('presentation options exclude controlled models and their callbacks', () => {
	expect(referencePresentationKeys).toEqual(
		expect.arrayContaining(['columnLetters', 'messages', 'resizable', 'hasDetail']),
	)
	for (const key of ['selected', 'cellFormulas', 'cellRange', 'onCellEdit', 'defaultSort']) {
		expect(referencePresentationKeys).not.toContain(key)
	}
})

test('only the cell part renders its slot, editor and fill handle', () => {
	const view = mount(
		table,
		{ rows: [{ id: 'one', name: 'Ada' }], columns: [{ id: 'name' }] },
		'<root aria-label="People"></root>',
	)
	try {
		const slot = vi.fn<(cell: { selected: boolean; text: string }) => string>(
			({ selected, text }) => (selected ? `*${text}` : text),
		)
		const parts = buildReference(view.api, { slots: { cell: slot } })
		const body = node(parts[2], 'body')
		const row = node(first(body.children?.({})), 'row')
		const cell = node(first(row.children?.({ selected: true })), 'cell')
		expect(slot).not.toHaveBeenCalled()
		expect(cell.children?.({})).toBe('*Ada')
		expect(cell.children?.({ editing: true, error: 'Required' })).toMatchObject([
			{ kind: 'editor' },
			{ kind: 'edit-error' },
		])
		expect(slot).toHaveBeenCalledTimes(1)
		expect(cell.children?.({ fillHandle: true })).toMatchObject(['*Ada', { kind: 'fill-handle' }])
	} finally {
		view.unmount()
	}
})
