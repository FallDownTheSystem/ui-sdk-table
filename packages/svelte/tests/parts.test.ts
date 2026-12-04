import { createAgent } from '@ui-sdk/svelte/agent'
import { mount, tick, unmount } from 'svelte'
import { afterEach, expect, test } from 'vite-plus/test'
import Roster from './Roster.svelte'
import type { TableChangeDetails } from '../src'

const target = document.createElement('div')
let roster: ReturnType<typeof Roster> | undefined

function render(onSelectedChange?: (ids: string[], details: TableChangeDetails) => void) {
	document.body.append(target)
	roster = mount(Roster, { target, props: { onSelectedChange } })
	return roster
}

afterEach(async () => {
	if (roster) await unmount(roster)
	roster = undefined
	target.remove()
})

test('renders a named native table and updates the primitive when rows change', async () => {
	const fixture = render()
	await tick()
	const root = target.querySelector('table[role="grid"][aria-label="Roster"]')
	expect(root?.getAttribute('aria-rowcount')).toBe('3')
	expect(root?.querySelector('colgroup col')?.getAttribute('data-column')).toBe('name')
	expect(root?.querySelector('thead th')?.getAttribute('role')).toBe('columnheader')
	expect(root?.querySelector('th [role="separator"]')).not.toBeNull()
	expect(root?.querySelectorAll('tbody tr td[role="gridcell"]')).toHaveLength(2)
	fixture.replaceRows()
	await tick()
	expect(root?.getAttribute('aria-rowcount')).toBe('3')
	expect(root?.querySelector('tbody td')?.textContent?.trim()).toBe('Cora')
})

test('sorted display, cell coordinates and selected ids agree after replacing the source', async () => {
	const fixture = render()
	await tick()
	const sort = target.querySelector<HTMLButtonElement>('th button')
	sort?.click()
	await tick()
	sort?.click()
	await tick()
	expect(target.querySelector('th')?.getAttribute('aria-sort')).toBe('descending')
	const first = () => target.querySelector('tbody td')
	const space = () =>
		first()?.dispatchEvent(
			new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }),
		)
	expect(first()?.textContent?.trim()).toBe('Ben')
	space()
	await tick()
	expect(target.querySelector('output')?.textContent).toBe('b')
	fixture.replaceRows()
	await tick()
	expect(first()?.textContent?.trim()).toBe('Drew')
	space()
	await tick()
	expect(target.querySelector('output')?.textContent?.split(',')).toContain('d')
	expect(first()?.closest('tr')?.getAttribute('aria-selected')).toBe('true')
})

test('bind:selected follows accepted changes in both directions and honors cancellation', async () => {
	const sources: string[] = []
	const fixture = render((ids, details) => {
		sources.push(details.source)
		if (ids.includes('b')) details.cancel()
	})
	await tick()
	const agent = createAgent()
	expect(agent.snapshot().find((item) => item.label === 'Roster')?.actions).toContain('select')
	const select = (id: string) =>
		agent.act({ steps: [{ ref: 'Roster', action: 'select', args: [id] }] })
	await select('a')
	await tick()
	expect(sources).toEqual(['agent'])
	expect(target.querySelector('output')?.textContent).toBe('a')
	expect(target.querySelector('tr[aria-selected="true"] td')?.textContent?.trim()).toBe(
		'Alice (selected)',
	)
	await select('b')
	await tick()
	expect(sources).toEqual(['agent', 'agent'])
	expect(target.querySelector('output')?.textContent).toBe('a')
	expect(target.querySelectorAll('tr[aria-selected="true"]')).toHaveLength(1)
	fixture.selectBen()
	await tick()
	expect(target.querySelector('tr[aria-selected="true"] td')?.textContent?.trim()).toBe(
		'Ben (selected)',
	)
})

test('an option that the parts read reaches the parts on screen, whose props stay the same', async () => {
	const fixture = render()
	await tick()
	const head = () => target.querySelector('thead tr')
	const cell = () => target.querySelector('tbody td')
	expect(head()?.hasAttribute('data-sticky')).toBe(false)
	expect(cell()?.hasAttribute('data-editable')).toBe(false)
	fixture.stickAndEdit()
	await tick()
	expect(head()?.getAttribute('data-sticky')).toBe('top')
	expect(cell()?.hasAttribute('data-editable')).toBe(true)
})
