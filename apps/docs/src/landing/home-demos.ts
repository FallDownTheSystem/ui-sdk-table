import { tiles } from '../sink/registry'

function demo(id: string, title: string, second: string, note: string, phone = false) {
	const tile = tiles.find((item) => item.id === id)
	if (!tile)
		throw new Error(
			`Unknown homepage demo ${id}. Available demos: ${tiles.map((item) => item.id).join(', ')}`,
		)
	return {
		id,
		title,
		second,
		name: [title, second].filter(Boolean).join(' '),
		note,
		phone,
		component: tile.demo,
	}
}
export const starters = [
	demo('sort-two-columns', 'Sort', 'Order', 'Click a heading. Shift-click to add a sort.', true),
	demo('filter-search', 'Global', 'Search', 'Type a name to filter every row.', true),
	demo('edit-price', 'Price', 'Editor', 'Press Enter to edit or save a price.', true),
	demo('edit-switch', 'Switch', '', 'Toggle a value in place.'),
	demo('columns-resize', 'Resize', '', 'Drag a column edge.', true),
	demo('filter-range', 'Range', '', 'Filter a column by its limits.'),
	demo('rows-pages', 'Page', 'Control', 'Move to the next page of rows.', true),
	demo('rows-detail', 'Row', 'Detail', 'Open a row to see its details.'),
	demo('rows-select', 'Select', '', 'Pick one row or several.'),
	demo('columns-hide', 'Column', 'Picker', 'Choose which columns to show.'),
	demo('edit-day', 'Date', 'Field', 'Edit a date in its cell.', true),
	demo('sort-mode', 'Sort', 'Mode', 'Change the way a column sorts.'),
	demo('edit-paste', 'Paste', 'Cells', 'Paste a block of values.'),
	demo('rows-tree', 'File', 'Tree', 'Open a folder to see its files.'),
	demo('sheet-undo', 'Edit', 'History', 'Undo or redo a sheet edit.'),
]
export const builds = [
	demo('group-totals', 'Order book', '', 'Group orders by city and read the totals.', true),
	demo('edit-range', 'Box office', '', 'Select seats across shows and days.', true),
	demo('more-agent', 'Agent console', '', 'Run an action against a live table.', true),
	demo('formula-sheet', 'Spreadsheet', '', 'Edit a formula and inspect its result.', true),
	demo('server-pages', 'Server pages', '', 'Request one page of records at a time.', true),
	demo('sheet-fill', 'Fill series', '', 'Extend a range with its fill handle.', true),
]
export type HomeDemo = (typeof starters)[number]
