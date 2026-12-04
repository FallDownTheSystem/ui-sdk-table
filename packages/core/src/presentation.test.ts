import { attrs, subscribe } from '@ui-sdk/core/renderer'
import { expect, test } from 'vite-plus/test'
import { structureSnapshot } from './render'
import { PRESENTATION_KEYS, table, type TableOptions } from './table'
import type { ColumnDef } from './rows'

type Person = { id: string; name: string }
const rows: Person[] = [
	{ id: 'ada', name: 'Ada' },
	{ id: 'kofi', name: 'Kofi' },
]
const columns: ColumnDef[] = [{ id: 'name' }]

function people(options: Partial<TableOptions> = {}) {
	const first: TableOptions & { id: string } = { id: 'people', rows, columns, ...options }
	const instance = table(first)
	let current = first
	const set = (next: Partial<TableOptions>) =>
		instance.setOptions((current = { ...current, ...next }))
	return { instance, set }
}

test('a part whose props stay the same hears an option that it reads', () => {
	const { instance, set } = people()
	const head = instance.part('header-row', { value: 'head', index: 0 })
	const cell = instance.part('cell', { value: 'ada|name', row: 1, col: 0 })
	let heard = 0
	const leave = [subscribe(head, () => heard++), subscribe(cell, () => heard++)]
	expect(attrs(head)['data-sticky']).toBeUndefined()
	expect(attrs(cell)['data-editable']).toBeUndefined()
	set({ stickyHeader: true, editable: true })
	expect(heard).toBe(2)
	expect(attrs(head)['data-sticky']).toBe('top')
	expect(attrs(cell)['data-editable']).toBe('')
	leave.forEach((stop) => stop())
	instance.destroy()
})

test('new rows, a new callback and the same options again count no change of the options', () => {
	const { instance, set } = people()
	const count = () => instance.get().presentation
	set({})
	set({ rows: [...rows], onSortChange: () => {} })
	set({ sort: [{ id: 'name', desc: true }] })
	expect(count()).toBe(0)
	set({ messages: { noRows: () => 'Nobody' } })
	expect(count()).toBe(1)
	instance.destroy()
})

test('a new getRowId or canGroup with the same answers is no change: the rows keep their ids and groups', () => {
	const teams = [
		{ id: 'ada', name: 'Ada', team: 'Blue' },
		{ id: 'kofi', name: 'Kofi', team: 'Blue' },
	]
	const { instance, set } = people({
		rows: teams,
		columns: [{ id: 'name' }, { id: 'team' }],
		groupBy: ['team'],
		expanded: ['group/team=Blue'],
		getRowId: (row) => (row as Person).id,
		canGroup: () => true,
	})
	const count = () => instance.get().presentation
	const shape = () => instance.api.rows().map((row) => row.id)
	const before = shape()
	expect(before).toEqual(['group/team=Blue', 'ada', 'kofi'])
	set({ getRowId: (row) => (row as Person).id, canGroup: () => true })
	expect(count()).toBe(0)
	expect(shape()).toEqual(before)
	instance.destroy()
})

test('a renderer that follows `structureSnapshot` plans again for an option that is no state, and for new rows', () => {
	const { instance, set } = people()
	const snapshot = structureSnapshot(instance)
	const first = snapshot()
	set({ onSortChange: () => {} })
	expect(snapshot()).toBe(first)
	set({ columnLetters: true })
	const lettered = snapshot()
	expect(lettered).not.toBe(first)
	set({ rows: [...rows] })
	expect(snapshot()).not.toBe(lettered)
	instance.destroy()
})

test('every option that is no state, no callback and not the rows is counted', () => {
	expect(PRESENTATION_KEYS).toEqual(
		expect.arrayContaining([
			'stickyHeader',
			'stickyFooter',
			'editable',
			'messages',
			'columnLetters',
			'columns',
			'locale',
			'resizable',
			'hasDetail',
		]),
	)
	for (const key of [
		'rows',
		'sort',
		'defaultSort',
		'onSortChange',
		'onCellEdit',
		'selected',
		'cellFormats',
		'cellFormulas',
		'cellRange',
	] as const) {
		expect(PRESENTATION_KEYS).not.toContain(key)
	}
})

test('a count that is no number is the same count again: three passes tell nothing', () => {
	const { instance, set } = people({ manualPage: true, rowCount: Number.NaN })
	const before = instance.get()
	let told = 0
	const stop = instance.api.subscribe(() => told++)
	let stored = 0
	const leave = instance.subscribe(() => stored++)
	set({})
	set({ rowCount: Number.NaN })
	set({ rowCount: Number.NaN })
	expect(instance.get().revision).toBe(before.revision)
	expect(instance.get().presentation).toBe(before.presentation)
	expect(told).toBe(0)
	expect(stored).toBe(0)
	stop()
	leave()
	instance.destroy()
})

test('an options object that the caller changes and passes again is seen', () => {
	const first: TableOptions & { id: string } = { id: 'people', rows, columns }
	const instance = table(first)
	const ids = () => instance.api.rows().map((row) => row.id)
	expect(ids()).toEqual(['ada', 'kofi'])
	first.rows = [...rows, { id: 'leo', name: 'Leo' }]
	instance.setOptions(first)
	expect(instance.get().revision).toBe(1)
	expect(ids()).toEqual(['ada', 'kofi', 'leo'])
	first.stickyHeader = true
	instance.setOptions(first)
	expect(instance.get().presentation).toBe(1)
	instance.destroy()
})

type Task = { id: string; name: string; children?: Task[] }
const tasks: Task[] = [
	{ id: 'plan', name: 'Plan', children: [{ id: 'draft', name: 'Draft' }] },
	{ id: 'ship', name: 'Ship' },
]
const childrenOf = (task: unknown) => (task as Task).children

test('a getChildren that comes after the mount makes the rows a tree, and a listener of `subscribe` hears it', () => {
	const { instance, set } = people({ rows: tasks })
	const heard: (readonly string[])[] = []
	const stop = instance.api.subscribe((changed) => heard.push(changed))
	expect(instance.api.getView().hasExpandable).toBe(false)
	set({ getChildren: childrenOf })
	expect(heard).toEqual([['revision']])
	expect(instance.api.getView().hasExpandable).toBe(true)
	expect(instance.api.rows().find((row) => row.id === 'plan')?.expandable).toBe(true)
	instance.api.expand('plan')
	expect(instance.api.rows().map((row) => row.id)).toEqual(['plan', 'draft', 'ship'])
	// Another function is another tree: the rows are built again with it.
	set({ getChildren: () => undefined })
	expect(instance.api.rows().map((row) => row.id)).toEqual(['plan', 'ship'])
	expect(heard.at(-1)).toEqual(['revision'])
	stop()
	instance.destroy()
})

test('a listener of `subscribe` hears no new option, so an owner that renders on each change and passes a new function stops', () => {
	const { instance, set } = people()
	const heard: (readonly string[])[] = []
	const stop = instance.api.subscribe((changed) => heard.push(changed))
	set({ canSelect: (person) => (person as Person).id !== 'kofi' })
	expect(instance.get().presentation).toBe(1)
	expect(heard).toEqual([])
	set({ rows: [...rows], stickyHeader: true })
	expect(heard).toEqual([['revision']])
	stop()
	instance.destroy()
})
