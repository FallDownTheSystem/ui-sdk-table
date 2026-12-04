import { render } from '@solidjs/web'
import { createAgent } from '@ui-sdk/solid/agent'
import { Table } from '@ui-sdk-table/solid/reference'
import type { Options } from './people'

export { createAgent }
export function mount(target: HTMLElement, props: Options) {
	return render(() => <Table {...props} />, target)
}
