import { Button } from '@ui-sdk/solid/button'
import { type ColumnDef } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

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

export default function RowsWindow() {
	const controller = createTableController()

	return (
		<div class="solid-rows-window">
			<style>{`@scope (.solid-rows-window) {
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


		.frame table {border-spacing: 0;}
		.frame tr[data-sticky] > * {position: sticky; z-index: 2;}
		.frame tr[data-sticky='top'] > * {inset-block-start: var(--table-sticky-offset, 0px);}
		.frame tr[data-sticky='bottom'] > * {inset-block-end: var(--table-sticky-offset, 0px);}
		[data-slot='table-spacer'] {height: var(--table-spacer-size); padding: 0; border: 0;}
		}`}</style>
			<div>
				<Button onClick={() => controller.scrollToRow('r5000', 'center')}>Row 5,000</Button>
				<Button onClick={() => controller.scrollToRow('r1', 'start')}>First row</Button>
			</div>
			<div class="frame">
				<Table
					rows={readings}
					columns={columns}
					controller={controller}
					rowHeight={35}
					rowWindow
					stickyHeader
					aria-label="Ten thousand readings"
				/>
			</div>
		</div>
	)
}
