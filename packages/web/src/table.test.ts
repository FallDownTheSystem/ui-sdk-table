import { createAgent } from '@ui-sdk/web/agent'
import { afterEach, expect, test } from 'vite-plus/test'
import { defineTableElements } from './index'

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

function people() {
	defineTableElements()
	const root = document.createElement('ui-table')
	root.setAttribute('aria-label', 'People')
	root.selection = 'multiple'
	root.rows = [
		{ id: 'b', name: 'Bea' },
		{ id: 'a', name: 'Ada' },
	]
	root.columns = [{ id: 'name', sortable: true }]
	root.innerHTML = `<ui-table-head><ui-table-header-row value="head" index="0">
		<ui-table-cell value="head-name" row="0" col="0" header>Name</ui-table-cell>
	</ui-table-header-row></ui-table-head>
	<ui-table-body><ui-table-row value="b" index="1">
		<ui-table-cell value="b-name" row="1" col="0">Bea</ui-table-cell>
	</ui-table-row><ui-table-row value="a" index="2">
		<ui-table-cell value="a-name" row="2" col="0">Ada</ui-table-cell>
	</ui-table-row></ui-table-body>`
	return root
}

afterEach(() => document.body.replaceChildren())

test('registration is idempotent and inputs update the connected primitive', async () => {
	const root = people()
	expect(defineTableElements().Root).toBe(customElements.get('ui-table'))
	document.body.append(root)
	await tick()
	expect(root.api?.rows().map((flat) => flat.id)).toEqual(['b', 'a'])
	expect(root.getAttribute('aria-rowcount')).toBe('3')
	expect(root.getAttribute('aria-colcount')).toBe('1')
	root.rows = [{ id: 'x', name: 'Xiu' }]
	await tick()
	expect(root.api?.rows().map((flat) => flat.id)).toEqual(['x'])
	expect(root.getAttribute('aria-rowcount')).toBe('2')
})

test('a named table exposes agent actions and cancelable native events', async () => {
	const root = people()
	document.body.append(root)
	await tick()
	const agent = createAgent()
	expect(agent.snapshot().find((part) => part.label === 'People')?.actions).toContain('sortBy')
	const sources: string[] = []
	root.addEventListener(
		'sortchange',
		(event) => {
			sources.push(event.detail.source)
			expect(event.detail.value).toEqual([{ id: 'name', desc: false }])
			expect(event.bubbles).toBe(false)
			event.preventDefault()
		},
		{ once: true },
	)
	await agent.act({ steps: [{ ref: 'People', action: 'sortBy', args: ['name', 'asc'] }] })
	expect(sources).toEqual(['agent'])
	expect(root.api?.rows().map((flat) => flat.id)).toEqual(['b', 'a'])
	root.api?.sortBy('name')
	expect(root.api?.rows().map((flat) => flat.id)).toEqual(['a', 'b'])
})

test('a controlled selection waits for its owner to supply the proposed value', async () => {
	const root = people()
	root.selected = []
	document.body.append(root)
	await tick()
	const row = root.querySelector('ui-table-row')
	let proposed: string[] = []
	root.addEventListener('selectedchange', (event) => {
		proposed = event.detail.value
	})
	root.api?.select('b')
	expect(proposed).toEqual(['b'])
	expect(row?.getAttribute('aria-selected')).toBe('false')
	root.selected = proposed
	await tick()
	expect(row?.getAttribute('aria-selected')).toBe('true')
})

test('an option that the parts read reaches the parts on screen', async () => {
	const root = people()
	document.body.append(root)
	await tick()
	const head = () => root.querySelector('ui-table-header-row')
	const cell = () => root.querySelector('ui-table-row ui-table-cell')
	expect(head()?.hasAttribute('data-sticky')).toBe(false)
	expect(cell()?.hasAttribute('data-editable')).toBe(false)
	root.stickyHeader = true
	root.editable = true
	await tick()
	expect(head()?.getAttribute('data-sticky')).toBe('top')
	expect(cell()?.hasAttribute('data-editable')).toBe(true)
})
