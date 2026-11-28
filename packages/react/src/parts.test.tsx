import { createAgent } from '@ui-sdk/react/agent'
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { expect, test } from 'vite-plus/test'
import {
	createTableController,
	Table,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableBody,
	TableRow,
	TableCell,
	TableResizer,
	TableCol,
	type TableChangeDetails,
	type ColumnDef,
} from './index'

const people = [
	{ id: 'ada', name: 'Ada' },
	{ id: 'lin', name: 'Lin' },
]
const columns: ColumnDef<(typeof people)[number]>[] = [
	{ id: 'name', value: (person) => person.name, width: 120, sortable: true },
]

function People({ change }: { change?: (next: string[], details: TableChangeDetails) => void }) {
	const [selected, setSelected] = useState<string[]>(['lin'])
	const [controller] = useState(createTableController)
	return (
		<Table
			rows={people}
			controller={controller}
			resizable
			columns={columns}
			getRowId={(person) => person.id}
			aria-label="People"
			selection="multiple"
			selected={selected}
			onSelectedChange={(next, details) => {
				change?.(next, details)
				setSelected(next)
			}}
		>
			<colgroup>
				<TableCol value="name" />
			</colgroup>
			<TableHead>
				<TableHeaderRow index={0}>
					<TableHeaderCell header row={0} col={0} value="h|name">
						<button type="button" onClick={() => controller.sortBy('name', 'desc')}>
							Name
						</button>
						<TableResizer value="name" />
					</TableHeaderCell>
				</TableHeaderRow>
			</TableHead>
			<TableBody<(typeof people)[number]>>
				{(body) =>
					body.rows.map(({ id, node }, i) => {
						const index = i + body.headerRowCount
						return (
							<TableRow key={id} value={id} index={index}>
								<TableCell row={index} col={0} value={`r|${id}|name`}>
									{node.kind === 'row' ? node.row.name : String(node.value)}
								</TableCell>
							</TableRow>
						)
					})
				}
			</TableBody>
		</Table>
	)
}

test('renders the core grid on the server with native elements, ARIA and CSS variables', () => {
	const host = document.createElement('div')
	host.innerHTML = renderToString(<People />)
	expect(host.querySelector('table[role="grid"]')?.getAttribute('aria-rowcount')).toBe('3')
	expect(host.querySelector('th[role="columnheader"]')?.textContent).toBe('Name')
	expect(host.querySelector('col')?.style.getPropertyValue('--table-column-width')).toBe('120px')
	expect(host.querySelector('tbody tr[aria-selected="true"] td')?.textContent).toBe('Lin')
})

test('a named table routes agent selection through the controlled prop and unregisters on unmount', async () => {
	Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
	const host = document.body.appendChild(document.createElement('div'))
	const root = createRoot(host)
	const sources: string[] = []
	const agent = createAgent()
	try {
		act(() => root.render(<People change={(_, details) => sources.push(details.source)} />))
		act(() => host.querySelector<HTMLButtonElement>('th button')?.click())
		await act(async () => {
			const result = await agent.act({
				steps: [{ ref: 'People', action: 'select', args: ['ada'] }],
			})
			expect(result.ok).toBe(true)
		})
		expect(sources).toEqual(['agent'])
		expect([...host.querySelectorAll('tbody td')].map((cell) => cell.textContent)).toEqual([
			'Lin',
			'Ada',
		])
		expect(host.querySelector('tr[aria-selected="true"]')?.getAttribute('aria-rowindex')).toBe('3')
		expect(
			[...host.querySelectorAll('tr[aria-selected="true"]')].map((row) => row.textContent),
		).toEqual(['Ada'])
	} finally {
		act(() => root.unmount())
		host.remove()
	}
	expect(
		agent.snapshot().filter((component) => component.label === 'People' && !component.offPage),
	).toHaveLength(0)
})
