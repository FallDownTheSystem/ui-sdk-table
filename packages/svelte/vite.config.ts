import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite-plus'

export default defineConfig({
	plugins: [svelte()],
	resolve: { conditions: ['svelte', 'browser'] },
	ssr: { noExternal: ['@ui-sdk/svelte', 'svelte'] },
	test: {
		name: 'svelte',
		environment: 'jsdom',
		include: ['tests/**/*.test.ts'],
	},
})
