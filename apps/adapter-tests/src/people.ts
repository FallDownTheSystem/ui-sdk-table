const rows = [
	{ id: 'p-17', name: 'Lin', score: 3 },
	{ id: 'p-42', name: 'Ada', score: 2 },
]
export type Person = (typeof rows)[number]

// With `wide`, sixty more columns than the frame shows, in a column window.
export function options(onSelectedChange: (ids: string[]) => void, wide = false) {
	return {
		'aria-label': 'People',
		rows,
		columns: [
			{ id: 'name', header: 'Name', sortable: true },
			{ id: 'score', header: 'Score' },
			...Array.from({ length: wide ? 60 : 0 }, (_, index) => ({
				id: `c${index + 1}`,
				header: `Week ${index + 1}`,
				width: 100,
				value: (row: Person) => row.score * (index + 1),
			})),
		],
		columnWindow: wide,
		getRowId: (row: Person) => row.id,
		selection: 'multiple' as const,
		onSelectedChange,
	}
}

export type Options = ReturnType<typeof options>
