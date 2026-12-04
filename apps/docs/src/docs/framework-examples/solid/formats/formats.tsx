import { Button } from '@ui-sdk/solid/button'
import { createMemo, createSignal, onSettled } from 'solid-js'
import {
	type CellFormat,
	type CellFormats,
	type ColumnDef,
	type TableView,
} from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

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

export default function FormatsFormats() {
	const controller = createTableController()
	const [view, setView] = createSignal<TableView>()
	onSettled(() => {
		const read = () => setView(controller.getView())
		read()
		return controller.subscribe(read)
	})
	// Formats are plain data that the app saves with its document.
	const [formats, setFormats] = createSignal<CellFormats | undefined>({
		cells: { f2: { year: { color: 'alert' } } },
	})

	// The format of the active cell gives the pressed state of the buttons.
	const active = createMemo<CellFormat>(() => {
		const at = view()?.activeCell
		void formats()
		return at ? controller.getCellFormat(at.rowId, at.columnId) : {}
	})

	return (
		<div class="solid-formats-formats">
			<style>{`@scope (.solid-formats-formats) {
		[data-bold] {font-weight: bold;}
		[data-fill='accent'] {background: light-dark(#dbeafe, #223758); color: light-dark(#172554, #bfdbfe);}
		[data-color='alert'] {color: light-dark(#9f1239, #fda4af);}
		td[data-selected] {background-color: Highlight; color: HighlightText;}
		[data-slot='table-fill-handle'] {display: block; position: absolute; inset-block-end: 0; inset-inline-end: 0; width: 8px; height: 8px; background: Highlight; cursor: crosshair; touch-action: none;}
		td:has([data-slot='table-fill-handle']) {position: relative;}
		}`}</style>
			<div>
				<Button
					aria-pressed={active().bold === true ? 'true' : 'false'}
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
				cellFormats={formats()}
				onCellFormatsChange={(next) => setFormats(next)}
				rows={funds}
				columns={columns}
				controller={controller}
				formatColors={['accent', 'alert']}
				cellSelection
				aria-label="Funds"
			/>
		</div>
	)
}
