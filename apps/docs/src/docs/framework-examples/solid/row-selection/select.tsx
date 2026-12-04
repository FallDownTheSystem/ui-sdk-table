import { Checkbox, CheckboxIndicator } from '@ui-sdk/solid/checkbox'
import { createMemo, createSignal, onSettled } from 'solid-js'
import { type ColumnDef, type TableView } from '@ui-sdk-table/core'
import { createTableController } from '@ui-sdk-table/solid'
import { Table } from '@ui-sdk-table/solid/reference'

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

function PickMark(props: { mixed?: boolean }) {
	return (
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
			<path d={props.mixed ? 'M4 8h8' : 'M3.5 8.5 6.5 11.5 12.5 4.5'} />
		</svg>
	)
}

export default function SelectionAndKeyboardSelect() {
	const controller = createTableController()
	const [view, setView] = createSignal<TableView>()
	onSettled(() => {
		const read = () => setView(controller.getView())
		read()
		return controller.subscribe(read)
	})
	const [selected, setSelected] = createSignal<string[]>([])

	const all = createMemo(() => {
		const open = view()?.selectable.length ?? 0
		if (selected().length === 0) return false
		return selected().length === open ? true : 'indeterminate'
	})

	return (
		<>
			<p role="status">{selected().length} picked</p>
			<Table
				selected={selected()}
				onSelectedChange={(next) => setSelected(next)}
				rows={mails}
				columns={columns}
				controller={controller}
				canSelect={canSelect}
				selection="multiple"
				aria-label="Inbox"
				slots={{
					'header-pick': () => (
						<Checkbox
							checked={all()}
							aria-label="Pick every mail"
							onCheckedChange={(on) =>
								on === true ? controller.selectAll() : controller.clearSelection()
							}
						>
							<CheckboxIndicator>
								<PickMark mixed={all() === 'indeterminate'} />
							</CheckboxIndicator>
						</Checkbox>
					),
					'col-pick': ({ row, selected: on, toggleSelected }) =>
						canSelect(row) && (
							<Checkbox
								checked={on}
								aria-label={`Pick the mail from ${row.from}`}
								onCheckedChange={() => toggleSelected()}
							>
								<CheckboxIndicator>
									<PickMark />
								</CheckboxIndicator>
							</Checkbox>
						),
				}}
			/>
		</>
	)
}
