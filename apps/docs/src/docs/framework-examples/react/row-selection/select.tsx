'use client'

import { useEffect, useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { ColumnDef, TableView } from '@ui-sdk-table/core'
import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox'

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

const canSelect = (mail: Mail) => !mail.locked

function PickMark({ mixed = false }: { mixed?: boolean }) {
	return (
		<svg
			aria-hidden="true"
			width="16"
			height="16"
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={mixed ? 'M4 8h8' : 'M3.5 8.5 6.5 11.5 12.5 4.5'} />
		</svg>
	)
}

export default function Select() {
	const [controller] = useState(createTableController)
	const [view, setView] = useState<TableView>()
	useEffect(() => {
		const read = () => setView(controller.getView())
		const stop = controller.subscribe(read)
		read()
		return stop
	}, [controller])
	const [selected, setSelected] = useState<string[]>([])
	const all =
		selected.length === 0
			? false
			: selected.length === view?.selectable.length
				? true
				: 'indeterminate'
	return (
		<>
			<p role="status">{selected.length} picked</p>
			<Table
				rows={mails}
				columns={columns}
				aria-label="Inbox"
				controller={controller}
				selected={selected}
				onSelectedChange={setSelected}
				canSelect={canSelect}
				selection="multiple"
				slots={{
					'header-pick': () => (
						<Checkbox
							aria-label="Pick every mail"
							checked={all}
							onCheckedChange={(on) =>
								on === true ? controller.selectAll() : controller.clearSelection()
							}
						>
							<CheckboxIndicator>
								<PickMark mixed={all === 'indeterminate'} />
							</CheckboxIndicator>
						</Checkbox>
					),
					'col-pick': ({ row, selected: on, toggleSelected }) =>
						canSelect(row) && (
							<Checkbox
								aria-label={`Pick the mail from ${row.from}`}
								checked={on}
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
