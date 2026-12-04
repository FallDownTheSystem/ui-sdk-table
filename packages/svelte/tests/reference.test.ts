import { createAgent } from '@ui-sdk/svelte/agent'
import { mount, tick, unmount } from 'svelte'
import { afterEach, expect, test } from 'vite-plus/test'
import { Table } from '@ui-sdk-table/svelte/reference'
import ReferenceRoster from './ReferenceRoster.svelte'
import type { TableChangeDetails } from '@ui-sdk-table/svelte'

const target = document.createElement('div')
let view: object | undefined
afterEach(async () => {
	if (view) await unmount(view)
	view = undefined
	target.remove()
})

test('uses native column snippets and keeps row identity after sort and replacement', async () => {
	document.body.append(target)
	const roster = mount(ReferenceRoster, { target })
	view = roster
	await tick()
	const cell = () => target.querySelector('tbody strong')
	expect(cell()?.textContent).toBe('Ben')
	expect(target.querySelector('tfoot')?.textContent?.trim()).toBe('68')
	target.querySelector<HTMLButtonElement>('th button')?.click()
	await tick()
	expect(cell()?.textContent).toBe('Ada')
	roster.selectAda()
	await tick()
	expect(cell()?.textContent).toBe('Ada (selected)')
	roster.replaceRows()
	await tick()
	expect(cell()?.textContent).toBe('Cora')
	expect(target.querySelector('tfoot')?.textContent?.trim()).toBe('33')
})

test('updates column letters and empty messages on the mounted table', async () => {
	document.body.append(target)
	const roster = mount(ReferenceRoster, { target })
	view = roster
	await tick()
	const root = target.querySelector('table')
	expect(root?.querySelectorAll('thead tr')).toHaveLength(1)
	roster.showLetters()
	await tick()
	expect(root?.querySelectorAll('thead tr')).toHaveLength(2)
	expect(root?.querySelector('th')?.textContent?.trim()).toBe('A')
	roster.clearRows()
	await tick()
	expect(root?.querySelector('tbody td')?.textContent?.trim()).toBe('Nobody here')
	roster.changeMessage()
	await tick()
	expect(root?.querySelector('tbody td')?.textContent?.trim()).toBe('No people to display')
})

test('an option that the parts read reaches the parts that stay', async () => {
	document.body.append(target)
	const roster = mount(ReferenceRoster, { target })
	view = roster
	await tick()
	const head = () => target.querySelector('[data-slot="table-header-row"]')
	const cell = () => target.querySelector('tbody td')
	expect(head()?.hasAttribute('data-sticky')).toBe(false)
	expect(cell()?.hasAttribute('data-editable')).toBe(false)
	roster.stickAndEdit()
	await tick()
	expect(head()?.getAttribute('data-sticky')).toBe('top')
	expect(cell()?.hasAttribute('data-editable')).toBe(true)
})

test('accepts cell format changes from both the controller and the owner', async () => {
	document.body.append(target)
	const roster = mount(ReferenceRoster, { target })
	view = roster
	await tick()
	const cell = target.querySelector('tbody td[data-example="cell"]')
	expect(cell?.getAttribute('role')).toBe('gridcell')
	roster.formatName()
	await tick()
	expect(target.querySelector('[data-formats]')?.textContent).toBe('bold')
	expect(cell?.hasAttribute('data-bold')).toBe(true)
	roster.resetFormat()
	await tick()
	expect(cell?.hasAttribute('data-bold')).toBe(false)
})

test('agent changes reach bindings only after acceptance and disappear on unmount', async () => {
	document.body.append(target)
	view = mount(ReferenceRoster, {
		target,
		props: {
			onSelectedChange(ids: string[], details: TableChangeDetails) {
				if (ids.includes('a')) details.cancel()
			},
		},
	})
	await tick()
	const agent = createAgent()
	const select = (id: string) =>
		agent.act({ steps: [{ ref: 'Reference roster', action: 'select', args: [id] }] })
	await select('b')
	await tick()
	expect(target.querySelector('output')?.textContent).toBe('b')
	await select('a')
	await tick()
	expect(target.querySelector('output')?.textContent).toBe('b')
	await unmount(view)
	view = undefined
	await tick()
	expect(target.querySelector('table')).toBeNull()
	expect(
		createAgent()
			.snapshot()
			.some((item) => item.label === 'Reference roster' && !item.offPage),
	).toBe(false)
})

test('a function binding can decline a selection without changing the table', async () => {
	document.body.append(target)
	view = mount(ReferenceRoster, { target, props: { allowSelection: false } })
	await tick()
	await createAgent().act({ steps: [{ ref: 'Reference roster', action: 'select', args: ['b'] }] })
	await tick()
	expect(target.querySelector('output')?.textContent).toBe('')
	expect(target.querySelector('tr[aria-selected="true"]')).toBeNull()
})

test('renders initial defaults and accepts new values without a binding', async () => {
	document.body.append(target)
	const props = {
		'aria-label': 'Owners',
		rows: [{ id: 'a' }, { id: 'b' }],
		columns: [{ id: 'id' }],
		selection: 'single' as const,
	}
	view = mount(Table, { target, props: { ...props, defaultSelected: ['b'] } })
	await tick()
	const selected = () => target.querySelector('tr[aria-selected="true"] td')?.textContent?.trim()
	expect(selected()).toBe('b')
	const select = () =>
		createAgent().act({ steps: [{ ref: 'Owners', action: 'select', args: ['a'] }] })
	await select()
	await tick()
	expect(selected()).toBe('a')
})
