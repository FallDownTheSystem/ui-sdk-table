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

test('an action in a listener that asks for the value of the report around it keeps the value the owner was told last', () => {
	const told: (readonly string[])[] = []
	let inside = false
	const { instance, api } = create({
		selection: 'multiple',
		selected: [],
		onSelectedChange: (value) => {
			told.push(value)
			if (inside || value.length !== 1) return
			inside = true
			// The second toggle asks for ['plan'] again, the value that the outer
			// report tells: UI SDK tells it to no one, so ['plan', 'ship'] was last.
			api.toggleSelected('ship')
			api.toggleSelected('ship')
		},
	})
	api.toggleSelected('plan')
	expect(told.at(-1)).toEqual(['plan', 'ship'])
	api.toggleSelected('test')
	expect(told.at(-1)).toEqual(['plan', 'ship', 'test'])
	instance.destroy()
})

test('a listener that throws refuses its value, and the next action starts from the one before', () => {
	const told: (readonly string[])[] = []
	const { instance, api } = create({
		selection: 'multiple',
		selected: [],
		onSelectedChange: (value) => {
			told.push(value)
			if (value.includes('ship') && value.length === 2) throw new Error('No.')
		},
	})
	api.toggleSelected('plan')
	expect(() => api.toggleSelected('ship')).toThrow('No.')
	api.toggleSelected('test')
	expect(told.at(-1)).toEqual(['plan', 'test'])
	instance.destroy()
})

test('frozen options with a listener still work', () => {
	const told: (readonly string[])[] = []
	const options = Object.freeze({
		id: 'tasks',
		rows: tasks,
		columns,
		selection: 'multiple' as const,
		selected: [] as string[],
		onSelectedChange: (value: readonly string[]) => told.push(value),
	})
	const instance = table(options)
	instance.api.toggleSelected('plan')
	expect(told).toEqual([['plan']])
	instance.destroy()
})

test('a listener that the table calls as a method of the options gets the object of the owner as `this`', () => {
	const seen: unknown[] = []
	const options: TableOptions & { id: string } = {
		id: 'tasks',
		rows: tasks,
		columns,
		editable: true,
		onCellEdit() {
			seen.push(this)
		},
	}
	const instance = table(options)
	// No check on the column: the edit is told at once.
	void instance.api.editCell('plan', 'name', 'Plan it')
	expect(seen).toHaveLength(1)
	expect(seen[0]).toBe(options)
	instance.destroy()
})

test('every pass of the same options object ends the hold, also a pass back to the value before', () => {
	const told: (readonly string[])[] = []
	const empty: string[] = []
	const options: TableOptions & { id: string } = {
		id: 'tasks',
		rows: tasks,
		columns,
		selection: 'multiple',
		selected: empty,
		onSelectedChange: (value) => told.push(value),
	}
	const instance = table(options)
	instance.api.toggleSelected('plan')
	options.selected = ['plan']
	instance.setOptions(options)
	options.selected = empty
	instance.setOptions(options)
	instance.api.toggleSelected('ship')
	expect(told.at(-1)).toEqual(['ship'])
	instance.destroy()
})

test('options that leave a held key out end its hold, and options that pass it unchanged keep it', () => {
	const told: (readonly string[])[] = []
	const empty: string[] = []
	const options: TableOptions & { id: string } = {
		id: 'tasks',
		rows: tasks,
		columns,
		selection: 'multiple',
		selected: empty,
		onSelectedChange: (value) => told.push(value),
	}
	const instance = table(options)
	instance.api.toggleSelected('plan')
	instance.setOptions({ ...options, loading: true })
	instance.api.toggleSelected('ship')
	expect(told.at(-1)).toEqual(['plan', 'ship'])
	const { selected: _gone, ...rest } = options
	instance.setOptions(rest)
	instance.api.toggleSelected('test')
	expect(instance.get().selected).toEqual(['test'])
	instance.destroy()
})

test('a listener that refuses its value and then runs an action starts that action without it', () => {
	const told: (readonly string[])[] = []
	let once = true
	const { instance, api } = create({
		selection: 'multiple',
		selected: [],
		onSelectedChange: (value, details) => {
			told.push(value)
			if (!once) return
			once = false
			details.cancel()
			api.toggleSelected('ship')
		},
	})
	api.toggleSelected('plan')
	expect(told).toEqual([['plan'], ['ship']])
	instance.destroy()
})

test('a cancel that a listener calls after its report has ended refuses nothing', () => {
	const told: (readonly string[])[] = []
	let cancel: (() => void) | undefined
	const { instance, api } = create({
		selection: 'multiple',
		selected: [],
		onSelectedChange: (value, details) => {
			told.push(value)
			cancel ??= () => details.cancel()
		},
	})
	api.toggleSelected('plan')
	cancel?.()
	api.toggleSelected('ship')
	expect(told.at(-1)).toEqual(['plan', 'ship'])
	instance.destroy()
})

test('an action that a listener queues for later in the turn starts from the value it was told', async () => {
	const told: (readonly string[])[] = []
	let once = true
	const { instance, api } = create({
		selection: 'multiple',
		selected: [],
		onSelectedChange: (value) => {
			told.push(value)
			if (!once) return
			once = false
			queueMicrotask(() => api.toggleSelected('ship'))
		},
	})
	api.toggleSelected('plan')
	await Promise.resolve()
	expect(told.at(-1)).toEqual(['plan', 'ship'])
	instance.destroy()
})

test('pages from a server stay on the page of the store when new rows come', () => {
	const told: number[] = []
	const options: TableOptions & { id: string } = {
		id: 'tasks',
		rows: tasks,
		columns,
		manualPage: true,
		rowCount: 10,
		page: { page: 1, pageSize: 10 },
		onPageChange: (value) => {
			if (value) told.push(value.page)
		},
	}
	const instance = table(options)
	instance.api.setPageSize(1)
	instance.api.setPage(5)
	instance.setOptions({ ...options, rows: [...tasks] })
	expect(told.at(-1)).toBe(5)
	instance.destroy()
})

test('new rows count the pages in the page size of now', () => {
	const told: { page: number; pageSize: number }[] = []
	const options: TableOptions & { id: string } = {
		id: 'tasks',
		rows: tasks,
		columns,
		page: { page: 1, pageSize: 10 },
		onPageChange: (value) => {
			if (value) told.push(value)
		},
	}
	const instance = table(options)
	instance.api.setPageSize(1)
	instance.api.setPage(3)
	instance.setOptions({ ...options, rows: [...tasks] })
	expect(told.at(-1)).toEqual({ page: 3, pageSize: 1 })
	instance.destroy()
})

test('a table that goes before the end of the turn tells no end of a pick', async () => {
	const told: unknown[] = []
	const options: TableOptions & { id: string } = {
		id: 'tasks',
		rows: tasks,
		columns,
		pickCells: true,
		pickedCells: null,
		onPickedCellsChange: (value) => told.push(value),
	}
	const instance = table(options)
	const pick = { anchor: { row: 1, col: 0 }, end: { row: 1, col: 0 }, columns: false }
	instance.setOptions({ ...options, pickCells: false, pickedCells: pick })
	instance.destroy()
	await Promise.resolve()
	expect(told).toEqual([])
})

test('an owner that changes its options object and passes the same object again ends the hold', () => {
	const told: (readonly string[])[] = []
	const options: TableOptions & { id: string } = {
		id: 'tasks',
		rows: tasks,
		columns,
		selection: 'multiple',
		selected: [],
		onSelectedChange: (value) => told.push(value),
	}
	const instance = table(options)
	instance.api.toggleSelected('plan')
	instance.api.toggleSelected('ship')
	options.selected = ['test']
	instance.setOptions(options)
	instance.api.toggleSelected('ship')
	expect(told.at(-1)).toEqual(['test', 'ship'])
	instance.destroy()
})

test('new rows count the pages of the list on the screen, not of a filter that the owner did not take', () => {
	const told: number[] = []
	const options: TableOptions & { id: string } = {
		id: 'tasks',
		rows: tasks,
		columns,
		page: { page: 2, pageSize: 1 },
		onPageChange: (value) => {
			if (value) told.push(value.page)
		},
		filter: { search: '' },
		onFilterChange: () => {},
	}
	const instance = table(options)
	// A search that finds nothing; the owner never passes it back.
	instance.api.setSearch('nothing at all')
	instance.setOptions({ ...options, rows: [...tasks] })
	expect(told).toEqual([])
	instance.destroy()
})

test('options that turn the pick mode off and bring a pick in one render still end the pick', async () => {
	const told: unknown[] = []
	const options: TableOptions & { id: string } = {
		id: 'tasks',
		rows: tasks,
		columns,
		pickCells: true,
		pickedCells: null,
		onPickedCellsChange: (value) => told.push(value),
	}
	const instance = table(options)
	const pick = { anchor: { row: 1, col: 0 }, end: { row: 1, col: 0 }, columns: false }
	instance.setOptions({ ...options, pickCells: false, pickedCells: pick })
	await Promise.resolve()
	expect(told).toEqual([null])
	instance.destroy()
})

test('Space on a row after an action in the same turn keeps both changes', () => {
	const told: (readonly string[])[] = []
	const { instance, api } = create({
		getChildren: undefined,
		selection: 'multiple',
		selected: [],
		onSelectedChange: (value) => told.push(value),
	})
	api.select('plan')
	api.pressSelect('ship', new KeyboardEvent('keydown', { key: ' ' }))
	expect(told.at(-1)).toEqual(['plan', 'ship'])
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
