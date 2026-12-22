export const frameworkChoices = [
	{ id: 'react', name: 'React', adapter: 'react' },
	{ id: 'vue', name: 'Vue', adapter: 'vue' },
	{ id: 'svelte', name: 'Svelte', adapter: 'svelte' },
	{ id: 'solid', name: 'Solid', adapter: 'solid' },
	{ id: 'angular', name: 'Angular', adapter: 'angular' },
	{ id: 'web-components', name: 'Web Components', adapter: 'web' },
] as const

export type FrameworkId = (typeof frameworkChoices)[number]['id']
/** The framework of a visitor who chose none: the header, its links and the folders of the frameworks name it. */
export const defaultFramework: FrameworkId = 'vue'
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

/**
 * The Markdown file of a page under a name, its id unless the caller gives
 * another (the address of the page): `<name>.md`, and `<name>.<framework>.md`
 * for a page that differs by framework.
 */
export function markdownFilename(
	page: { id: string; frameworkMarkdown: boolean },
	framework: FrameworkId,
	name = page.id,
) {
	return page.frameworkMarkdown && framework !== 'vue' ? `${name}.${framework}.md` : `${name}.md`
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

/** The parts of the site. Each has its own sidebar, which lists the groups of that section only. */
export const sections = [
	{ id: 'docs', title: 'Docs' },
	{ id: 'components', title: 'Components' },
	{ id: 'behaviors', title: 'Behaviors' },
	{ id: 'reference', title: 'Reference' },
] as const

export type SectionId = (typeof sections)[number]['id']

// This order drives navigation, adjacent pages, and the machine-readable docs.
// The address of a page is the `path` of its group and its id without a prefix
// that the group names already (`component-root` is `docs/components/root`).
// The `index` page of a group stands at the path itself.
export const groups: readonly {
	title: string
	section: SectionId
	path: string
	index?: string
	strip?: readonly string[]
	inline?: boolean
	pages: readonly string[]
	topics?: typeof behaviorTopics
}[] = [
	{
		title: 'Get started',
		section: 'docs',
		path: 'docs',
		index: 'introduction',
		inline: true,
		pages: ['introduction', 'installation', 'first-table'],
	},
	{
		title: 'Frameworks',
		section: 'docs',
		path: 'docs/frameworks',
		pages: frameworkChoices.map(({ id }) => id),
	},
	{
		title: 'Guides',
		section: 'docs',
		path: 'docs/guides',
		index: 'guides',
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
		section: 'docs',
		path: 'docs/data-sheet',
		strip: ['sheet-'],
		pages: [
			'sheet-options',
			'formats',
			'row-numbers-and-letters',
			'sheet-formulas',
			'formula-writer',
			'excel-formulas',
		],
	},
	{
		title: 'Agents',
		section: 'docs',
		path: 'docs/agents',
		index: 'agents',
		pages: ['agents', 'webmcp', 'skills'],
	},
	{
		title: 'Components',
		section: 'components',
		path: 'docs/components',
		index: architectureGuide,
		strip: ['component-'],
		pages: [architectureGuide, ...componentIds, 'reference-implementation'],
	},
	{
		title: 'Behaviors',
		section: 'behaviors',
		path: 'docs/behaviors',
		index: 'behaviors',
		pages: ['behaviors', ...behaviorTopics.flatMap((topic) => topic.pages)],
		topics: behaviorTopics,
	},
	{
		title: 'Reference',
		section: 'reference',
		path: 'docs/reference',
		strip: ['api-', 'reference-'],
		pages: [
			...frameworkChoices.map(({ id }) => `api-${id}`),
			'reference-table',
			...commonReferences,
		],
	},
]
