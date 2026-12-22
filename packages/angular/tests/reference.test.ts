import { Component, signal } from '@angular/core'
import { createAgent } from '@ui-sdk/angular/agent'
import { applyEdits, type CellFormats } from '@ui-sdk-table/core'
import type { CellAttrsContext } from '@ui-sdk-table/core/reference'
import { expect, test } from 'vite-plus/test'
import { createTableController, type ColumnDef, type TableCellEdit } from '../src/index.js'
import { Table, TableSlot } from '../src/reference.js'
import { mount, texts } from './mount.js'

type Person = { id: string; name: string; score: number }
const people: Person[] = [
	{ id: 'lin', name: 'Lin', score: 3 },
	{ id: 'ada', name: 'Ada', score: 2 },
]
const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'score', aggregate: 'sum' },
]

@Component({
	selector: 'test-groups',
	imports: [Table, TableSlot],
	template: `
		<table
			uiReferenceTable
			aria-label="Scores"
			columnLetters
			resizable
			[rows]="people"
			[columns]="columns"
			[groupBy]="['name']"
			[sectionAttrs]="{ foot: { 'data-report': 'totals' } }"
		>
			<ng-template uiTableSlot="group-total-score" let-total><b>{{ total.text }}</b></ng-template>
		</table>
	`,
})
class Groups {
	readonly people = people
	readonly columns = columns
}

test('renders the groups, the column letters and the totals of a slot', async () => {
	const { host } = await mount(Groups)
	expect(host.querySelectorAll('colgroup col')).toHaveLength(2)
	expect(host.querySelector('thead tr[data-kind="letters"]')?.textContent).toBe('AB')
	expect(host.querySelectorAll('tbody [data-kind="group-label"] button')).toHaveLength(2)
	expect(host.querySelector('tbody [data-kind="group-total"] b')?.textContent).toBe('3')
	expect(host.querySelector('tfoot[data-report="totals"] tr')?.textContent).toBe('5')
})

@Component({
	selector: 'test-empty',
	imports: [Table],
	template: `
		<table
			uiReferenceTable
			aria-label="Scores"
			[rows]="[]"
			[columns]="columns"
			[columnLetters]="letters()"
			[messages]="messages()"
		></table>
	`,
})
class Empty {
	readonly columns = columns
	readonly letters = signal(false)
	readonly messages = signal<{ noRows: () => string }>({ noRows: () => 'Nothing yet' })
}

test('changes the layout and the empty text when options change without new rows', async () => {
	const { host, page, settle } = await mount(Empty)
	expect(texts(host, 'tbody')).toEqual(['Nothing yet'])
	page.messages.set({ noRows: () => 'No scores' })
	page.letters.set(true)
	await settle()
	expect(texts(host, 'tbody')).toEqual(['No scores'])
	expect(host.querySelector('thead tr[data-kind="letters"]')?.textContent).toBe('AB')
})

@Component({
	selector: 'test-people',
	imports: [Table, TableSlot],
	template: `
		<table
			uiReferenceTable
			aria-label="People"
			selection="multiple"
			[editable]="editable()"
			[stickyHeader]="editable()"
			[rows]="rows()"
			[columns]="columns"
			[controller]="controller"
			[cellAttrs]="cellAttrs"
			[(selected)]="selected"
			[(cellFormats)]="formats"
			(cellEdit)="save($event)"
		>
			<ng-template uiTableSlot="col-name" [uiTableSlotRows]="rows()" let-cell
				><b>{{ cell.row.name.toUpperCase() }}{{ cell.selected ? '*' : '' }}</b></ng-template
			>
		</table>
	`,
})
class People {
	readonly controller = createTableController()
	readonly columns = columns
	readonly rows = signal(people)
	readonly editable = signal(true)
	readonly selected = signal<string[]>([])
	readonly formats = signal<CellFormats>({})
	readonly pressed: string[] = []
	refuse = false
	readonly cellAttrs = (cell: CellAttrsContext<Person>) => ({
		class: `is-${cell.kind}`,
		role: 'button',
		onClick: () => this.pressed.push(cell.kind),
	})

	save(edit: TableCellEdit<Person>) {
		if (this.refuse) edit.cancel()
		else this.rows.update((rows) => applyEdits(rows, edit.value))
	}
}

test('parts keep their elements through a sort, a selection and an edit of the owner', async () => {
	const { host, page, settle, unmount } = await mount(People)
	const agent = createAgent()
	const lin = host.querySelector('tbody tr')
	const nameCell = lin?.querySelector('td')
	host.querySelector<HTMLButtonElement>('th button')?.click()
	await settle()
	expect(texts(host, 'tbody b')).toEqual(['ADA', 'LIN'])
	expect(host.querySelector('tbody tr:last-child')).toBe(lin)
	await agent.act({ steps: [{ ref: 'People', action: 'select', args: ['lin'] }] })
	await settle()
	expect(lin?.querySelector('b')?.textContent).toBe('LIN*')
	expect(lin?.getAttribute('aria-selected')).toBe('true')
	expect(lin?.querySelector('td')).toBe(nameCell)

	const edit = async (text: string) => {
		page.controller.startEdit('lin', 'name')
		await settle()
		const input = lin?.querySelector('input')
		if (!input) throw new Error('Missing editor')
		expect(input.value).toBe(page.rows().find((row) => row.id === 'lin')?.name)
		input.value = text
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
		await settle()
	}
	await edit('Meg')
	expect(lin?.querySelector('b')?.textContent).toBe('MEG*')
	page.refuse = true
	await edit('Sam')
	expect(page.rows().map((row) => row.name)).toEqual(['Meg', 'Ada'])
	unmount()
	expect(agent.snapshot().some((item) => item.label === 'People' && !item.offPage)).toBe(false)
})

test('the attributes of the caller join those of the table, which keeps its own', async () => {
	const { host, page } = await mount(People)
	const cell = host.querySelector<HTMLElement>('tbody td')
	expect(cell?.className).toBe('is-cell')
	expect(cell?.getAttribute('role')).toBe('gridcell')
	cell?.click()
	expect(page.pressed).toEqual(['cell'])
})

test('an option that the parts read reaches the parts that stay', async () => {
	const { host, page, settle } = await mount(People)
	const head = host.querySelector('thead tr')
	const cell = host.querySelector('tbody td')
	expect(head?.getAttribute('data-sticky')).toBe('top')
	page.editable.set(false)
	await settle()
	expect(head?.hasAttribute('data-sticky')).toBe(false)
	expect(cell?.hasAttribute('data-editable')).toBe(false)
	expect(host.querySelector('tbody td')).toBe(cell)
})

test('cell formats change from the controller and from the owner', async () => {
	const { host, page, settle } = await mount(People)
	const cell = host.querySelector('tbody td')
	page.controller.formatCells({ bold: true }, { columns: ['name'] })
	await settle()
	expect(page.formats().columns?.name?.bold).toBe(true)
	expect(cell?.hasAttribute('data-bold')).toBe(true)
	page.formats.set({})
	await settle()
	expect(cell?.hasAttribute('data-bold')).toBe(false)
})

@Component({
	selector: 'test-defaults',
	imports: [Table],
	template: `
		<table
			uiReferenceTable
			aria-label="Owners"
			selection="single"
			[rows]="[{ id: 'a' }, { id: 'b' }]"
			[columns]="[{ id: 'id' }]"
			[controller]="controller"
			[defaultSelected]="['b']"
		></table>
	`,
})
class Defaults {
	readonly controller = createTableController()
}

test('starts from a default and keeps the state itself without a binding', async () => {
	const { host, page, settle } = await mount(Defaults)
	expect(texts(host, 'tr[aria-selected="true"]')).toEqual(['b'])
	page.controller.select('a')
	await settle()
	expect(texts(host, 'tr[aria-selected="true"]')).toEqual(['a'])
})
