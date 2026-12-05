import { mount } from '@vue/test-utils'
import { describe, expect, test } from 'vite-plus/test'
import { h, nextTick, ref } from 'vue'
import {
	createTableController,
	Table,
	type ColumnAggregates,
	type ColumnDef,
	type FootSlotProps,
	type TableController,
} from './index'

type Person = { id: string; name: string; team: string; score: number }

const people: Person[] = [
	{ id: 'a', name: 'Ada', team: 'Design', score: 1 },
	{ id: 'b', name: 'Tomas', team: 'Platform', score: 2 },
	{ id: 'c', name: 'Maya', team: 'Design', score: 3 },
]

const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'team', header: 'Team', sortable: true },
	{ id: 'score', header: 'Score', sortable: true },
]

/** A table whose owner holds the given keys through `v-model`, as an app does. */
function owned(start: Record<string, unknown>, options: Record<string, unknown> = {}) {
	const held = Object.fromEntries(Object.entries(start).map(([key, value]) => [key, ref(value)]))
	const controller = createTableController()
	const wrapper = mount(() => {
		const props: Record<string, unknown> = { rows: people, columns, controller, ...options }
		for (const [key, value] of Object.entries(held)) {
			props[key] = value.value
			props[`onUpdate:${key}`] = (next: unknown) => (value.value = next)
		}
		return h(Table<Person>, props)
	})
	const value = async (key: string) => {
		await nextTick()
		return held[key]?.value
	}
	return { controller, wrapper, value }
}

type Case = {
	key: string
	start: unknown
	options?: Record<string, unknown>
	act: (controller: TableController) => void
	read?: string
	expected: unknown
}

const cases: Case[] = [
	{
		key: 'selected',
		start: [],
		options: { selection: 'multiple' },
		act: (controller) => {
			controller.toggleSelected('a')
			controller.toggleSelected('b')
		},
		expected: ['a', 'b'],
	},
	{
		key: 'sort',
		start: [],
		options: { multiSort: 'always' },
		act: (controller) => {
			controller.toggleSort('name')
			controller.toggleSort('team')
		},
		expected: [
			{ id: 'name', desc: false },
			{ id: 'team', desc: false },
		],
	},
	{
		key: 'filter',
		start: {},
		act: (controller) => {
			controller.setColumnFilter('name', 'A')
			controller.setColumnFilter('team', 'Design')
		},
		expected: { columns: { name: 'A', team: 'Design' } },
	},
	{
		key: 'columnVisibility',
		start: {},
		act: (controller) => {
			controller.toggleColumnVisibility('name')
			controller.toggleColumnVisibility('team')
		},
		expected: { name: false, team: false },
	},
	{
		key: 'columnOrder',
		start: [],
		act: (controller) => {
			controller.moveColumn('score', 0)
			controller.moveColumn('team', 0)
		},
		expected: ['team', 'score', 'name'],
	},
	{
		key: 'columnPinning',
		start: {},
		act: (controller) => {
			controller.pinColumn('name', 'start')
			controller.pinColumn('team', 'start')
		},
		expected: { start: ['name', 'team'], end: [] },
	},
	{
		key: 'columnWidths',
		start: {},
		act: (controller) => {
			controller.setColumnWidth('name', 100)
			controller.setColumnWidth('team', 120)
		},
		expected: { name: 100, team: 120 },
	},
	{
		key: 'rowPinning',
		start: {},
		act: (controller) => {
			controller.pinRow('a', 'top')
			controller.pinRow('b', 'top')
		},
		expected: { top: ['a', 'b'], bottom: [] },
	},
	{
		key: 'page',
		start: { page: 1, pageSize: 1 },
		act: (controller) => {
			controller.nextPage()
			controller.nextPage()
		},
		expected: { page: 3, pageSize: 1 },
	},
]

describe('two actions in one turn on keys that the owner holds', () => {
	for (const { key, start, options, act, expected } of cases) {
		test(`the second change of ${key} starts from the first`, async () => {
			const { controller, value } = owned({ [key]: start }, options)
			act(controller)
			expect(await value(key)).toEqual(expected)
		})
	}

	test('an action reads a key of the state of now that another action changed', async () => {
		const grouped = owned({ groupBy: [], expanded: [] })
		grouped.controller.setGroupBy(['team'])
		grouped.controller.expand('group/team=Design')
		expect(await grouped.value('expanded')).toEqual(['group/team=Design'])

		const filtered = owned({ filter: {}, selected: [] }, { selection: 'multiple' })
		filtered.controller.setColumnFilter('team', 'Design')
		filtered.controller.selectAll()
		expect(await filtered.value('selected')).toEqual(['a', 'c'])
	})
})

test('two calls of a slot prop in one turn keep both changes', async () => {
	const chosen = ref<ColumnAggregates>({})
	const feet: Partial<Record<string, FootSlotProps<Person>>> = {}
	mount(() =>
		h(
			Table<Person>,
			{
				rows: people,
				columns: columns.map((column) => ({ ...column, aggregate: 'count' as const })),
				columnAggregates: chosen.value,
				'onUpdate:columnAggregates': (next: ColumnAggregates) => (chosen.value = next),
			},
			{
				foot: (props: FootSlotProps<Person>) => {
					feet[props.column.id] = props
					return props.text
				},
			},
		),
	)
	await nextTick()
	feet.name?.setAggregate('uniqueCount')
	feet.score?.setAggregate('sum')
	await nextTick()
	expect(chosen.value).toEqual({ name: 'uniqueCount', score: 'sum' })
})

describe('a tree whose owner holds the open rows', () => {
	type Place = { id: string; name: string; children?: Place[] }
	const places: Place[] = [
		{
			id: 'eu',
			name: 'Europe',
			children: [{ id: 'eu/de', name: 'Germany', children: [{ id: 'eu/de/ber', name: 'Berlin' }] }],
		},
	]
	const placeColumns: ColumnDef<Place>[] = [{ id: 'name', header: 'Office', sortable: true }]

	test('a row and the row under it open in one turn', async () => {
		const open = ref<readonly string[]>([])
		const controller = createTableController()
		const wrapper = mount(() =>
			h(Table<Place>, {
				rows: places,
				columns: placeColumns,
				controller,
				getChildren: (place: Place) => place.children,
				expanded: open.value,
				'onUpdate:expanded': (next: readonly string[]) => (open.value = next),
			}),
		)
		controller.expand('eu')
		controller.expand('eu/de')
		await nextTick()
		expect(open.value).toEqual(['eu', 'eu/de'])
		const rows = wrapper.findAll('tbody tr')
		expect(rows.map((row) => row.attributes('aria-expanded'))).toEqual(['true', 'true', undefined])
		expect(rows.at(2)?.text()).toBe('Berlin')
	})

	test('a scroll to a row that the owner opens in the same turn and renders next finds the row', async () => {
		const open = ref<readonly string[]>([])
		const controller = createTableController()
		const wrapper = mount(() =>
			h(Table<Place>, {
				rows: places,
				columns: placeColumns,
				controller,
				getChildren: (place: Place) => place.children,
				expanded: open.value,
				'onUpdate:expanded': (next: readonly string[]) => (open.value = next),
			}),
		)
		controller.expand('eu')
		expect(() => controller.scrollToRow('eu/de')).not.toThrow()
		await nextTick()
		expect(wrapper.findAll('tbody tr').at(1)?.text()).toContain('Germany')
	})

	test('a change that the owner does not take shows nowhere, and the next turn starts from the owner', async () => {
		const told: (readonly string[])[] = []
		const controller = createTableController()
		const wrapper = mount(() =>
			h(Table<Place>, {
				rows: places,
				columns: placeColumns,
				controller,
				getChildren: (place: Place) => place.children,
				expanded: [],
				'onUpdate:expanded': (next: readonly string[]) => told.push(next),
			}),
		)
		controller.expand('eu')
		// A key that the table keeps changes in the same turn, so the parts render again.
		controller.toggleSort('name')
		await nextTick()
		await nextTick()
		expect(wrapper.findAll('tbody tr')).toHaveLength(1)
		expect(wrapper.get('tbody tr').attributes('aria-expanded')).toBe('false')
		controller.expand('eu')
		expect(told).toEqual([['eu'], ['eu']])
	})

	test('a table that keeps the open rows itself opens both at once', async () => {
		const controller = createTableController()
		const wrapper = mount(() =>
			h(Table<Place>, {
				rows: places,
				columns: placeColumns,
				controller,
				getChildren: (place: Place) => place.children,
			}),
		)
		controller.expand('eu')
		controller.expand('eu/de')
		await nextTick()
		expect(wrapper.findAll('tbody tr')).toHaveLength(3)
	})
})
