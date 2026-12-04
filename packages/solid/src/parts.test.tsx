import { render } from '@solidjs/web'
import { createAgent } from '@ui-sdk/solid/agent'
import { createSignal, flush, For } from 'solid-js'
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
	TableCol,
	type ColumnDef,
} from './index'

const people = [
	{ id: 'ada', name: 'Ada' },
	{ id: 'lin', name: 'Lin' },
]
const columns: ColumnDef<(typeof people)[number]>[] = [
	{ id: 'name', value: (person) => person.name, width: 120, sortable: true },
]

test('native parts track signals, route agent changes to their owner, and unregister on disposal', async () => {
	const host = document.body.appendChild(document.createElement('div'))
	const [selected, setSelected] = createSignal<string[]>(['lin'])
	const sources: string[] = []
	const controller = createTableController()
	const dispose = render(
		() => (
			<Table
				rows={people}
				controller={controller}
				columns={columns}
				getRowId={(person) => person.id}
				aria-label="People"
				selection="multiple"
				selected={selected()}
				onSelectedChange={(next, details) => {
					sources.push(details.source)
					setSelected(next)
				}}
			>
				<colgroup>
					<TableCol value="name" />
				</colgroup>
				<TableHead>
					<TableHeaderRow index={0}>
						<TableHeaderCell header row={0} col={0} value="h|name">
							Name
						</TableHeaderCell>
					</TableHeaderRow>
				</TableHead>
				<TableBody<(typeof people)[number]>>
					{(body) => (
						<For each={body.rows} keyed={(entry) => entry.id}>
							{(entry, i) => {
								const index = () => i() + body.headerRowCount
								const name = () => {
									const node = entry().node
									return node.kind === 'row' ? node.row.name : String(node.value)
								}
								return (
									<TableRow value={entry().id} index={index()}>
										<TableCell row={index()} col={0} value={`r|${entry().id}|name`}>
											{name()}
										</TableCell>
									</TableRow>
								)
							}}
						</For>
					)}
				</TableBody>
			</Table>
		),
		host,
	)
	const agent = createAgent()
	const selectedNames = () =>
		[...host.querySelectorAll('tr[aria-selected="true"]')].map((row) => row.textContent)
	try {
		flush()
		expect(host.querySelector('table[role="grid"]')?.getAttribute('aria-rowcount')).toBe('3')
		expect(host.querySelector('th[role="columnheader"]')?.textContent).toBe('Name')
		expect(host.querySelector('col')?.style.getPropertyValue('--table-column-width')).toBe('120px')
		expect(selectedNames()).toEqual(['Lin'])
		controller.sortBy('name', 'desc')
		flush()
		const result = await agent.act({
			steps: [{ ref: 'People', action: 'select', args: ['ada'] }],
		})
		flush()
		expect(result.ok).toBe(true)
		expect(sources).toEqual(['agent'])
		expect([...host.querySelectorAll('tbody td')].map((cell) => cell.textContent)).toEqual([
			'Lin',
			'Ada',
		])
		expect(host.querySelector('tr[aria-selected="true"]')?.getAttribute('aria-rowindex')).toBe('3')
		expect(selectedNames()).toEqual(['Ada'])
		setSelected([])
		flush()
		expect(selectedNames()).toEqual([])
	} finally {
		dispose()
		host.remove()
	}
	expect(
		agent.snapshot().filter((component) => component.label === 'People' && !component.offPage),
	).toHaveLength(0)
})

test('an option that the parts read reaches the parts on screen, whose props stay the same', () => {
	const host = document.body.appendChild(document.createElement('div'))
	const [on, setOn] = createSignal(false)
	const dispose = render(
		() => (
			<Table
				rows={people}
				columns={columns}
				aria-label="People"
				stickyHeader={on()}
				editable={on()}
			>
				<TableHead>
					<TableHeaderRow value="head" index={0}>
						<TableHeaderCell header row={0} col={0} value="h|name">
							Name
						</TableHeaderCell>
					</TableHeaderRow>
				</TableHead>
				<TableBody>
					{() => (
						<For each={people} keyed={(person) => person.id}>
							{(person, i) => (
								<TableRow value={person().id} index={i() + 1}>
									<TableCell row={i() + 1} col={0} value={`r|${person().id}|name`}>
										{person().name}
									</TableCell>
								</TableRow>
							)}
						</For>
					)}
				</TableBody>
			</Table>
		),
		host,
	)
	try {
		flush()
		const head = () => host.querySelector('thead tr')
		const cell = () => host.querySelector('tbody td')
		expect(head()?.hasAttribute('data-sticky')).toBe(false)
		expect(cell()?.hasAttribute('data-editable')).toBe(false)
		setOn(true)
		flush()
		expect(head()?.getAttribute('data-sticky')).toBe('top')
		expect(cell()?.hasAttribute('data-editable')).toBe(true)
	} finally {
		dispose()
		host.remove()
	}
})
