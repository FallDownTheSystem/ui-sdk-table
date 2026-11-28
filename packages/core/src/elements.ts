import type { table } from './table'

/** Native elements shared by the table renderers. A header uses the cell slot with a th. */
export const tableElements = {
	root: 'table',
	head: 'thead',
	body: 'tbody',
	foot: 'tfoot',
	col: 'col',
	'header-row': 'tr',
	'plain-row': 'tr',
	spacer: 'tr',
	row: 'tr',
	cell: 'td',
	editor: 'input',
	'edit-error': 'span',
	'fill-handle': 'span',
	resizer: 'span',
} as const satisfies Record<keyof typeof table.slots, keyof HTMLElementTagNameMap>
