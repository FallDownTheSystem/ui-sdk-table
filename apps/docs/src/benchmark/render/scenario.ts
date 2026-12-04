import type { ColumnDef } from '@ui-sdk-table/core'
import { createPeople, type Person } from '../data'
import { LABEL, ROW_COUNT, ROW_HEIGHT } from './ids'

// One scene for every adapter: the same rows, columns and row height, so a
// difference between two adapters is the cost of the renderer.

/** The rows that each scene starts with. Each scene holds its own copy of the array, never of a row. */
export const people: readonly Person[] = createPeople(ROW_COUNT)

const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name', sortable: true, editable: false, width: 240 },
	{ id: 'team', header: 'Team', sortable: true, editable: false, width: 140 },
	{ id: 'country', header: 'Country', sortable: true, editable: false, width: 140 },
	{ id: 'score', header: 'Score', sortable: true, width: 120, format: 'decimal' },
	{ id: 'joined', header: 'Joined', sortable: true, editable: false, width: 140, format: 'date' },
]

/** The props of the `Table` of every scene. A scene adds only its rows and `onCellEdit`. */
export const sceneProps = {
	columns,
	rowHeight: ROW_HEIGHT,
	rowWindow: true,
	stickyHeader: true,
	editable: true,
	'aria-label': LABEL,
}

export type { Person }
