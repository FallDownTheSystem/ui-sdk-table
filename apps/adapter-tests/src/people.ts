const rows = [
	{ id: 'p-17', name: 'Lin', score: 3 },
	{ id: 'p-42', name: 'Ada', score: 2 },
]
export type Person = (typeof rows)[number]

export function options(onSelectedChange: (ids: string[]) => void) {
	return {
		'aria-label': 'People',
		rows,
		columns: [
			{ id: 'name', header: 'Name', sortable: true },
			{ id: 'score', header: 'Score' },
		],
		getRowId: (row: Person) => row.id,
		selection: 'multiple' as const,
		onSelectedChange,
	}
}

export type Options = ReturnType<typeof options>
