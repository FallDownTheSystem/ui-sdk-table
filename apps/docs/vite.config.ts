import { fileURLToPath } from 'node:url'
import solid from '@solidjs/vite-plugin'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import vue from '@vitejs/plugin-vue'
import { transformWithOxc, type Plugin } from 'vite'
import { defineConfig } from 'vite-plus'
import { docs } from './plugins/docs/index.ts'
import { sinkUses } from './plugins/sink-uses'

// React and Solid both use TSX. Compile React explicitly before Solid handles its own files.
const REACT_TSX = /\/(?:framework-examples|benchmark\/render)\/react\/.*\.tsx$/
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
			'@ui-sdk/core',
		],
	},
	optimizeDeps: {
		// The Solid plugin keeps `@ui-sdk/solid` out of the pre-bundle, so it
		// imports the files of `@ui-sdk/core`. A pre-bundled core would be a second
		// copy, and a store made by one copy is unknown to the other.
		exclude: ['@ui-sdk/core'],
		// The docs plugin loads the framework examples through virtual modules,
		// which the scan from `index.html` does not follow. A dependency found
		// later makes Vite reload every open page, also a page in the middle of a
		// browser test.
		entries: [
			'index.html',
			'src/docs/framework-examples/**/*.{ts,tsx,svelte}',
			'src/benchmark/render/**/*.{ts,tsx,svelte}',
		],
		// `docs-react-examples` adds this import as it compiles, after the scan.
		include: ['react/jsx-runtime'],
	},
	plugins: [
		reactExamples,
		solid({
			exclude: ['**/framework-examples/react/**/*.tsx', '**/benchmark/render/react/**/*.tsx'],
		}),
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
