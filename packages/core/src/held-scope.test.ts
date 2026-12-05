import { observe } from '@ui-sdk/core/observe'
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

test('a read for the caller after its own action is the state of now, and a listener of `subscribe` reads the store', async () => {
	const seen: unknown[] = []
	const { instance, api } = create({
		getChildren: undefined,
		sheet: true,
		cellFormats: {},
		onCellFormatsChange: () => {},
	})
	api.selectCells({ rowId: 'plan', columnId: 'name' })
	const stop = api.subscribe(() => seen.push(api.getCellFormat('plan', 'name')))
	// The owner never passes the format back.
	api.toggleCellFormat('bold')
	expect(api.getCellFormat('plan', 'name')).toEqual({ bold: true })
	api.selectCells({ rowId: 'ship', columnId: 'name' })
	expect(seen.length).toBeGreaterThan(0)
	for (const format of seen) expect(format).toEqual({})
	await Promise.resolve()
	expect(api.getCellFormat('plan', 'name')).toEqual({})
	stop()
	instance.destroy()
})

test('a rule of the owner and a listener of `observe` read the store, not a value that the owner did not take', () => {
	const ruled: string[][] = []
	const observed: string[][] = []
	let ids = (): string[] => []
	const stop = observe(() => observed.push(ids()))
	const made = create({
		expanded: [],
		onExpandedChange: () => {},
		selection: 'multiple',
		canSelect: () => {
			ruled.push(ids())
			return true
		},
	})
	ids = made.ids
	made.api.expand('plan')
	made.api.toggleSelected('ship')
	stop()
	expect(observed.length).toBeGreaterThan(0)
	expect(ruled.length).toBeGreaterThan(0)
	for (const rows of [...observed, ...ruled])
		expect(rows).toEqual(['plan', 'ship', 'test', 'learn'])
	made.instance.destroy()
})

test('an action in `onCellEdit` starts from the values of the report', () => {
	const previous: unknown[] = []
	let once = true
	const { instance, api } = create({
		getChildren: undefined,
		editable: true,
		onCellEdit: (edits) => {
			previous.push(edits[0]?.previous)
			if (!once) return
			once = false
			void api.editCell('plan', 'name', 'Plan C')
		},
	})
	void api.editCell('plan', 'name', 'Plan B')
	expect(previous).toEqual(['Plan', 'Plan B'])
	instance.destroy()
})

test('a step that a listener records comes after the step of the report, and an undo takes it back first', () => {
	const told: unknown[] = []
	let once = true
	const { instance, api } = create({
		getChildren: undefined,
		sheet: true,
		cellFormats: {},
		onCellFormatsChange: (value) => {
			told.push(value)
			if (!once) return
			once = false
			api.formatCells({ italic: true }, { from: { rowId: 'ship', columnId: 'name' } })
		},
	})
	api.formatCells({ bold: true }, { from: { rowId: 'plan', columnId: 'name' } })
	api.undo()
	expect(told.at(-1)).toEqual({ cells: { plan: { name: { bold: true } } } })
	instance.destroy()
})

test('an `observe` listener that gives the owner a listener and runs an action starts from the value of the report', () => {
	const told: (readonly string[])[] = []
	const options: TableOptions & { id: string } = {
		id: 'tasks',
		rows: tasks,
		columns,
		getChildren: childrenOf,
		// The owner holds the key without a listener.
		expanded: [],
	}
	let instance: ReturnType<typeof table> | undefined
	let once = true
	const stop = observe(() => {
		if (!once || !instance) return
		once = false
		instance.setOptions({ ...options, onExpandedChange: (value) => told.push(value) })
		instance.api.expand('draft')
	})
	instance = table(options)
	instance.api.expand('plan')
	stop()
	expect(told).toEqual([['plan', 'draft']])
	instance.destroy()
})

test('a cancel that an `observe` listener calls after the listener of the owner returned refuses nothing', () => {
	const told: (readonly string[])[] = []
	let cancel: (() => void) | undefined
	let ids = (): string[] => []
	const stop = observe(() => {
		cancel?.()
		ids()
	})
	const made = create({
		expanded: [],
		onExpandedChange: (value, details) => {
			told.push(value)
			cancel ??= () => details.cancel()
		},
	})
	ids = made.ids
	made.api.expand('plan')
	stop()
	made.api.expand('draft')
	expect(told.at(-1)).toEqual(['plan', 'draft'])
	made.instance.destroy()
})

// A place in the grid is of the screen. In these tests the owner holds the
// open rows or the sort and never passes them back: the screen keeps its rows.

test('an action that names a row finds its place on the screen, and the rows between places there', () => {
	const formats: unknown[] = []
	const { instance, api } = create({
		expanded: [],
		onExpandedChange: () => {},
		editable: true,
		cellFormats: {},
		onCellFormatsChange: (value) => formats.push(value),
	})
	api.expand('plan')
	api.startEdit('ship', 'name')
	// The header row is row 0; `plan` shows without its child row.
	expect(instance.get().active).toEqual({ row: 2, col: 0 })
	api.formatCells(
		{ bold: true },
		{ from: { rowId: 'ship', columnId: 'name' }, to: { rowId: 'test', columnId: 'name' } },
	)
	expect(formats.at(-1)).toEqual({
		cells: { ship: { name: { bold: true } }, test: { name: { bold: true } } },
	})
	instance.destroy()
})

type Tree = { id: string; name: string }
const trees: Tree[] = [
	{ id: 'a', name: 'Cedar' },
	{ id: 'b', name: 'Birch' },
	{ id: 'c', name: 'Aspen' },
]

function sorted() {
	const reports: string[][] = []
	const instance = table({
		id: 'trees',
		rows: trees,
		columns: [{ id: 'name', sortable: true }],
		sheet: true,
		sort: [],
		onSortChange: () => {},
		onCellEdit: (edits) => reports.push(edits.map((edit) => edit.rowId)),
	})
	return { instance, api: instance.api, reports }
}

test('a paste, a clear and a cut after a sort in the same turn write the rows of the selected places on the screen', () => {
	const { instance, api, reports } = sorted()
	api.selectCells({ rowId: 'a', columnId: 'name' })
	// The new order would put `c` first.
	api.toggleSort('name')
	void api.pasteCells('Oak')
	void api.cutCells()
	void api.pasteCells('Oak')
	void api.clearCells()
	expect(reports).toEqual([['a'], ['a'], ['a'], ['a']])
	api.startEdit('b', 'name')
	expect(instance.get().active).toEqual({ row: 2, col: 0 })
	instance.destroy()
})

test('an action from a listener of `subscribe` reads the places of the screen too', () => {
	const { instance, api, reports } = sorted()
	let once = true
	const stop = api.subscribe(() => {
		if (!once) return
		once = false
		api.toggleSort('name')
		void api.pasteCells('Oak')
	})
	api.selectCells({ rowId: 'a', columnId: 'name' })
	stop()
	expect(reports).toEqual([['a']])
	instance.destroy()
})

test('a row that the screen does not show yet has the place that the rows of now give it', () => {
	const { instance, api } = create({ expanded: [], onExpandedChange: () => {}, editable: true })
	api.expand('plan')
	// An owner that took the open row shows `draft` at its next render.
	expect(() => api.scrollToRow('draft')).not.toThrow()
	api.startEdit('draft', 'name')
	expect(instance.get().active).toEqual({ row: 2, col: 0 })
	instance.destroy()
})
