import {
	afterEveryRender,
	ChangeDetectionStrategy,
	Component,
	createComponent,
	NgZone,
	provideCheckNoChangesConfig,
	provideZoneChangeDetection,
	provideZonelessChangeDetection,
	signal,
	type Type,
} from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { applyEdits, type TableController } from '@ui-sdk-table/core'
import {
	createTableController,
	TableBody,
	TableCell,
	TableEditor,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRoot,
	TableRow,
	type ColumnDef,
	type SortRule,
	type TableCellEdit,
	type TableChange,
} from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

// The same owner for each way an Angular app detects changes: signals without
// and with Zone.js, and plain fields, which only Zone.js follows.

type Person = { id: string; name: string; team: string; score: number }
const people: Person[] = [
	{ id: 'lin', name: 'Lin', team: 'Design', score: 3 },
	{ id: 'ada', name: 'Ada', team: 'Platform', score: 2 },
	{ id: 'tomas', name: 'Tomas', team: 'Design', score: 5 },
]
const maya: Person = { id: 'maya', name: 'Maya', team: 'Support', score: 9 }
const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name', sortable: true, editable: false },
	{ id: 'team', header: 'Team', sortable: true, editable: false },
	{ id: 'score', header: 'Score', sortable: true, format: 'integer', aggregate: 'sum' },
]

let renders = 0

class Tables {
	readonly columns = columns
	readonly reference = createTableController()
	readonly parts = createTableController()

	constructor() {
		afterEveryRender(() => renders++)
	}

	refuse(change: TableChange<string[]>) {
		if (change.value.includes('lin')) change.cancel()
	}
}

@Component({
	selector: 'app-signals',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		Table,
		TableBody,
		TableCell,
		TableEditor,
		TableHead,
		TableHeaderCell,
		TableHeaderRow,
		TableRoot,
		TableRow,
	],
	template: `
		<button type="button" (click)="add()">Add Maya</button>
		<output aria-label="Selected">{{ selected().join(', ') }}</output>
		<output aria-label="Sorted">{{ sort()[0]?.id }}</output>
		<table
			uiReferenceTable
			aria-label="People"
			selection="multiple"
			sheet
			resizable
			[rows]="rows()"
			[columns]="columns"
			[controller]="reference"
			[(selected)]="selected"
			[(sort)]="sort"
			(beforeSelectedChange)="refuse($event)"
			(cellEdit)="edit($event)"
		></table>
		<table
			uiTable
			#table="uiTable"
			aria-label="Parts"
			editable
			[rows]="rows()"
			[columns]="columns"
			[controller]="parts"
			(cellEdit)="edit($event)"
		>
			<thead uiTableHead>
				<tr uiTableHeaderRow value="head" [index]="0">
					@for (column of columns; track column.id) {
						<th uiTableHeaderCell header [value]="'h:' + column.id" [row]="0" [col]="$index">
							{{ column.header }}
						</th>
					}
				</tr>
			</thead>
			<tbody uiTableBody>
				@for (entry of table.body().rows; track entry.id) {
					@let index = table.body().headerRowCount + $index;
					@if (entry.node.kind === 'row') {
						<tr uiTableRow [value]="entry.id" [index]="index">
							<td uiTableCell [value]="key(entry.id, 'name')" [row]="index" [col]="0">
								{{ entry.node.row.name }}
							</td>
							<td uiTableCell [value]="key(entry.id, 'team')" [row]="index" [col]="1">
								{{ entry.node.row.team }}
							</td>
							<td
								uiTableCell
								#cell="uiTableCell"
								[value]="key(entry.id, 'score')"
								[row]="index"
								[col]="2"
							>
								@if (cell.state().editing) {
									<input uiTableEditor [value]="key(entry.id, 'score')" />
								} @else {
									{{ entry.node.row.score }}
								}
							</td>
						</tr>
					}
				}
			</tbody>
		</table>
	`,
})
class Signals extends Tables {
	readonly key = (row: string, column: string) => JSON.stringify([row, column])
	readonly rows = signal(people)
	readonly selected = signal<string[]>([])
	readonly sort = signal<readonly SortRule[]>([])

	add() {
		this.rows.update((rows) => [...rows, maya])
	}

	edit(change: TableCellEdit<Person>) {
		this.rows.update((rows) => applyEdits(rows, change.value))
	}
}

@Component({
	selector: 'app-fields',
	changeDetection: ChangeDetectionStrategy.Default,
	imports: [Table],
	template: `
		<button type="button" (click)="add()">Add Maya</button>
		<output aria-label="Selected">{{ selected.join(', ') }}</output>
		<output aria-label="Sorted">{{ sort[0]?.id }}</output>
		<table
			uiReferenceTable
			aria-label="People"
			selection="multiple"
			sheet
			resizable
			[rows]="rows"
			[columns]="columns"
			[controller]="reference"
			[(selected)]="selected"
			[(sort)]="sort"
			(beforeSelectedChange)="refuse($event)"
			(cellEdit)="edit($event)"
		></table>
	`,
})
class Fields extends Tables {
	rows = people
	selected: string[] = []
	sort: readonly SortRule[] = []

	add() {
		this.rows = [...this.rows, maya]
	}

	edit(change: TableCellEdit<Person>) {
		this.rows = applyEdits(this.rows, change.value)
	}
}

declare global {
	interface Window {
		angularTest: {
			zone: boolean
			renders: () => number
			stable: () => Promise<void>
			tables: TableController[]
		}
	}
}

export async function start(host: HTMLElement, mode: string) {
	const modes: Record<string, Type<Tables>> = {
		zoneless: Signals,
		'zone-signals': Signals,
		'zone-fields': Fields,
	}
	const owner = modes[mode]
	if (!owner) throw new Error(`Unknown mode ${mode}. Use ${Object.keys(modes).join(', ')}.`)
	const app = await createApplication({
		providers: [
			mode === 'zoneless' ? provideZonelessChangeDetection() : provideZoneChangeDetection(),
			// Also reads the OnPush components again, so a value that changes in a render is an error.
			provideCheckNoChangesConfig({ exhaustive: true }),
		],
	})
	const zone = app.injector.get(NgZone)
	const element = host.appendChild(document.createElement('div'))
	const ref = zone.run(() => {
		const ref = createComponent(owner, { environmentInjector: app.injector, hostElement: element })
		app.attachView(ref.hostView)
		return ref
	})
	window.angularTest = {
		zone: zone instanceof NgZone,
		renders: () => renders,
		stable: () => app.whenStable(),
		tables: [ref.instance.reference, ...(owner === Signals ? [ref.instance.parts] : [])],
	}
}
