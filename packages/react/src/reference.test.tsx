import { createAgent } from '@ui-sdk/react/agent'
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { expect, test } from 'vite-plus/test'
import { createTableController, type ColumnDef } from './index'
import { Table } from '@ui-sdk-table/react/reference'

const people = [
	{ id: 'lin', name: 'Lin', score: 3 },
	{ id: 'ada', name: 'Ada', score: 2 },
]
const columns: ColumnDef<(typeof people)[number]>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'score', aggregate: 'sum' },
]

test('server renders the grouped model, column letters and customized totals', () => {
	const host = document.createElement('div')
	host.innerHTML = renderToString(
		<Table
			rows={people}
			columns={columns}
			aria-label="Scores"
			groupBy={['name']}
			columnLetters
			resizable
			sectionAttrs={{ foot: { 'data-report': 'totals' } }}
			slots={{ 'group-total-score': ({ text }) => <b>{text}</b> }}
		/>,
	)
	expect(host.querySelectorAll('colgroup col')).toHaveLength(2)
	expect(host.querySelector('thead tr[data-kind="letters"]')?.textContent).toBe('AB')
	expect(host.querySelectorAll('tbody [data-kind="group-label"] button')).toHaveLength(2)
	expect(host.querySelector('tbody [data-kind="group-total"] b')?.textContent).toBe('3')
	expect(host.querySelector('tfoot[data-report="totals"] tr')?.textContent).toBe('5')
})

test('changes the layout and empty content when options change without new rows', () => {
	Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
	const host = document.createElement('div')
	const root = createRoot(host)
	const rows: typeof people = []
	const show = (letters: boolean, message: string) =>
		act(() =>
			root.render(
				<Table
					aria-label="Scores"
					columns={columns}
					rows={rows}
					columnLetters={letters}
					messages={{ noRows: () => message }}
				/>,
			),
		)
	try {
		show(false, 'Nothing yet')
		expect(host.querySelector('tbody')?.textContent).toBe('Nothing yet')
		show(true, 'No scores')
		expect(host.querySelector('tbody')?.textContent).toBe('No scores')
		expect(host.querySelector('thead tr[data-kind="letters"]')?.textContent).toBe('AB')
	} finally {
		act(() => root.unmount())
	}
})

test('generated parts track sort, controlled selection and owner edits, and release the agent on unmount', async () => {
	Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
	const host = document.body.appendChild(document.createElement('div'))
	const root = createRoot(host)
	const controller = createTableController()
	const agent = createAgent()
	function People() {
		const [rows, setRows] = useState(people)
		const [selected, setSelected] = useState<string[]>([])
		return (
			<Table
				aria-label="People"
				rows={rows}
				columns={columns}
				controller={controller}
				editable
				selection="multiple"
				selected={selected}
				onSelectedChange={setSelected}
				slots={{ 'col-name': ({ text, selected }) => <b>{selected ? `${text}*` : text}</b> }}
				onCellEdit={([edit]) => {
					if (edit)
						setRows(
							rows.map((row) => (row === edit.row ? { ...row, name: String(edit.value) } : row)),
						)
				}}
			/>
		)
	}
	try {
		act(() => root.render(<People />))
		const lin = host.querySelector('tbody tr')
		act(() => host.querySelector<HTMLButtonElement>('th button')?.click())
		expect(host.querySelector('tbody td')?.textContent).toBe('Ada')
		expect(host.querySelector('tbody tr:last-child')).toBe(lin)
		await act(async () => {
			expect(
				(await agent.act({ steps: [{ ref: 'People', action: 'select', args: ['lin'] }] })).ok,
			).toBe(true)
		})
		expect(lin?.querySelector('b')?.textContent).toBe('Lin*')
		expect(lin?.getAttribute('aria-selected')).toBe('true')
		act(() => controller.startEdit('lin', 'name'))
		const input = lin?.querySelector('input')
		expect(input?.value).toBe('Lin')
		if (!input) throw new Error('Missing editor')
		act(() => {
			input.value = 'Meg'
			input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
		})
		expect(lin?.querySelector('b')?.textContent).toBe('Meg*')
	} finally {
		act(() => root.unmount())
		host.remove()
	}
	expect(agent.snapshot().some((item) => item.label === 'People' && !item.offPage)).toBe(false)
})
