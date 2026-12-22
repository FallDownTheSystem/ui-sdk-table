import { fileURLToPath } from 'node:url'
import solid from '@solidjs/vite-plugin'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import vue from '@vitejs/plugin-vue'
import { transformWithOxc, type Plugin } from 'vite'
import { defineConfig } from 'vite-plus'
import { angular, partlyCompiled } from '../../packages/angular/compile.ts'
import { docs } from './plugins/docs/index.ts'
import { sinkUses } from './plugins/sink-uses'

// The folders of code for the other frameworks, each with a subfolder for
// each framework: the framework examples and the scenes of the render benchmark.
const NATIVE_SOURCES = ['src/docs/framework-examples', 'src/benchmark/render']

// React and Solid both use TSX. Compile React explicitly before Solid handles its own files.
// The folder names hold no character that a regular expression reads.
const REACT_TSX = new RegExp(`/(?:${NATIVE_SOURCES.join('|')})/react/.*\\.tsx$`)
const reactExamples: Plugin = {
	name: 'docs-react-examples',
	enforce: 'pre',
	transform(code, id) {
		if (!REACT_TSX.test(id)) return
		return transformWithOxc(code, id, { jsx: { runtime: 'automatic', importSource: 'react' } })
	},
}

export default defineConfig({
	resolve: {
		dedupe: [
			'svelte',
			'@ui-sdk/svelte',
			'solid-js',
			'@solidjs/web',
			'react',
			'react-dom',
			'@angular/core',
			'@ui-sdk/core',
		],
	},
	optimizeDeps: {
		// The Solid plugin keeps `@ui-sdk/solid` out of the pre-bundle, so it
		// imports the files of `@ui-sdk/core`. A pre-bundled core would be a second
		// copy, and a store made by one copy is unknown to the other.
		exclude: ['@ui-sdk/core', ...partlyCompiled],
		// The docs plugin loads the framework examples through virtual modules,
		// which the scan from `index.html` does not follow. A dependency found
		// later makes Vite reload every open page, also a page in the middle of a
		// browser test.
		entries: ['index.html', ...NATIVE_SOURCES.map((folder) => `${folder}/**/*.{ts,tsx,svelte}`)],
		// `docs-react-examples` adds this import as it compiles, after the scan.
		include: ['react/jsx-runtime'],
	},
	plugins: [
		angular(
			fileURLToPath(
				new URL('./src/docs/framework-examples/angular/tsconfig.json', import.meta.url),
			),
		),
		reactExamples,
		solid({ exclude: NATIVE_SOURCES.map((folder) => `**/${folder}/react/**/*.tsx`) }),
		svelte(),
		vue(),
		docs(),
		sinkUses(fileURLToPath(new URL('./src/sink/tiles', import.meta.url))),
	],
	test: {
		name: 'docs',
		environment: 'jsdom',
		include: ['src/**/*.test.ts', 'plugins/**/*.test.ts'],
	},
})
