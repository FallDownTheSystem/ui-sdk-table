import { fileURLToPath } from 'node:url'
import solid from '@solidjs/vite-plugin'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite-plus'
import { angular, partlyCompiled } from '../../packages/angular/compile'

export default defineConfig({
	plugins: [
		angular(fileURLToPath(new URL('./tsconfig.angular.json', import.meta.url))),
		svelte(),
		solid({ exclude: '**/framework-examples/react/**/*.tsx' }),
	],
	oxc: { jsx: { runtime: 'automatic', importSource: 'react' } },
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
	optimizeDeps: { exclude: [...partlyCompiled, '@ui-sdk/core', '@ui-sdk/svelte'] },
	server: { host: '127.0.0.1', port: 5183, strictPort: true },
})
