import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { docsFolder, installedDocs } from './files.ts'
import { readDocs } from './source.ts'

for (const [adapter, files] of installedDocs(readDocs())) {
	const folder = docsFolder(adapter)
	mkdirSync(folder, { recursive: true })
	for (const file of readdirSync(folder)) {
		if (!files.has(file)) rmSync(new URL(file, folder))
	}
	for (const [file, text] of files) writeFileSync(new URL(file, folder), text)
	console.log(`Wrote ${files.size} files to packages/${adapter}/docs.`)
}
