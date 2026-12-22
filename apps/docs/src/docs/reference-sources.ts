import type { frameworkChoices } from './nav'

type Framework = (typeof frameworkChoices)[number]['id']
type SourceFile = { path: string; description: string }

function source(path: string, description: string): SourceFile {
	return { path: `packages/${path}`, description }
}

export const referenceSources = {
	vue: [
		source(
			'vue/src/table.ts',
			'Vue component: renders the shared composition with Vue parts and slots.',
		),
		source('vue/src/parts.ts', 'The Vue parts used by the component.'),
		source('vue/src/reference.ts', 'Public entry: re-exports the component from table.ts.'),
	],
	react: [
		source(
			'react/src/reference.ts',
			'React component: renders the shared composition with React parts.',
		),
		source('react/src/index.ts', 'The React parts used by the component.'),
	],
	svelte: [
		source(
			'svelte/src/reference/Table.svelte',
			'Svelte component: mounts the root and passes the snippets to Content.',
		),
		source(
			'svelte/src/reference/Content.svelte',
			'Builds the view from the shared composition and Svelte snippets.',
		),
		source('svelte/src/reference/Tree.svelte', 'Renders the resulting tree with Svelte parts.'),
		source(
			'svelte/src/reference/types.ts',
			'Props, snippets and node types used by the Svelte component.',
		),
		source('svelte/src/index.ts', 'The Svelte parts used by the component.'),
		source(
			'svelte/src/reference/index.ts',
			'Public entry: re-exports Table.svelte and its public types.',
		),
	],
	solid: [
		source(
			'solid/src/reference.ts',
			'Solid component: renders the shared composition with Solid parts.',
		),
		source('solid/src/index.ts', 'The Solid parts used by the component.'),
	],
	angular: [
		source(
			'angular/src/reference.ts',
			'Angular component: renders the shared composition with Angular parts and templates.',
		),
		source('angular/src/index.ts', 'The Angular parts used by the component.'),
		source('angular/src/bindings.ts', 'How attributes become options, and changes become outputs.'),
	],
	'web-components': [
		source(
			'web/src/reference.ts',
			'Registers the reference table element and manages its renderer.',
		),
		source('web/src/reference-dom.ts', 'DOM renderer: mounts and updates the shared composition.'),
		source('web/src/reference-browser.ts', 'Browser entry: calls the registration function.'),
	],
	shared: [
		source(
			'core/src/reference.ts',
			'Framework-free composition: chooses the parts and content for every adapter.',
		),
		source('core/src/elements.ts', 'Maps table parts to their native HTML elements.'),
	],
} satisfies Record<Framework | 'shared', [SourceFile, ...SourceFile[]]>
