import { createAgent } from '@ui-sdk/web/agent'
import { afterEach, expect, test } from 'vite-plus/test'
import { defineReferenceTable } from './reference'

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0))
afterEach(() => document.body.replaceChildren())

test('the reference element keeps the property, event, agent and reconnect contracts', async () => {
	defineReferenceTable()
	expect(defineReferenceTable().Root).toBe(customElements.get('ui-reference-table'))
	const el = document.createElement('ui-reference-table')
	el.setAttribute('aria-label', 'People')
	el.rows = [
		{ id: 'z', name: 'Zen' },
		{ id: 'a', name: 'Ada' },
	]
	el.columns = [{ id: 'name', sortable: true }]
	el.selection = 'multiple'
	el.selected = []
	el.renderers = { 'col-name': ({ text }) => text.toUpperCase() }
	document.body.append(el)
	await tick()
	const first = el.querySelector('tbody tr')
	expect(first?.textContent).toBe('ZEN')
	let source = ''
	el.addEventListener(
		'sortchange',
		(event) => {
			source = event.detail.source
			expect(event.bubbles).toBe(false)
			event.preventDefault()
		},
		{ once: true },
	)
	await createAgent().act({ steps: [{ ref: 'People', action: 'sortBy', args: ['name', 'asc'] }] })
	expect(source).toBe('agent')
	expect(el.api?.rows().map((r) => r.id)).toEqual(['z', 'a'])
	el.api?.select('z')
	await tick()
	expect(first?.getAttribute('aria-selected')).toBe('false')
	el.selected = ['z']
	await tick()
	expect(first?.getAttribute('aria-selected')).toBe('true')
	el.api?.sortBy('name', 'asc')
	await tick()
	expect(el.querySelector('tbody tr:last-child')).toBe(first)
	el.remove()
	await tick()
	expect(el.api).toBeUndefined()
	el.rows = [{ id: 'x', name: 'Xiu' }]
	document.body.append(el)
	await tick()
	expect(el.querySelector('tbody')?.textContent).toBe('XIU')
	expect(el.querySelectorAll('thead')).toHaveLength(1)
})

test('column letters and empty messages follow mounted option changes', async () => {
	defineReferenceTable()
	const el = document.createElement('ui-reference-table')
	el.setAttribute('aria-label', 'People')
	el.columns = [{ id: 'name' }]
	document.body.append(el)
	await tick()
	expect(el.querySelectorAll('thead tr')).toHaveLength(1)
	el.columnLetters = true
	el.messages = { noRows: () => 'No people' }
	await tick()
	expect(el.querySelectorAll('thead tr')).toHaveLength(2)
	expect(el.querySelector('thead tr')?.textContent).toBe('A')
	expect(el.querySelector('tbody')?.textContent).toBe('No people')
})

test('the column window renders spacer columns and spacer cells', async () => {
	defineReferenceTable()
	const el = document.createElement('ui-reference-table')
	el.setAttribute('aria-label', 'Weeks')
	el.rows = [{ id: 'a', name: 'Ada' }]
	el.columns = [
		{ id: 'name', width: 120 },
		...Array.from({ length: 40 }, (_, index) => ({
			id: `w${index + 1}`,
			width: 100,
			value: () => index,
		})),
	]
	el.columnWindow = true
	document.body.append(el)
	await tick()
	expect(el.getAttribute('aria-colcount')).toBe('41')
	expect(el.hasAttribute('data-column-window')).toBe(true)
	expect(el.querySelectorAll('thead th').length).toBeLessThan(41)
	const spacer = el.querySelector('colgroup col[data-slot="table-col-spacer"]:last-child')
	// Without layout the window starts at the first columns: the gap is w13 to w40, 28 columns.
	expect(spacer?.getAttribute('style')).toBe('--table-column-width: 2800px;')
	const cell = el.querySelector('tbody tr td[data-slot="table-cell-spacer"]:last-child')
	expect(cell?.getAttribute('aria-hidden')).toBe('true')
	expect(el.querySelector('td[data-column="w40"]')).toBeNull()
})

test('near the end of its rows the element fires `loadmore`', async () => {
	defineReferenceTable()
	const el = document.createElement('ui-reference-table')
	el.setAttribute('aria-label', 'People')
	el.rows = [
		{ id: 'a', name: 'Ada' },
		{ id: 'b', name: 'Kofi' },
	]
	el.columns = [{ id: 'name' }]
	el.hasMore = true
	const asked: unknown[] = []
	el.addEventListener('loadmore', (event) => asked.push(event.detail))
	document.body.append(el)
	await tick()
	expect(el.getAttribute('aria-rowcount')).toBe('-1')
	// jsdom has no layout: give the body a box at the top of the screen, so its end is near.
	const body = el.querySelector('tbody')
	if (body) {
		body.getClientRects = () => [new DOMRect()] as unknown as DOMRectList
		body.getBoundingClientRect = () => new DOMRect(0, 0, 400, 80)
	}
	window.dispatchEvent(new Event('scroll'))
	expect(asked).toEqual([{ value: { rowCount: 2, lastRowId: 'b' } }])
})

test('a renderer can replace a DOM element without replacing its grid cell', async () => {
	defineReferenceTable()
	const el = document.createElement('ui-reference-table')
	el.setAttribute('aria-label', 'People')
	el.columns = [{ id: 'name' }]
	el.rows = [{ id: 'a', name: 'Ada' }]
	el.renderers = {
		cell: ({ text }) => {
			const label = document.createElement('strong')
			label.textContent = text
			return label
		},
	}
	document.body.append(el)
	await tick()
	const cell = el.querySelector('td')
	expect(cell?.firstElementChild?.textContent).toBe('Ada')
	el.rows = [{ id: 'a', name: 'Bea' }]
	await tick()
	expect(el.querySelector('td')).toBe(cell)
	expect(cell?.firstElementChild?.textContent).toBe('Bea')
	expect(cell?.childElementCount).toBe(1)
})
