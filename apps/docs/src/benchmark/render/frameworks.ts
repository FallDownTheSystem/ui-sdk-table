import { renderFrameworkTitles as titles, type RenderFramework } from './ids'

// A glob, so the type check of the docs app does not follow these files: the
// scenes of the other frameworks are files that the configs of the framework examples check.
const scenes = import.meta.glob<{ default: unknown }>([
	'./People.vue',
	'./react/People.tsx',
	'./svelte/People.svelte',
	'./solid/People.tsx',
	'./angular/People.ts',
	'./web/people.ts',
])

function scene(path: string) {
	const load = scenes[path]
	if (!load) throw new Error(`The render benchmark has no scene ${path}.`)
	return load
}

/** The scene of the render benchmark for each adapter, mounted through the runtimes of the docs examples. */
export const renderFrameworks = {
	vue: { title: titles.vue, runtime: 'vue', load: scene('./People.vue') },
	react: { title: titles.react, runtime: 'react', load: scene('./react/People.tsx') },
	svelte: { title: titles.svelte, runtime: 'svelte', load: scene('./svelte/People.svelte') },
	solid: { title: titles.solid, runtime: 'solid', load: scene('./solid/People.tsx') },
	angular: { title: titles.angular, runtime: 'angular', load: scene('./angular/People.ts') },
	web: { title: titles.web, runtime: 'web-components', load: scene('./web/people.ts') },
} as const satisfies Record<RenderFramework, unknown>
