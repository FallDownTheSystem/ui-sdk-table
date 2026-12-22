import { ChangeDetectionStrategy, Component, signal } from '@angular/core'
import { applyEdits } from '@ui-sdk-table/core'
import type { TableCellEdit } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'
import { people, sceneProps, type Person } from '../scenario'

@Component({
	selector: 'app-people',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table],
	template: `
		<div class="scroller render-frame">
			<table
				uiReferenceTable
				[attr.aria-label]="props['aria-label']"
				[rows]="rows()"
				[columns]="props.columns"
				[rowHeight]="props.rowHeight"
				[rowWindow]="props.rowWindow"
				[stickyHeader]="props.stickyHeader"
				[editable]="props.editable"
				(cellEdit)="edit($event)"
			></table>
		</div>
	`,
})
export default class PeopleScene {
	readonly props = sceneProps
	readonly rows = signal<readonly Person[]>(people)

	edit(change: TableCellEdit<Person>) {
		this.rows.update((rows) => applyEdits(rows, change.value))
	}
}
