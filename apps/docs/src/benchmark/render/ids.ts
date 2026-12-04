// Nothing to import: the browser tests read these in Node, where the rows of
// `scenario.ts` would be 50,000 objects built for nothing.

/** The adapters of the render benchmark. The page of one is `?page=render-<id>`. */
export const renderFrameworkIds = ['vue', 'react', 'svelte', 'solid', 'web'] as const

export type RenderFramework = (typeof renderFrameworkIds)[number]

export const ROW_COUNT = 50_000
export const ROW_HEIGHT = 36
/** The accessible name of the table of every scene. */
export const LABEL = 'People'
