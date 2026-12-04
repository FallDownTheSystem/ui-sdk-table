import { type ColumnDef } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/solid/reference'

type Entry = { id: string; name: string; size?: number; children?: Entry[] }

const files: Entry[] = [
	{
		id: 'src',
		name: 'src',
		children: [
			{ id: 'src/main.ts', name: 'main.ts', size: 1.2 },
			{ id: 'src/app.tsx', name: 'app.tsx', size: 4.8 },
		],
	},
	{
		id: 'docs',
		name: 'docs',
		children: [{ id: 'docs/guide.md', name: 'guide.md', size: 9.5 }],
	},
	{ id: 'package.json', name: 'package.json', size: 0.9 },
]

const getChildren = (entry: Entry) => entry.children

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

export default function RowsTree() {
	return (
		<Table
			rows={files}
			columns={columns}
			getChildren={getChildren}
			defaultExpanded={['src']}
			aria-label="Files of a project"
			slots={{
				'col-name': ({ text, expandable, expanded, toggleExpanded }) => (
					<>
						{expandable && (
							<button
								type="button"
								aria-expanded={expanded ? 'true' : 'false'}
								aria-label={`Folder ${text}`}
								onClick={toggleExpanded}
							>
								{expanded ? '▾' : '▸'}
							</button>
						)}{' '}
						{text}
					</>
				),
			}}
		/>
	)
}
