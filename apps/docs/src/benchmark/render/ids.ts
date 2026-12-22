// Nothing to import: the browser tests read these in Node, where the rows of
// `scenario.ts` would be 50,000 objects built for nothing.

/** The adapters of the render benchmark. The page of one is `test/render-<id>`. */
export const renderFrameworkIds = ['vue', 'react', 'svelte', 'solid', 'angular', 'web'] as const

export type RenderFramework = (typeof renderFrameworkIds)[number]

export const renderFrameworkTitles: Readonly<Record<RenderFramework, string>> = {
	vue: 'Vue',
	react: 'React',
	svelte: 'Svelte',
	solid: 'Solid',
	angular: 'Angular',
	web: 'Web Components',
}

export const ROW_COUNT = 50_000
export const ROW_HEIGHT = 36
/** The accessible name of the table of every scene. */
export const LABEL = 'People'
