import { ChangeDetectionStrategy, Component } from '@angular/core'
import { type ColumnDef } from '@ui-sdk-table/core'
import { Table, TableSlot } from '@ui-sdk-table/angular/reference'

type Entry = { id: string; name: string; size?: number; children?: Entry[] }

const files: Entry[] = [
	{
		id: 'src',
		name: 'src',
		children: [
			{ id: 'src/main.ts', name: 'main.ts', size: 1.2 },
			{ id: 'src/app.tsx', name: 'app.tsx', size: 4.8 },
		],
	},
	{
		id: 'docs',
		name: 'docs',
		children: [{ id: 'docs/guide.md', name: 'guide.md', size: 9.5 }],
	},
	{ id: 'package.json', name: 'package.json', size: 0.9 },
]

const getChildren = (entry: Entry) => entry.children

const columns: ColumnDef<Entry>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{
		id: 'size',
		header: 'Size',
		sortable: true,
		format: 'decimal',
		formatOptions: { suffix: ' kB' },
	},
]

@Component({
	selector: 'app-tree-rows-tree',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table, TableSlot],
	template: `
		<table
			uiReferenceTable
			aria-label="Files of a project"
			[rows]="files"
			[columns]="columns"
			[getChildren]="getChildren"
			[defaultExpanded]="expanded"
		>
			<ng-template uiTableSlot="col-name" let-cell>
				@if (cell.expandable) {
					<button
						type="button"
						[attr.aria-expanded]="cell.expanded"
						[attr.aria-label]="'Folder ' + cell.text"
						(click)="cell.toggleExpanded()"
					>
						{{ cell.expanded ? '▾' : '▸' }}
					</button>
				}
				{{ cell.text }}
			</ng-template>
		</table>
	`,
})
export default class FilesTree {
	readonly files = files
	readonly columns = columns
	readonly getChildren = getChildren
	readonly expanded = ['src']
}
