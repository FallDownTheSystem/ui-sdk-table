import { type ColumnDef } from '@ui-sdk-table/core'

import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

type Entry = { id: string; name: string; size?: number; children?: Entry[] }

const files: Entry[] = [
	{
		id: 'src',
		name: 'src',
		children: [
			{ id: 'src/main.ts', name: 'main.ts', size: 1.2 },
			{ id: 'src/app.vue', name: 'app.vue', size: 4.8 },
		],
	},
	{
		id: 'docs',
		name: 'docs',
		children: [{ id: 'docs/guide.md', name: 'guide.md', size: 9.5 }],
	},
	{ id: 'package.json', name: 'package.json', size: 0.9 },
]

const columns: ColumnDef<Entry>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{
		id: 'size',
		header: 'Size',
		sortable: true,
		format: 'decimal',
		formatOptions: { suffix: ' kB' },
	},
]

function button(label: string, action: () => void) {
	const el = document.createElement('button')
	el.type = 'button'
	el.textContent = label
	el.addEventListener('click', action)
	return el
}

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Entry>
	table.setAttribute('aria-label', 'Files of a project')
	table.rows = files
	table.columns = columns
	table.getChildren = (row) => row.children
	table.defaultExpanded = ['src']
	table.renderers = {
		'col-name': ({ text, expandable, expanded, toggleExpanded }) => {
			if (!expandable) return text
			const el = button(`${expanded ? '▾' : '▸'} ${text}`, toggleExpanded)
			el.setAttribute('aria-label', `Folder ${text}`)
			el.setAttribute('aria-expanded', String(expanded))
			return el
		},
	}

	host.append(table)
}
