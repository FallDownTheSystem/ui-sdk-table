'use client'

import { useEffect, useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { CellFormats, ColumnDef, TableView } from '@ui-sdk-table/core'
import { Button } from '@ui-sdk/react/button'

type Fund = { id: string; fund: string; fee: number; year: number }

const funds: Fund[] = [
	{ id: 'f1', fund: 'Nordic Index', fee: 0.002, year: 0.0784 },
	{ id: 'f2', fund: 'Global Bonds', fee: 0.0035, year: -0.0136 },
	{ id: 'f3', fund: 'Small Caps', fee: 0.011, year: 0.1207 },
]

const columns: ColumnDef<Fund>[] = [
	{ id: 'fund', header: 'Fund' },
	{
		id: 'fee',
		header: 'Fee',
		format: 'decimal',
		formatOptions: { minimumFractionDigits: 4, maximumFractionDigits: 4 },
	},
	{
		id: 'year',
		header: 'One year',
		format: 'percentage',
		formatOptions: { minimumFractionDigits: 1, maximumFractionDigits: 1, showUnit: true },
	},
]

const colors = ['accent', 'alert']

const styles = `
.demo-formats-formats [data-bold] {
	font-weight: 700;
}

.demo-formats-formats [data-fill='accent'] {
	background: light-dark(#e0e7ff, #293759);
	color: light-dark(#1e3a8a, #a5b4fc);
}

.demo-formats-formats [data-color='alert'] {
	color: light-dark(#a71919, #f08a8a);
}
`

export default function Formats() {
	const [controller] = useState(createTableController)
	const [view, setView] = useState<TableView>()
	useEffect(() => {
		const read = () => setView(controller.getView())
		const stop = controller.subscribe(read)
		read()
		return stop
	}, [controller])
	const [formats, setFormats] = useState<CellFormats | undefined>({
		cells: { f2: { year: { color: 'alert' } } },
	})
	const at = view?.activeCell
	const active = at ? controller.getCellFormat(at.rowId, at.columnId) : undefined
	return (
		<div className="demo-formats-formats">
			<style>{styles}</style>
			<div>
				<Button
					aria-pressed={active?.bold === true}
					onClick={() => controller.toggleCellFormat('bold')}
				>
					Bold
				</Button>
				<Button onClick={() => controller.formatCells({ format: 'percentage', decimals: 1 })}>
					Percent
				</Button>
				<Button onClick={() => controller.formatCells({ fill: 'accent' })}>Mark</Button>
				<Button onClick={() => controller.clearCellFormats()}>Clear</Button>
			</div>
			<Table
				rows={funds}
				columns={columns}
				aria-label="Funds"
				controller={controller}
				cellFormats={formats}
				onCellFormatsChange={setFormats}
				formatColors={colors}
				cellSelection
			/>
		</div>
	)
}
