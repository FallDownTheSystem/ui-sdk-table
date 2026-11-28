import { fileURLToPath } from 'node:url'
import solid from '@solidjs/vite-plugin'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import vue from '@vitejs/plugin-vue'
import { transformWithOxc, type Plugin } from 'vite'
import { defineConfig } from 'vite-plus'
import { docs } from './plugins/docs/index.ts'
import { sinkUses } from './plugins/sink-uses'

// React and Solid both use TSX. Compile React explicitly before Solid handles its own files.
const reactExamples: Plugin = {
	name: 'docs-react-examples',
	enforce: 'pre',
	transform(code, id) {
		if (!/\/framework-examples\/react\/.*\.tsx$/.test(id)) return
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
	plugins: [
		reactExamples,
		solid({ exclude: '**/framework-examples/react/**/*.tsx' }),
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
