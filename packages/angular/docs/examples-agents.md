# Angular: Agents

[All examples and setup](./examples.md)

## agent

```angular-ts title="agent.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { createAgent } from '@ui-sdk/angular/agent'
import { Button } from '@ui-sdk/angular/button'
import { type ColumnDef } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/angular/reference'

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

@Component({
	selector: 'app-agents-agent',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Button, Table],
	template: `
		<div>
			<button uiButton (click)="act('sortBy', ['tons', 'desc'])">Heaviest first</button>
			<button uiButton (click)="act('sortBy', ['weight', 'desc'])">Sort by weight</button>
		</div>
		<p role="status">{{ answer() }}</p>
		<table uiReferenceTable aria-label="Ships in port" [rows]="ships" [columns]="columns"></table>
	`,
})
export default class ShipsTable {
	readonly ships = ships
	readonly columns = columns
	readonly answer = signal('No action yet.')
	// The agent of UI SDK sees every component of the page that has a name, and its actions.
	readonly #agent = createAgent()

	async act(action: string, args: unknown[]) {
		const result = await this.#agent.act({ steps: [{ ref: 'Ships in port', action, args }] })
		this.answer.set(result.ok ? `${action} done.` : `Refused: ${result.error?.message ?? ''}`)
	}
}
```
