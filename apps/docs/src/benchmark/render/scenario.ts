import type { ColumnDef } from 'ui-sdk-table-core'
import { createPeople, type Person } from '../data'

// One scene for every adapter: the same rows, columns and row height, so a
// difference between two adapters is the cost of the renderer.

export const ROW_COUNT = 50_000
export const ROW_HEIGHT = 36
export const LABEL = 'People'

/** The rows that each scene starts with. Each scene holds its own copy of the array, never of a row. */
export const people: readonly Person[] = createPeople(ROW_COUNT)

export const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name', sortable: true, editable: false, width: 240 },
	{ id: 'team', header: 'Team', sortable: true, editable: false, width: 140 },
	{ id: 'country', header: 'Country', sortable: true, editable: false, width: 140 },
	{ id: 'score', header: 'Score', sortable: true, width: 120, format: 'decimal' },
	{ id: 'joined', header: 'Joined', sortable: true, editable: false, width: 140, format: 'date' },
]

export type { Person }
