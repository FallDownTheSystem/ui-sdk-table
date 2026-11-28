import { defineConfig } from 'vite-plus'

export default defineConfig({
	test: { name: 'react', environment: 'jsdom', include: ['src/**/*.test.tsx'] },
})
