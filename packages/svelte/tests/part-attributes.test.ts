import { mount, tick, unmount } from 'svelte'
import { expect, test } from 'vite-plus/test'
import ThemedRoster from './ThemedRoster.svelte'

test('a component around the table gives each part its class', async () => {
	const target = document.body.appendChild(document.createElement('div'))
	const roster = mount(ThemedRoster, { target })
	try {
		await tick()
		expect(target.querySelector('table')?.className).toBe('theme-root')
		expect(target.querySelector('tbody tr')?.className).toBe('theme-row')
		expect(target.querySelector('thead th')?.className).toBe('theme-cell')
		expect(target.querySelector('tbody td')?.className).toBe('theme-cell')
		expect(target.querySelector('tbody td')?.getAttribute('role')).toBe('gridcell')
	} finally {
		await unmount(roster)
		target.remove()
	}
})
