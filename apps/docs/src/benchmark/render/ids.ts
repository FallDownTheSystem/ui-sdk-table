/** The adapters of the render benchmark. The page of one is `?page=render-<id>`. */
export const renderFrameworkIds = ['vue', 'react', 'svelte', 'solid', 'web'] as const

export type RenderFramework = (typeof renderFrameworkIds)[number]
