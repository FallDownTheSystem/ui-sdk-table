import { attrs, partState } from '@ui-sdk/core/renderer'
import { expect, test } from 'vite-plus/test'
import { renderReference } from './reference'
import { table, type TableOptions } from './table'
import type { ColumnDef } from './rows'

// The parts of a table ask the api for the columns and the rows many times
// in one render. Without the cache of `perState`, each ask checks every memo
// on the way, each check a read of the state: about 120 reads for each part
// (16,316 here), much of the work of a scroll frame. The ceiling keeps the cache.

const rows = Array.from({ length: 1_000 }, (_, i) => ({
	id: `p${i}`,
	name: `Name ${i}`,
	team: `T${i % 7}`,
	score: i * 1.5,
}))
const columns: ColumnDef[] = [
	{ id: 'name', header: 'Name', sortable: true, editable: false, width: 240 },
	{ id: 'team', header: 'Team', sortable: true, editable: false, width: 140 },
	{ id: 'score', header: 'Score', sortable: true, width: 120, format: 'decimal' },
]

type Node = { kind: string; props: Record<string, unknown>; children?: (state: unknown) => unknown }

test('a plan of the table and the attributes and state of its parts read the state a bounded number of times', () => {
	const options: TableOptions & { id: string } = {
		id: 'reads',
		rows,
		columns,
		rowHeight: 36,
		rowWindow: true,
		stickyHeader: true,
		editable: true,
	}
	const instance = table(options)
	const store = instance.part('root').store as { get: () => unknown }
	const plain = store.get.bind(store)
	let reads = 0
	store.get = () => {
		reads++
		return plain()
	}
	const h = (kind: string, props: Record<string, unknown>, children?: Node['children']) => ({
		kind,
		props,
		children,
	})
	let parts = 0
	const walk = (content: unknown): void => {
		if (Array.isArray(content)) return content.forEach(walk)
		if (!content || typeof content !== 'object' || !('kind' in content)) return
		const node = content as Node
		if (node.kind === 'button' || node.kind === 'colgroup') return walk(node.children?.({}))
		const { key: _key, ...props } = node.props
		const slot = (node.kind === 'header-cell' ? 'cell' : node.kind) as Parameters<
			typeof instance.part
		>[0]
		const part = instance.part(slot, props)
		parts++
		attrs(part)
		walk(node.children?.(partState(part)))
	}
	// The first render builds the rows; a frame after it is what a scroll repeats.
	walk(renderReference(instance.api, h as never))
	reads = 0
	parts = 0
	walk(renderReference(instance.api, h as never))
	expect(parts).toBe(135)
	expect(reads).toBeLessThanOrEqual(2_604)
	instance.destroy()
})
