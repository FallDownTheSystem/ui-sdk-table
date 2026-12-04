import { createApp, type Component } from 'vue'

export function mount(host: HTMLElement, component: unknown) {
	const app = createApp(component as Component)
	app.mount(host)
	return () => app.unmount()
}
