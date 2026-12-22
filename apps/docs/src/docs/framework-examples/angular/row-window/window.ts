import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core'
import { Button } from '@ui-sdk/angular/button'
import { type ColumnDef } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/angular'
import { Table } from '@ui-sdk-table/angular/reference'

type Reading = { id: string; number: number; sensor: string; value: number }

const SENSORS = ['North', 'East', 'South', 'West']
const readings: Reading[] = Array.from({ length: 10_000 }, (_, index) => ({
	id: `r${index + 1}`,
	number: index + 1,
	sensor: SENSORS[index % SENSORS.length] ?? '',
	value: (index * 7919) % 1000,
}))

const columns: ColumnDef<Reading>[] = [
	{ id: 'number', header: 'Row', format: 'integer' },
	{ id: 'sensor', header: 'Sensor' },
	{ id: 'value', header: 'Value', format: 'integer' },
]

@Component({
	selector: 'app-row-window-window',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Button, Table],
	styles: `
		@scope (.angular-rows-window) {
			.frame {
				block-size: 280px;
				overflow: auto;
				border: 1px solid light-dark(#e4e4e7, #3a3937);
			}

			.frame tr[data-sticky] > * {
				background: light-dark(#fff, #1a1a19);
			}

			.frame [data-slot='table-row'] {
				block-size: var(--table-row-height);
			}

			.frame table {
				border-spacing: 0;
			}
			.frame tr[data-sticky] > * {
				position: sticky;
				z-index: 2;
			}
			.frame tr[data-sticky='top'] > * {
				inset-block-start: var(--table-sticky-offset, 0px);
			}
			.frame tr[data-sticky='bottom'] > * {
				inset-block-end: var(--table-sticky-offset, 0px);
			}
			[data-slot='table-spacer'] {
				height: var(--table-spacer-size);
				padding: 0;
				border: 0;
			}
		}
	`,
	template: `
		<div class="angular-rows-window">
			<div>
				<button uiButton (click)="controller.scrollToRow('r5000', 'center')">Row 5,000</button>
				<button uiButton (click)="controller.scrollToRow('r1', 'start')">First row</button>
			</div>
			<div class="frame">
				<table
					uiReferenceTable
					aria-label="Ten thousand readings"
					rowWindow
					stickyHeader
					[rowHeight]="35"
					[rows]="readings"
					[columns]="columns"
					[controller]="controller"
				></table>
			</div>
		</div>
	`,
})
export default class ReadingsTable {
	readonly readings = readings
	readonly columns = columns
	readonly controller = createTableController()
}
