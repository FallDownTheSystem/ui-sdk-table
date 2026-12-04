'use client'

import { useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef } from '@ui-sdk-table/core'
import { Button } from '@ui-sdk/react/button'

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

const styles = `
.demo-rows-window .frame {
	block-size: 280px;
	overflow: auto;
	border: 1px solid var(--line,GrayText);
}

.demo-rows-window tr[data-sticky] > * {
	position: sticky;
	inset-block-start: var(--table-sticky-offset, 0);
	z-index: 1;
	background: var(--background, Canvas);
}

.demo-rows-window [data-slot='table-spacer'] {
	block-size: var(--table-spacer-size);
	padding: 0;
	border: 0;
}

.demo-rows-window [data-slot='table-row'] {
	block-size: var(--table-row-height);
}
`

export default function Window() {
	const [controller] = useState(createTableController)
	return (
		<div className="demo-rows-window">
			<style>{styles}</style>
			<div>
				<Button onClick={() => controller.scrollToRow('r5000', 'center')}>Row 5,000</Button>
				<Button onClick={() => controller.scrollToRow('r1', 'start')}>First row</Button>
			</div>
			<div className="frame">
				<Table
					rows={readings}
					columns={columns}
					aria-label="Ten thousand readings"
					controller={controller}
					rowHeight={35}
					rowWindow
					stickyHeader
				/>
			</div>
		</div>
	)
}
