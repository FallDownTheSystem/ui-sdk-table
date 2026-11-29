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

// This order drives navigation, adjacent pages, and the machine-readable docs.
export const groups: readonly { title: string; inline?: boolean; pages: readonly string[] }[] = [
	{ title: 'Get started', inline: true, pages: ['introduction', 'installation', 'first-table'] },
	{ title: 'Frameworks', pages: frameworkChoices.map(({ id }) => id) },
	{
		title: 'Components',
		pages: [architectureGuide, ...componentIds, 'reference-implementation'],
	},
	{
		title: 'Behaviors',
		pages: [
			'behaviors',
			'selection-and-keyboard',
			'cell-editing',
			'range-copy-and-paste',
			'fill',
			'history',
		],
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
			'rows',
			'export',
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
