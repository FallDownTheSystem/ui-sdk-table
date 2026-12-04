'use client'

import { useEffect, useState } from 'react'
import { createTableController } from '@ui-sdk-table/react'
import { Table } from '@ui-sdk-table/react/reference'
import type { CellRef, ColumnDef } from '@ui-sdk-table/core'

type Week = {
	id: string
	name: string
	mon: string
	tue: string
	wed: string
	thu: string
	fri: string
}

const columns: ColumnDef<Week>[] = [
	{ id: 'name', header: 'Name' },
	{ id: 'mon', header: 'Mon' },
	{ id: 'tue', header: 'Tue' },
	{ id: 'wed', header: 'Wed' },
	{ id: 'thu', header: 'Thu' },
	{ id: 'fri', header: 'Fri' },
]

const roster: Week[] = [
	{ id: 'ada', name: 'Ada', mon: 'Early', tue: 'Early', wed: 'Off', thu: 'Late', fri: 'Late' },
	{ id: 'ben', name: 'Ben', mon: 'Late', tue: 'Off', wed: 'Early', thu: 'Early', fri: 'Night' },
	{ id: 'cleo', name: 'Cleo', mon: 'Night', tue: 'Night', wed: 'Late', thu: 'Off', fri: 'Early' },
	{ id: 'dev', name: 'Dev', mon: 'Off', tue: 'Late', wed: 'Night', thu: 'Night', fri: 'Off' },
]

// The view names the active cell by id, so the line reads it from the data.
function describe(cell: CellRef | null | undefined) {
	if (!cell) return 'No shift is active.'
	const person = roster.find((row) => row.id === cell.rowId)
	const day = columns.find((column) => column.id === cell.columnId)
	return `${person?.name}, ${day?.header}`
}

export default function Roster() {
	const [controller] = useState(createTableController)
	const [active, setActive] = useState<CellRef | null>(null)
	useEffect(() => {
		const read = () => setActive(controller.getView()?.activeCell ?? null)
		const stop = controller.subscribe(read)
		read()
		return stop
	}, [controller])
	return (
		<>
			<Table rows={roster} columns={columns} aria-label="Shift roster" controller={controller} />
			<p data-testid="active">Active: {describe(active)}</p>
		</>
	)
}
