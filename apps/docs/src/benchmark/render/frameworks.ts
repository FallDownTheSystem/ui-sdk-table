import type { RenderFramework } from './ids'

type Scene = () => Promise<{ default: unknown }>

// A glob, so the type check of the docs app does not follow these files: the
// React and Solid scenes are TSX of their own, with a tsconfig of their own.
const scenes = import.meta.glob<{ default: unknown }>([
	'./react/People.tsx',
	'./svelte/People.svelte',
	'./solid/People.tsx',
	'./web/people.ts',
])

function scene(path: string): Scene {
	const load = scenes[path]
	if (!load) throw new Error(`The render benchmark has no scene ${path}.`)
	return load
}

/** The scene of the render benchmark for each adapter. Vue renders in the app itself; the others mount through the runtimes of the docs examples. */
export const renderFrameworks = {
	vue: { title: 'Vue', runtime: undefined, load: undefined },
	react: { title: 'React', runtime: 'react', load: scene('./react/People.tsx') },
	svelte: { title: 'Svelte', runtime: 'svelte', load: scene('./svelte/People.svelte') },
	solid: { title: 'Solid', runtime: 'solid', load: scene('./solid/People.tsx') },
	web: { title: 'Web Components', runtime: 'web-components', load: scene('./web/people.ts') },
} as const satisfies Record<RenderFramework, unknown>
