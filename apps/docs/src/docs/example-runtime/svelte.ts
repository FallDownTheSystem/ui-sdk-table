import { mount as mountComponent, unmount, type Component } from 'svelte'

export function mount(host: HTMLElement, component: unknown) {
	const instance = mountComponent(component as Component, { target: host })
	return () => {
		void unmount(instance)
	}
}
