import { createAgent } from '@ui-sdk/react/agent'
import { act, memo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { expect, test } from 'vite-plus/test'
import { table } from '@ui-sdk-table/core'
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

// The markup of an app, in a component that renders again only for new props.
const Markup = memo(function Markup() {
	return (
		<>
			<TableHead>
				<TableHeaderRow value="head" index={0}>
					<TableHeaderCell header row={0} col={0} value="h|name">
						Name
					</TableHeaderCell>
				</TableHeaderRow>
			</TableHead>
			<TableBody>
				{() =>
					people.map(({ id, name }, i) => (
						<TableRow key={id} value={id} index={i + 1}>
							<TableCell row={i + 1} col={0} value={`r|${id}|name`}>
								{name}
							</TableCell>
						</TableRow>
					))
				}
			</TableBody>
		</>
	)
})

test('an option that the parts read reaches the parts on screen, whose props stay the same', () => {
	Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
	const host = document.body.appendChild(document.createElement('div'))
	const root = createRoot(host)
	let stick = () => {}
	function Sticky() {
		const [on, setOn] = useState(false)
		stick = () => setOn(true)
		return (
			<Table rows={people} columns={columns} aria-label="People" stickyHeader={on} editable={on}>
				<Markup />
			</Table>
		)
	}
	try {
		act(() => root.render(<Sticky />))
		const head = () => host.querySelector('thead tr')
		const cell = () => host.querySelector('tbody td')
		expect(head()?.hasAttribute('data-sticky')).toBe(false)
		expect(cell()?.hasAttribute('data-editable')).toBe(false)
		act(() => stick())
		expect(head()?.getAttribute('data-sticky')).toBe('top')
		expect(cell()?.hasAttribute('data-editable')).toBe(true)
	} finally {
		act(() => root.unmount())
		host.remove()
	}
})

test('an owner that renders again with an inline getRowId and messages costs the parts a bounded number of attrs calls', () => {
	Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
	const host = document.body.appendChild(document.createElement('div'))
	const root = createRoot(host)
	const slots = table.slots as unknown as Record<
		string,
		{ attrs?: (...args: unknown[]) => unknown }
	>
	const plain = new Map<string, (...args: unknown[]) => unknown>()
	let calls = 0
	for (const [name, slot] of Object.entries(slots)) {
		const read = slot.attrs
		if (typeof read !== 'function') continue
		plain.set(name, read)
		slot.attrs = (...args) => {
			calls++
			return read(...args)
		}
	}
	const stableId = (person: { id: string }) => person.id
	const stableMessages = { noRows: () => 'Nobody' }
	type Inline = 'none' | 'getRowId' | 'both'
	let again = () => {}
	function Owner({ inline }: { inline: Inline }) {
		const [, setCount] = useState(0)
		again = () => setCount((n) => n + 1)
		return (
			<Table
				rows={people}
				columns={columns}
				aria-label="People"
				getRowId={inline === 'none' ? stableId : (person) => person.id}
				messages={inline === 'both' ? { noRows: () => 'Nobody' } : stableMessages}
			>
				<Markup />
			</Table>
		)
	}
	// The calls of one owner render, over five renders.
	const perRender = (inline: Inline) => {
		act(() => root.render(<Owner key={inline} inline={inline} />))
		calls = 0
		for (let i = 0; i < 5; i++) act(() => again())
		return calls / 5
	}
	try {
		// The root renders with its owner. A new `getRowId` is no change, as it
		// must give the same ids; a new `messages` object makes the nine parts
		// below the root read their attributes again.
		expect(perRender('none')).toBe(1)
		expect(perRender('getRowId')).toBe(1)
		expect(perRender('both')).toBe(10)
	} finally {
		for (const [name, read] of plain) {
			const slot = slots[name]
			if (slot) slot.attrs = read
		}
		act(() => root.unmount())
		host.remove()
	}
})
