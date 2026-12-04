import { createAgent } from '@ui-sdk/svelte/agent'
import { mount as mountComponent, unmount } from 'svelte'
import { Table } from '@ui-sdk-table/svelte/reference'
import type { Options } from './people'

export { createAgent }
export function mount(target: HTMLElement, props: Options) {
	const component = mountComponent(Table, { target, props })
	return () => unmount(component)
}
