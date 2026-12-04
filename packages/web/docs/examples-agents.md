# Web Components: Agents

[All examples and setup](./examples.md)

## agent

```ts title="agent.ts"
import { type ColumnDef } from '@ui-sdk-table/core'
import { createAgent } from '@ui-sdk/web/agent'
import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Ship = { id: string; name: string; port: string; tons: number }

const ships: Ship[] = [
	{ id: 's1', name: 'Northern Star', port: 'Bergen', tons: 3200 },
	{ id: 's2', name: 'Blue Heron', port: 'Rotterdam', tons: 5100 },
	{ id: 's3', name: 'Sea Lark', port: 'Bergen', tons: 1800 },
]

const columns: ColumnDef<Ship>[] = [
	{ id: 'name', header: 'Ship', sortable: true },
	{ id: 'port', header: 'Port', sortable: true },
	{ id: 'tons', header: 'Tons', sortable: true, format: 'integer' },
]

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Ship>
	table.setAttribute('aria-label', 'Ships in port')
	table.rows = ships
	table.columns = columns

	const status = document.createElement('p')
	status.setAttribute('role', 'status')
	host.append(status)
	status.textContent = 'No action yet.'
	host.append(table)
	const agent = createAgent()
	async function sort(id: string) {
		const result = await agent.act({
			steps: [{ ref: 'Ships in port', action: 'sortBy', args: [id, 'desc'] }],
		})
		status.textContent = result.ok ? 'sortBy done.' : `Refused: ${result.error?.message ?? ''}`
	}
	host.prepend(
		button('Heaviest first', () => {
			void sort('tons')
		}),
		button('Sort by weight', () => {
			void sort('weight')
		}),
	)
}
```
