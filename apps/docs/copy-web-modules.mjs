import { copyFile } from 'node:fs/promises'

const files = ['table.js', 'table-reference.js', 'table-licenses.md', 'table-reference-licenses.md']
await Promise.all(
	files.map((name) =>
		copyFile(
			new URL(`../../packages/web/dist/${name}`, import.meta.url),
			new URL(`./dist/${name}`, import.meta.url),
		),
	),
)
