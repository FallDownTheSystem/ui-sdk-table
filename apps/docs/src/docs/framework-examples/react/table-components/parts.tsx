'use client'

import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRoot,
	TableRow,
} from '@ui-sdk-table/react'
import type { ColumnDef } from '@ui-sdk-table/core'

type Planet = { id: string; name: string; moons: number }

const planets: Planet[] = [
	{ id: 'mars', name: 'Mars', moons: 2 },
	{ id: 'jupiter', name: 'Jupiter', moons: 95 },
	{ id: 'saturn', name: 'Saturn', moons: 146 },
]

const columns: ColumnDef<Planet>[] = [
	{ id: 'name', header: 'Planet' },
	{ id: 'moons', header: 'Moons' },
]

export default function Parts() {
	return (
		<>
			<TableRoot rows={planets} columns={columns} aria-label="Planets and their moons">
				<TableHead>
					<TableHeaderRow value="header" index={0}>
						{columns.map((column, col) => (
							<TableHeaderCell key={column.id} value={`h|${column.id}`} row={0} col={col} header>
								{column.header}
							</TableHeaderCell>
						))}
					</TableHeaderRow>
				</TableHead>
				<TableBody>
					{planets.map((planet, index) => (
						<TableRow key={planet.id} value={planet.id} index={index + 1}>
							<TableCell value={`${planet.id}|name`} row={index + 1} col={0}>
								{planet.name}
							</TableCell>
							<TableCell value={`${planet.id}|moons`} row={index + 1} col={1}>
								{planet.moons}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</TableRoot>
		</>
	)
}
