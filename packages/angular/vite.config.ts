import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite-plus'
import { angular } from './compile.ts'

export default defineConfig({
	plugins: [angular(fileURLToPath(new URL('./tsconfig.json', import.meta.url)))],
	test: {
		name: 'angular',
		environment: 'jsdom',
		include: ['tests/**/*.test.ts'],
		// Partly compiled packages go through the linker of the plugin.
		server: { deps: { inline: [/@angular\//, /@ui-sdk\//] } },
	},
})
