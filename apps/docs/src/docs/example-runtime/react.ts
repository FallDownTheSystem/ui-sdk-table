import { createElement, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'

export function mount(host: HTMLElement, component: unknown) {
	const root = createRoot(host)
	root.render(createElement(component as ComponentType))
	return () => root.unmount()
}
