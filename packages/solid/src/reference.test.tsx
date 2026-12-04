import { render } from '@solidjs/web'
import { createAgent } from '@ui-sdk/solid/agent'
import { createSignal, flush } from 'solid-js'
import { expect, test } from 'vite-plus/test'
import { createTableController, type ColumnDef } from './index'
import { Table } from '@ui-sdk-table/solid/reference'

const people = [
	{ id: 'lin', name: 'Lin', score: 3 },
	{ id: 'ada', name: 'Ada', score: 2 },
]
const columns: ColumnDef<(typeof people)[number]>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'score', aggregate: 'sum' },
]

test('renders the grouped model, column letters and customized totals', () => {
	const host = document.body.appendChild(document.createElement('div'))
	const dispose = render(
		() => (
			<Table
				rows={people}
				columns={columns}
				aria-label="Scores"
				groupBy={['name']}
				columnLetters
				resizable
				sectionAttrs={{ foot: { 'data-report': 'totals' } }}
				slots={{ 'group-total-score': ({ text }) => <b>{text}</b> }}
			/>
		),
		host,
	)
	try {
		flush()
		expect(host.querySelectorAll('colgroup col')).toHaveLength(2)
		expect(host.querySelector('thead tr[data-kind="letters"]')?.textContent).toBe('AB')
		expect(host.querySelectorAll('tbody [data-kind="group-label"] button')).toHaveLength(2)
		expect(host.querySelector('tbody [data-kind="group-total"] b')?.textContent).toBe('3')
		expect(host.querySelector('tfoot[data-report="totals"] tr')?.textContent).toBe('5')
	} finally {
		dispose()
		host.remove()
	}
})

test('changes the layout and empty content when options change without new rows', () => {
	const host = document.createElement('div')
	const [letters, setLetters] = createSignal(false)
	const [message, setMessage] = createSignal('Nothing yet')
	const dispose = render(
		() => (
			<Table
				aria-label="Scores"
				columns={columns}
				rows={[]}
				columnLetters={letters()}
				messages={{ noRows: () => message() }}
			/>
		),
		host,
	)
	try {
		flush()
		expect(host.querySelector('tbody')?.textContent).toBe('Nothing yet')
		setMessage('No scores')
		setLetters(true)
		flush()
		expect(host.querySelector('tbody')?.textContent).toBe('No scores')
		expect(host.querySelector('thead tr[data-kind="letters"]')?.textContent).toBe('AB')
	} finally {
		dispose()
	}
})

test('generated parts track sort, selection and owner edits, and release the agent on disposal', async () => {
	const host = document.body.appendChild(document.createElement('div'))
	const controller = createTableController()
	const agent = createAgent()
	const [rows, setRows] = createSignal(people)
	const [selected, setSelected] = createSignal<string[]>([])
	const dispose = render(
		() => (
			<Table
				aria-label="People"
				rows={rows()}
				columns={columns}
				controller={controller}
				editable
				selection="multiple"
				selected={selected()}
				onSelectedChange={(next) => setSelected(next)}
				slots={{ 'col-name': ({ text, selected }) => <b>{selected ? `${text}*` : text}</b> }}
				onCellEdit={([edit]) => {
					if (edit)
						setRows(
							rows().map((row) => (row === edit.row ? { ...row, name: String(edit.value) } : row)),
						)
				}}
			/>
		),
		host,
	)
	try {
		flush()
		const lin = host.querySelector('tbody tr')
		const nameCell = lin?.querySelector('td')
		host.querySelector<HTMLButtonElement>('th button')?.click()
		flush()
		expect(host.querySelector('tbody td')?.textContent).toBe('Ada')
		expect(host.querySelector('tbody tr:last-child')).toBe(lin)
		expect(
			(await agent.act({ steps: [{ ref: 'People', action: 'select', args: ['lin'] }] })).ok,
		).toBe(true)
		flush()
		expect(lin?.querySelector('b')?.textContent).toBe('Lin*')
		expect(lin?.getAttribute('aria-selected')).toBe('true')
		expect(lin?.querySelector('td')).toBe(nameCell)
		controller.startEdit('lin', 'name')
		flush()
		const input = lin?.querySelector('input')
		expect(input?.value).toBe('Lin')
		if (!input) throw new Error('Missing editor')
		input.value = 'Meg'
		input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
		flush()
		expect(lin?.querySelector('b')?.textContent).toBe('Meg*')
	} finally {
		dispose()
		host.remove()
	}
	expect(agent.snapshot().some((item) => item.label === 'People' && !item.offPage)).toBe(false)
})
