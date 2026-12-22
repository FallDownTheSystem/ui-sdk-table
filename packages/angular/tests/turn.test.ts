import { Component, signal } from '@angular/core'
import { describe, expect, test } from 'vite-plus/test'
import type {
	ColumnPinning,
	ColumnVisibility,
	ColumnWidths,
	FilterState,
	PageState,
	RowPinning,
	TableController,
} from '@ui-sdk-table/core'
import { createTableController, type ColumnDef, type SortRule } from '../src/index.js'
import { Table } from '../src/reference.js'
import { mount, texts } from './mount.js'

type Person = { id: string; name: string; team: string; score: number }

@Component({
	selector: 'test-owner',
	imports: [Table],
	template: `
		<table
			uiReferenceTable
			aria-label="People"
			selection="multiple"
			multiSort="always"
			[rows]="people"
			[columns]="columns"
			[controller]="controller"
			[(selected)]="selected"
			[(sort)]="sort"
			[(filter)]="filter"
			[(groupBy)]="groupBy"
			[(expanded)]="expanded"
			[(columnVisibility)]="columnVisibility"
			[(columnOrder)]="columnOrder"
			[(columnPinning)]="columnPinning"
			[(columnWidths)]="columnWidths"
			[(rowPinning)]="rowPinning"
			[(page)]="page"
		></table>
	`,
})
class Owner {
	readonly people: Person[] = [
		{ id: 'a', name: 'Ada', team: 'Design', score: 1 },
		{ id: 'b', name: 'Tomas', team: 'Platform', score: 2 },
		{ id: 'c', name: 'Maya', team: 'Design', score: 3 },
	]
	readonly columns: ColumnDef<Person>[] = [
		{ id: 'name', header: 'Name', sortable: true },
		{ id: 'team', header: 'Team', sortable: true },
		{ id: 'score', header: 'Score' },
	]
	readonly controller = createTableController()
	readonly selected = signal<string[]>([])
	readonly sort = signal<readonly SortRule[]>([])
	readonly filter = signal<FilterState>({})
	readonly groupBy = signal<readonly string[]>([])
	readonly expanded = signal<readonly string[]>([])
	readonly columnVisibility = signal<ColumnVisibility>({})
	readonly columnOrder = signal<readonly string[]>([])
	readonly columnPinning = signal<ColumnPinning>({})
	readonly columnWidths = signal<ColumnWidths>({})
	readonly rowPinning = signal<RowPinning>({})
	readonly page = signal<PageState | undefined>(undefined)
}

type Key = Exclude<keyof Owner, 'people' | 'columns' | 'controller'>
type Case = { key: Key; act: (controller: TableController) => void; expected: unknown }

const cases: Case[] = [
	{
		key: 'selected',
		act: (controller) => {
			controller.toggleSelected('a')
			controller.toggleSelected('b')
		},
		expected: ['a', 'b'],
	},
	{
		key: 'sort',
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
		act: (controller) => {
			controller.setColumnFilter('name', 'A')
			controller.setColumnFilter('team', 'Design')
		},
		expected: { columns: { name: 'A', team: 'Design' } },
	},
	{
		key: 'expanded',
		act: (controller) => {
			controller.setGroupBy(['team'])
			controller.expand('group/team=Design')
			controller.expand('group/team=Platform')
		},
		expected: ['group/team=Design', 'group/team=Platform'],
	},
	{
		key: 'columnVisibility',
		act: (controller) => {
			controller.toggleColumnVisibility('name')
			controller.toggleColumnVisibility('team')
		},
		expected: { name: false, team: false },
	},
	{
		key: 'columnOrder',
		act: (controller) => {
			controller.moveColumn('score', 0)
			controller.moveColumn('team', 0)
		},
		expected: ['team', 'score', 'name'],
	},
	{
		key: 'columnPinning',
		act: (controller) => {
			controller.pinColumn('name', 'start')
			controller.pinColumn('team', 'start')
		},
		expected: { start: ['name', 'team'], end: [] },
	},
	{
		key: 'columnWidths',
		act: (controller) => {
			controller.setColumnWidth('name', 100)
			controller.setColumnWidth('team', 120)
		},
		expected: { name: 100, team: 120 },
	},
	{
		key: 'rowPinning',
		act: (controller) => {
			controller.pinRow('a', 'top')
			controller.pinRow('b', 'top')
		},
		expected: { top: ['a', 'b'], bottom: [] },
	},
]

describe('two actions in one turn on keys that the owner holds', () => {
	test.each(cases)('the second change of $key starts from the first', async (item) => {
		const { page, settle } = await mount(Owner)
		item.act(page.controller)
		await settle()
		expect(page[item.key]()).toEqual(item.expected)
	})

	test('two steps to the next page', async () => {
		const { host, page, settle } = await mount(Owner)
		page.page.set({ page: 1, pageSize: 1 })
		await settle()
		page.controller.nextPage()
		page.controller.nextPage()
		await settle()
		expect(page.page()).toEqual({ page: 3, pageSize: 1 })
		expect(texts(host, 'tbody td:first-child')).toEqual(['Maya'])
	})
})

@Component({
	selector: 'test-stubborn',
	imports: [Table],
	template: `
		<table
			uiReferenceTable
			aria-label="People"
			selection="multiple"
			[rows]="[{ id: 'a' }, { id: 'b' }]"
			[columns]="[{ id: 'id' }]"
			[controller]="controller"
			[selected]="none"
			(selectedChange)="told.push($event)"
		></table>
	`,
})
class Stubborn {
	readonly controller = createTableController()
	readonly none: string[] = []
	readonly told: string[][] = []
}

test('a change that the owner does not take shows nowhere, and the next turn starts from the owner', async () => {
	const { host, page, settle } = await mount(Stubborn)
	page.controller.toggleSelected('a')
	await settle()
	expect(host.querySelector('tr[aria-selected="true"]')).toBeNull()
	page.controller.toggleSelected('b')
	expect(page.told).toEqual([['a'], ['b']])
})
