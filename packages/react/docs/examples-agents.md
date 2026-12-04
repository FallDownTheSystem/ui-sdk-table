# React: Agents

[All examples and setup](./examples.md)

## agent

```tsx title="agent.tsx"
'use client'

import { useState } from 'react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef } from '@ui-sdk-table/core'
import { createAgent } from '@ui-sdk/react/agent'
import { Button } from '@ui-sdk/react/button'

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

export default function Agent() {
	const [agent] = useState(() => createAgent())
	const [answer, setAnswer] = useState('No action yet.')
	async function act(column: string) {
		const result = await agent.act({
			steps: [{ ref: 'Ships in port', action: 'sortBy', args: [column, 'desc'] }],
		})
		setAnswer(result.ok ? 'sortBy done.' : `Refused: ${result.error?.message ?? ''}`)
	}
	return (
		<>
			<div>
				<Button onClick={() => act('tons')}>Heaviest first</Button>
				<Button onClick={() => act('weight')}>Sort by weight</Button>
			</div>
			<p role="status">{answer}</p>
			<Table rows={ships} columns={columns} aria-label="Ships in port" />
		</>
	)
}
```
