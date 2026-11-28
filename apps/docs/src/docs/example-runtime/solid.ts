import { createComponent, render, type JSX } from '@solidjs/web'

export function mount(host: HTMLElement, component: unknown) {
	return render(() => createComponent(component as () => JSX.Element, {}), host)
}
