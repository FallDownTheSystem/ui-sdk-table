import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { createAgent } from '@ui-sdk/angular/agent'
import { providePartAttributes } from '@ui-sdk/angular/primitive'
import { table } from '@ui-sdk-table/core'
import { tableElements } from '@ui-sdk-table/core/elements'
import { expect, test } from 'vite-plus/test'
import * as adapter from '../src/index.js'
import {
	createTableController,
	TableBody,
	TableCell,
	TableCol,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableResizer,
	TableRoot,
	TableRow,
	type ColumnDef,
	type TableChange,
} from '../src/index.js'
import { mount, texts } from './mount.js'

type Person = { code: string; name: string }

@Component({
	selector: 'test-roster',
	imports: [
		TableBody,
		TableCell,
		TableCol,
		TableHead,
		TableHeaderCell,
		TableHeaderRow,
		TableResizer,
		TableRoot,
		TableRow,
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: `
		<table
			uiTable
			#table="uiTable"
			aria-label="Roster"
			resizable
			selection="multiple"
			[rows]="rows()"
			[columns]="columns"
			[getRowId]="codeOf"
			[controller]="controller"
			[stickyHeader]="on()"
			[editable]="on()"
			[(selected)]="selected"
			(beforeSelectedChange)="hear($event)"
		>
			<colgroup>
				<col uiTableCol value="name" />
			</colgroup>
			<thead uiTableHead>
				<tr uiTableHeaderRow value="head" [index]="0">
					<th uiTableHeaderCell value="h|name" [row]="0" [col]="0" header>
						<button type="button" (click)="controller.toggleSort('name', { event: $event })">
							Name
						</button>
						<span uiTableResizer value="name"></span>
					</th>
				</tr>
			</thead>
			<tbody uiTableBody>
				@for (row of table.body().rows; track row.id) {
					@if (row.node.kind === 'row') {
						<tr
							uiTableRow
							#part="uiTableRow"
							[value]="row.id"
							[index]="table.body().headerRowCount + $index"
						>
							<td
								uiTableCell
								[value]="'name:' + row.id"
								[row]="table.body().headerRowCount + $index"
								[col]="0"
							>
								{{ row.node.row.name }}{{ part.state().selected ? ' (selected)' : '' }}
							</td>
						</tr>
					}
				}
			</tbody>
		</table>
	`,
})
class Roster {
	readonly controller = createTableController()
	readonly rows = signal<Person[]>([
		{ code: 'a', name: 'Alice' },
		{ code: 'b', name: 'Ben' },
	])
	readonly columns: ColumnDef<Person>[] = [
		{ id: 'name', header: 'Name', sortable: true, width: 120, value: (person) => person.name },
	]
	readonly codeOf = (person: Person) => person.code
	readonly on = signal(false)
	readonly selected = signal<string[]>([])
	readonly heard: string[] = []

	hear(change: TableChange<string[]>) {
		this.heard.push(`${change.source}:${change.value.join(',')}`)
		if (change.value.includes('b')) change.cancel()
	}
}

test('the parts render a named native table, and new rows of the owner reach it', async () => {
	const { host, page, settle } = await mount(Roster)
	const root = host.querySelector('table[role="grid"][aria-label="Roster"]')
	expect(root?.getAttribute('aria-rowcount')).toBe('3')
	expect(host.querySelector('col')?.style.getPropertyValue('--table-column-width')).toBe('120px')
	expect(host.querySelector('thead')?.getAttribute('role')).toBe('rowgroup')
	expect(host.querySelector('th')?.getAttribute('role')).toBe('columnheader')
	expect(host.querySelector('th [role="separator"]')).not.toBeNull()
	expect(texts(host, 'tbody td[role="gridcell"]')).toEqual(['Alice', 'Ben'])
	page.rows.set([{ code: 'c', name: 'Cora' }])
	await settle()
	expect(root?.getAttribute('aria-rowcount')).toBe('2')
	expect(texts(host, 'tbody td')).toEqual(['Cora'])
})

test('a sort moves the elements of the rows, and their places in the grid follow', async () => {
	const { host, settle } = await mount(Roster)
	const alice = host.querySelector('tbody tr')
	const sort = host.querySelector<HTMLButtonElement>('th button')
	sort?.click()
	sort?.click()
	await settle()
	expect(host.querySelector('th')?.getAttribute('aria-sort')).toBe('descending')
	expect(texts(host, 'tbody td')).toEqual(['Ben', 'Alice'])
	expect(host.querySelector('tbody tr:last-child')).toBe(alice)
	expect(alice?.getAttribute('aria-rowindex')).toBe('3')
})

test('[(selected)] follows accepted changes in both directions, and cancel() refuses one', async () => {
	const { host, page, settle, unmount } = await mount(Roster)
	const agent = createAgent()
	const select = async (id: string) => {
		await agent.act({ steps: [{ ref: 'Roster', action: 'select', args: [id] }] })
		await settle()
	}
	await select('a')
	expect(page.heard).toEqual(['agent:a'])
	expect(page.selected()).toEqual(['a'])
	expect(texts(host, 'tr[aria-selected="true"]')).toEqual(['Alice (selected)'])
	await select('b')
	expect(page.heard).toEqual(['agent:a', 'agent:b'])
	expect(page.selected()).toEqual(['a'])
	expect(texts(host, 'tr[aria-selected="true"]')).toEqual(['Alice (selected)'])
	page.selected.set(['b'])
	await settle()
	expect(texts(host, 'tr[aria-selected="true"]')).toEqual(['Ben (selected)'])
	unmount()
	expect(agent.snapshot().some((item) => item.label === 'Roster' && !item.offPage)).toBe(false)
})

test('an option that the parts read reaches the parts on screen, whose inputs stay the same', async () => {
	const { host, page, settle } = await mount(Roster)
	const head = host.querySelector('thead tr')
	const cell = host.querySelector('tbody td')
	expect(head?.hasAttribute('data-sticky')).toBe(false)
	expect(cell?.hasAttribute('data-editable')).toBe(false)
	page.on.set(true)
	await settle()
	expect(head?.getAttribute('data-sticky')).toBe('top')
	expect(cell?.hasAttribute('data-editable')).toBe(true)
})

test('every option of the table is an input or an output of the root', () => {
	type Definition = { inputs: Record<string, unknown>; outputs: Record<string, unknown> }
	const { inputs, outputs } = (TableRoot as unknown as { ɵdir: Definition }).ɵdir
	const lower = (name: string) => name.charAt(0).toLowerCase() + name.slice(1)
	const missing = Object.keys(table.options ?? {}).filter((key) => {
		if (!/^on[A-Z]/.test(key)) return !(key in inputs)
		const output = lower(key.slice(2))
		if (!(output in outputs)) return true
		return key.endsWith('Change') && !(`before${key.slice(2)}` in outputs)
	})
	expect(missing).toEqual([])
})

test('every slot of the table has a part', () => {
	const pascal = (slot: string) =>
		slot.replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase())
	const missing = Object.keys(tableElements)
		.map((slot) => `Table${pascal(slot)}`)
		.filter((name) => !(name in adapter))
	expect(missing).toEqual([])
})

@Component({
	selector: 'test-themed',
	imports: [TableBody, TableCell, TableRoot, TableRow],
	providers: [
		providePartAttributes(table, (slot) => ({ class: `t-${slot}`, 'data-density': density() })),
	],
	template: `
		<table uiTable aria-label="Themed" [rows]="[{ id: 'a' }]" [columns]="[{ id: 'id' }]">
			<tbody uiTableBody>
				<tr uiTableRow value="a" [index]="1" class="mine">
					<td uiTableCell value="a|id" [row]="1" [col]="0">a</td>
				</tr>
			</tbody>
		</table>
	`,
})
class Themed {}
const density = signal('compact')

test('providePartAttributes gives each part the attributes of its slot, the root too', async () => {
	const { host, settle } = await mount(Themed)
	expect(host.querySelector('table')?.className).toBe('t-root')
	expect(host.querySelector('tbody')?.className).toBe('t-body')
	expect([...(host.querySelector('tr')?.classList ?? [])].toSorted()).toEqual(['mine', 't-row'])
	const cell = host.querySelector('td')
	expect(cell?.className).toBe('t-cell')
	expect(cell?.getAttribute('data-density')).toBe('compact')
	expect(cell?.getAttribute('role')).toBe('gridcell')
	density.set('roomy')
	await settle()
	expect(cell?.getAttribute('data-density')).toBe('roomy')
})
