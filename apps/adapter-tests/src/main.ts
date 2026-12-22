import { options } from './people'
import { mountParts } from './parts'

async function start() {
	const mode = new URLSearchParams(location.search).get('angular')
	const page = document.querySelector('main')
	if (mode && page) {
		// Zone.js patches the browser, so it comes before every other module.
		if (mode !== 'zoneless') await import('zone.js')
		await (await import('./angular-modes')).start(page, mode)
		return
	}
	const adapters = {
		angular: () => import('./angular'),
		react: () => import('./react'),
		solid: () => import('./solid'),
		svelte: () => import('./svelte'),
	}
	const name = new URLSearchParams(location.search).get('adapter')
	if (name !== 'angular' && name !== 'react' && name !== 'solid' && name !== 'svelte') return
	const adapter = await adapters[name]()
	const host = document.querySelector('main')
	const selected = document.querySelector('output[aria-label="Selected row IDs"]')
	const registered = document.querySelector('output[aria-label="Registered tables"]')
	if (!host || !selected || !registered) throw new Error('Incomplete adapter fixture')
	const agent = adapter.createAgent()
	const parts = new URLSearchParams(location.search).has('parts')
	const label = parts ? 'Planets and their moons' : 'People'
	const dispose = parts
		? await mountParts(name, host)
		: adapter.mount(
				host,
				options(
					(ids) => (selected.textContent = ids.join(', ')),
					new URLSearchParams(location.search).has('wide'),
				),
			)
	document.querySelector('#unmount')?.addEventListener('click', dispose, { once: true })
	document.querySelector('#inspect')?.addEventListener('click', () => {
		registered.textContent = agent
			.snapshot()
			.filter((entry) => entry.label === label && !entry.offPage)
			.length.toString()
	})
}

void start()
