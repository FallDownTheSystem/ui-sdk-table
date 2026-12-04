# Svelte: Agents

[All examples and setup](./examples.md)

## agent

```svelte title="agent.svelte"
<script lang="ts">
	import type { ColumnDef } from '@ui-sdk-table/core'
	import { Table } from '@ui-sdk-table/svelte/reference'
	import { Button } from '@ui-sdk/svelte/button'
	import { createAgent } from '@ui-sdk/svelte/agent'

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

	// The agent of UI SDK sees every component of the page that has a name, and its actions.
	const agent = createAgent()
	let answer = $state('No action yet.')

	async function act(action: string, args: unknown[]) {
		const result = await agent.act({ steps: [{ ref: 'Ships in port', action, args }] })
		answer = result.ok ? `${action} done.` : `Refused: ${result.error?.message ?? ''}`
	}
</script>

<div>
	<Button onclick={() => act('sortBy', ['tons', 'desc'])}>Heaviest first</Button>
	<Button onclick={() => act('sortBy', ['weight', 'desc'])}>Sort by weight</Button>
</div>
<p role="status">{answer}</p>
<Table rows={ships} {columns} aria-label="Ships in port" />
```
