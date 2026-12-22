import {
	ChangeDetectionStrategy,
	Component,
	computed,
	DestroyRef,
	inject,
	signal,
} from '@angular/core'
import { Checkbox, CheckboxIndicator } from '@ui-sdk/angular/checkbox'
import { type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table, TableSlot } from '@ui-sdk-table/angular/reference'

type Mail = { id: string; from: string; subject: string; locked: boolean }

const mails: Mail[] = [
	{ id: 'm1', from: 'Ada', subject: 'The plan for May', locked: false },
	{ id: 'm2', from: 'Tomas', subject: 'Invoice 1042', locked: true },
	{ id: 'm3', from: 'Maya', subject: 'Photos of the trip', locked: false },
	{ id: 'm4', from: 'Leo', subject: 'Lunch on Friday?', locked: false },
]

const columns: ColumnDef<Mail>[] = [
	// A lead column stays first, and holds the checkbox of its row.
	{ id: 'pick', header: 'Pick', lead: true, hideable: false, searchable: false },
	{ id: 'from', header: 'From' },
	{ id: 'subject', header: 'Subject' },
]

// A locked mail cannot be picked.
const canSelect = (mail: Mail) => !mail.locked

@Component({
	selector: 'app-row-selection-select',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Checkbox, CheckboxIndicator, Table, TableSlot],
	template: `
		<p role="status">{{ selected().length }} picked</p>
		<table
			uiReferenceTable
			aria-label="Inbox"
			selection="multiple"
			[rows]="mails"
			[columns]="columns"
			[controller]="controller"
			[canSelect]="canSelect"
			[(selected)]="selected"
		>
			<ng-template uiTableSlot="header-pick">
				<button
					uiCheckbox
					aria-label="Pick every mail"
					[checked]="all()"
					(checkedChange)="$event === true ? controller.selectAll() : controller.clearSelection()"
				>
					<span uiCheckboxIndicator>
						<svg
							aria-hidden="true"
							width="16"
							height="16"
							viewBox="0 0 16 16"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path
								[attr.d]="all() === 'indeterminate' ? 'M4 8h8' : 'M3.5 8.5 6.5 11.5 12.5 4.5'"
							/>
						</svg>
					</span>
				</button>
			</ng-template>
			<ng-template uiTableSlot="col-pick" [uiTableSlotRows]="mails" let-cell>
				@if (canSelect(cell.row)) {
					<button
						uiCheckbox
						[attr.aria-label]="'Pick the mail from ' + cell.row.from"
						[checked]="cell.selected"
						(checkedChange)="cell.toggleSelected()"
					>
						<span uiCheckboxIndicator>
							<svg
								aria-hidden="true"
								width="16"
								height="16"
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
							</svg>
						</span>
					</button>
				}
			</ng-template>
		</table>
	`,
})
export default class InboxTable {
	readonly mails = mails
	readonly columns = columns
	readonly canSelect = canSelect
	readonly controller = createTableController()
	readonly selected = signal<string[]>([])
	readonly all = computed(() => {
		const count = this.selected().length
		if (count === 0) return false
		return count === this.view()?.selectable.length ? true : 'indeterminate'
	})
	readonly view = signal<TableView | undefined>(undefined)

	constructor() {
		const read = () => this.view.set(this.controller.getView())
		inject(DestroyRef).onDestroy(this.controller.subscribe(read))
	}
}
