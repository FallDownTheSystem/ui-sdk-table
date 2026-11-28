import solid from '@solidjs/vite-plugin'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite-plus'

export default defineConfig({
	plugins: [svelte(), solid({ exclude: '**/framework-examples/react/**/*.tsx' })],
	oxc: { jsx: { runtime: 'automatic', importSource: 'react' } },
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
	optimizeDeps: { exclude: ['@ui-sdk/core', '@ui-sdk/svelte'] },
	server: { host: '127.0.0.1', port: 5183, strictPort: true },
})
