import solid from '@solidjs/vite-plugin'
import { defineConfig } from 'vite-plus'

export default defineConfig({
	plugins: [solid()],
	optimizeDeps: { exclude: ['@ui-sdk/core'] },
	test: { name: 'solid', environment: 'jsdom', include: ['src/**/*.test.tsx'] },
})
