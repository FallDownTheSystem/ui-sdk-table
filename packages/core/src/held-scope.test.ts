import { expect, test } from 'vite-plus/test'
import { table, type TableOptions } from './table'
import type { ColumnDef } from './rows'

// The owner holds a key and never passes it back in these tests: `setOptions`
// is the render of the owner, and none comes inside one turn.

type Task = { id: string; name: string; children?: Task[] }
const tasks: Task[] = [
	{
		id: 'plan',
		name: 'Plan',
		children: [{ id: 'draft', name: 'Draft', children: [{ id: 'notes', name: 'Notes' }] }],
	},
	{ id: 'ship', name: 'Ship' },
	{ id: 'test', name: 'Test' },
	{ id: 'learn', name: 'Learn' },
]
const columns: ColumnDef[] = [{ id: 'name' }]
const childrenOf = (task: unknown) => (task as Task).children

function create(options: Partial<TableOptions>) {
	const instance = table({ id: 'tasks', rows: tasks, columns, getChildren: childrenOf, ...options })
	const ids = () => instance.api.rows().map((row) => row.id)
	return { instance, api: instance.api, ids }
}

test('a part that renders at a store write inside an action shows the store, not a value the owner did not take', () => {
	const { instance, api, ids } = create({
		expanded: [],
		onExpandedChange: () => {},
		selection: 'multiple',
	})
	const shown: string[][] = []
	const stop = instance.subscribe(() => shown.push(ids()))
	api.expand('plan')
	// The table keeps `selected`, so the store changes at once and the parts render.
	api.toggleSelected('ship')
	expect(shown.length).toBeGreaterThan(0)
	for (const rows of shown) expect(rows).toEqual(['plan', 'ship', 'test', 'learn'])
	stop()
	instance.destroy()
})

test('a store write of the table itself, not a change, also renders the store', () => {
	const { instance, api, ids } = create({ expanded: [], onExpandedChange: () => {} })
	const shown: string[][] = []
	const stop = instance.subscribe(() => shown.push(ids()))
	api.expand('plan')
	// The text of the search field waits for its pause, in the store of the table.
	api.inputSearch('pl')
	expect(instance.get().searchDraft).toBe('pl')
	expect(shown.length).toBeGreaterThan(0)
	for (const rows of shown) expect(rows).toEqual(['plan', 'ship', 'test', 'learn'])
	stop()
	instance.destroy()
})

test('a listener of the owner reads the store, not a value that the owner did not take yet', () => {
	const read: string[][] = []
	const { instance, api, ids } = create({
		expanded: [],
		onExpandedChange: () => {},
		selection: 'multiple',
		onSelectedChange: () => read.push(ids()),
	})
	api.expand('plan')
	api.toggleSelected('ship')
	expect(read).toEqual([['plan', 'ship', 'test', 'learn']])
	instance.destroy()
})

test('an action that a listener of the owner runs starts from the value it was told, and the next action from its answer', () => {
	const told: (readonly string[])[] = []
	const { instance, api } = create({
		selection: 'multiple',
		selected: [],
		onSelectedChange: (value) => {
			told.push(value)
			// The owner takes at most two rows.
			const last = value.at(-1)
			if (value.length > 2 && last !== undefined) api.deselectRows([last])
		},
	})
	api.toggleSelected('plan')
	api.toggleSelected('ship')
	api.toggleSelected('test')
	expect(told.at(-1)).toEqual(['plan', 'ship'])
	api.toggleSelected('ship')
	expect(told.at(-1)).toEqual(['plan'])
	instance.destroy()
})

test('two actions from a listener of `subscribe` keep both changes', () => {
	const told: (readonly string[])[] = []
	const { instance, api } = create({
		expanded: [],
		onExpandedChange: (value) => told.push(value),
		selection: 'multiple',
	})
	let once = true
	const stop = api.subscribe((changed) => {
		if (!once || !changed.includes('selected')) return
		once = false
		api.expand('plan')
		api.expand('draft')
	})
	api.toggleSelected('ship')
	expect(told).toEqual([['plan'], ['plan', 'draft']])
	stop()
	instance.destroy()
})

test('a new filter sends the owner back to the first page from the page of now', () => {
	const told: number[] = []
	const { instance, api } = create({
		getChildren: undefined,
		page: { page: 1, pageSize: 1 },
		onPageChange: (value) => {
			if (value) told.push(value.page)
		},
	})
	api.setPage(3)
	// The table keeps the filter: the store changes at once, and the page goes back.
	api.setSearch('a')
	expect(told).toEqual([3, 1])
	instance.destroy()
})
