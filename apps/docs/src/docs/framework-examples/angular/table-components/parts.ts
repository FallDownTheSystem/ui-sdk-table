import { ChangeDetectionStrategy, Component } from '@angular/core'
import type { ColumnDef } from '@ui-sdk-table/core'
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRoot,
	TableRow,
} from '@ui-sdk-table/angular'

type Planet = { id: string; name: string; moons: number }

@Component({
	selector: 'app-planets',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [TableBody, TableCell, TableHead, TableHeaderCell, TableHeaderRow, TableRoot, TableRow],
	template: `
		<table uiTable [rows]="planets" [columns]="columns" aria-label="Planets and their moons">
			<thead uiTableHead>
				<tr uiTableHeaderRow value="header" [index]="0">
					@for (column of columns; track column.id) {
						<th
							uiTableHeaderCell
							[value]="'h|' + column.id"
							[row]="0"
							[col]="$index"
							[header]="true"
						>
							{{ column.header }}
						</th>
					}
				</tr>
			</thead>
			<tbody uiTableBody>
				@for (planet of planets; track planet.id) {
					<tr uiTableRow [value]="planet.id" [index]="$index + 1">
						<td uiTableCell [value]="planet.id + '|name'" [row]="$index + 1" [col]="0">
							{{ planet.name }}
						</td>
						<td uiTableCell [value]="planet.id + '|moons'" [row]="$index + 1" [col]="1">
							{{ planet.moons }}
						</td>
					</tr>
				}
			</tbody>
		</table>
	`,
})
export default class PlanetsTable {
	readonly planets: Planet[] = [
		{ id: 'mars', name: 'Mars', moons: 2 },
		{ id: 'jupiter', name: 'Jupiter', moons: 95 },
		{ id: 'saturn', name: 'Saturn', moons: 146 },
	]
	readonly columns: ColumnDef<Planet>[] = [
		{ id: 'name', header: 'Planet' },
		{ id: 'moons', header: 'Moons' },
	]
}
