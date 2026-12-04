export const frameworkChoices = [
	{ id: 'react', name: 'React', adapter: 'react' },
	{ id: 'vue', name: 'Vue', adapter: 'vue' },
	{ id: 'svelte', name: 'Svelte', adapter: 'svelte' },
	{ id: 'solid', name: 'Solid', adapter: 'solid' },
	{ id: 'web-components', name: 'Web Components', adapter: 'web' },
] as const

export type FrameworkId = (typeof frameworkChoices)[number]['id']
export const architectureGuide = 'table-components'
export const componentIds = [
	'component-root',
	'component-head',
	'component-header-row',
	'component-header-cell',
	'component-body',
	'component-row',
	'component-cell',
	'component-foot',
	'component-col',
	'component-plain-row',
	'component-spacer',
	'component-col-spacer',
	'component-cell-spacer',
	'component-editor',
	'component-edit-error',
	'component-fill-handle',
	'component-resizer',
] as const

export function markdownFilename(
	page: { id: string; frameworkMarkdown: boolean },
	framework: FrameworkId,
) {
	return page.frameworkMarkdown && framework !== 'vue'
		? `${page.id}.${framework}.md`
		: `${page.id}.md`
}

export const commonReferences = [
	'reference-columns',
	'reference-controller',
	'reference-view',
	'reference-messages',
	'reference-formulas',
	'reference-export',
] as const

/** One page per behavior, under a heading of its topic in the menu. `behaviors.md` lists them all with one line each. */
export const behaviorTopics = [
	{ title: 'Focus and keys', pages: ['grid-focus'] },
	{ title: 'Selection', pages: ['row-selection', 'cell-range'] },
	{
		title: 'Editing',
		pages: ['cell-editing', 'entry-mode', 'copy-and-paste', 'fill-handle', 'undo-and-redo'],
	},
	{ title: 'Columns', pages: ['column-resize', 'column-reorder', 'column-pinning'] },
	{ title: 'Rows', pages: ['row-window', 'tree-rows', 'detail-rows', 'pinned-rows'] },
	{ title: 'Rendering', pages: ['table-layout', 'slot-props', 'owned-attributes'] },
] as const

/**
 * Pages that became other pages. An old address opens the new page, so a
 * link from outside, a bookmark or an older `llms.txt` keeps working.
 */
export const movedPages: Readonly<Record<string, string>> = {
	'selection-and-keyboard': 'row-selection',
	'range-copy-and-paste': 'cell-range',
	fill: 'fill-handle',
	history: 'undo-and-redo',
	rows: 'behaviors#rows',
}

// This order drives navigation, adjacent pages, and the machine-readable docs.
export const groups: readonly {
	title: string
	inline?: boolean
	pages: readonly string[]
	topics?: typeof behaviorTopics
}[] = [
	{ title: 'Get started', inline: true, pages: ['introduction', 'installation', 'first-table'] },
	{ title: 'Frameworks', pages: frameworkChoices.map(({ id }) => id) },
	{
		title: 'Components',
		pages: [architectureGuide, ...componentIds, 'reference-implementation'],
	},
	{
		title: 'Behaviors',
		pages: ['behaviors', ...behaviorTopics.flatMap((topic) => topic.pages)],
		topics: behaviorTopics,
	},
	{
		title: 'Guides',
		pages: [
			'guides',
			'column-definitions',
			'cells-and-slots',
			'styled-table',
			'styling',
			'state-and-events',
			'controller-and-view',
			'sort-filter-and-search',
			'groups-and-totals',
			'pages-and-server-mode',
			'export',
			'versioning',
		],
	},
	{
		title: 'Data sheet',
		pages: [
			'sheet-options',
			'formats',
			'row-numbers-and-letters',
			'sheet-formulas',
			'formula-writer',
			'excel-formulas',
		],
	},
	{ title: 'Agents', pages: ['agents', 'webmcp', 'skills'] },
	{
		title: 'Reference',
		pages: [
			...frameworkChoices.map(({ id }) => `api-${id}`),
			'reference-table',
			...commonReferences,
		],
	},
]
