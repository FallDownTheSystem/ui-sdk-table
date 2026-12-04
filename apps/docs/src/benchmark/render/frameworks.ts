import type { RenderFramework } from './ids'

// A glob, so the type check of the docs app does not follow these files: the
// React and Solid scenes are TSX that the configs of the framework examples check.
const scenes = import.meta.glob<{ default: unknown }>([
	'./People.vue',
	'./react/People.tsx',
	'./svelte/People.svelte',
	'./solid/People.tsx',
	'./web/people.ts',
])

function scene(path: string) {
	const load = scenes[path]
	if (!load) throw new Error(`The render benchmark has no scene ${path}.`)
	return load
}

/** The scene of the render benchmark for each adapter, mounted through the runtimes of the docs examples. */
export const renderFrameworks = {
	vue: { title: 'Vue', runtime: 'vue', load: scene('./People.vue') },
	react: { title: 'React', runtime: 'react', load: scene('./react/People.tsx') },
	svelte: { title: 'Svelte', runtime: 'svelte', load: scene('./svelte/People.svelte') },
	solid: { title: 'Solid', runtime: 'solid', load: scene('./solid/People.tsx') },
	web: { title: 'Web Components', runtime: 'web-components', load: scene('./web/people.ts') },
} as const satisfies Record<RenderFramework, unknown>
