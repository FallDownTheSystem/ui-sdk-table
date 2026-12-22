// @vitest-environment node
import { Component, provideZonelessChangeDetection } from '@angular/core'
import { bootstrapApplication, type BootstrapContext } from '@angular/platform-browser'
import { provideServerRendering, renderApplication } from '@angular/platform-server'
import { expect, test } from 'vite-plus/test'
import { Table } from '../src/reference.js'

@Component({
	selector: 'test-root',
	imports: [Table],
	template: `
		<table
			uiReferenceTable
			aria-label="People"
			[rows]="[{ id: 'ada', name: 'Ada' }]"
			[columns]="[{ id: 'name', header: 'Name', sortable: true }]"
		></table>
	`,
})
class Page {}

test('the server renders the rows with their roles', async () => {
	const html = await renderApplication(
		(context: BootstrapContext) =>
			bootstrapApplication(
				Page,
				{ providers: [provideServerRendering(), provideZonelessChangeDetection()] },
				context,
			),
		{ document: '<test-root></test-root>', url: '/' },
	)
	expect(html).toMatch(/<table[^>]*role="grid"/)
	expect(html).toMatch(/<th[^>]*aria-sort="none"[^>]*>.*Name/s)
	expect(html).toMatch(/<td[^>]*role="gridcell"[^>]*>.*Ada/s)
})
