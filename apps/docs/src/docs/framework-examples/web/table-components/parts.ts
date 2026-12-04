import { type ColumnDef } from '@ui-sdk-table/core'
import { defineTableElements } from '@ui-sdk-table/web'

type Planet = { id: string; name: string; moons: number }

const planets: Planet[] = [
	{ id: 'mars', name: 'Mars', moons: 2 },
	{ id: 'jupiter', name: 'Jupiter', moons: 95 },
	{ id: 'saturn', name: 'Saturn', moons: 146 },
]

const columns: ColumnDef[] = [
	{ id: 'name', header: 'Planet' },
	{ id: 'moons', header: 'Moons' },
]

export default function mount(host: HTMLElement) {
	defineTableElements()
	const table = document.createElement('ui-table')
	table.setAttribute('aria-label', 'Planets and their moons')
	table.rows = planets
	table.columns = columns
	const head = document.createElement('ui-table-head')
	const header = document.createElement('ui-table-header-row')
	header.value = 'header'
	header.index = 0
	columns.forEach((column, col) => {
		const cell = document.createElement('ui-table-cell')
		Object.assign(cell, { value: `h|${column.id}`, row: 0, col, header: true })
		cell.textContent = column.header ?? column.id
		header.append(cell)
	})
	head.append(header)
	const body = document.createElement('ui-table-body')
	planets.forEach((planet, i) => {
		const row = document.createElement('ui-table-row')
		row.value = planet.id
		row.index = i + 1
		for (const [col, key] of (['name', 'moons'] as const).entries()) {
			const cell = document.createElement('ui-table-cell')
			Object.assign(cell, { value: `${planet.id}|${key}`, row: i + 1, col })
			cell.textContent = String(planet[key])
			row.append(cell)
		}
		body.append(row)
	})
	table.append(head, body)

	host.append(table)
}
