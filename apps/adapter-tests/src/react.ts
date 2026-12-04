import { createAgent } from '@ui-sdk/react/agent'
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { Table } from '@ui-sdk-table/react/reference'
import type { Options, Person } from './people'

export { createAgent }
export function mount(target: HTMLElement, props: Options) {
	const root = createRoot(target)
	root.render(createElement(Table<Person>, props))
	return () => root.unmount()
}
