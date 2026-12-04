import { type ColumnDef } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/solid/reference'

type Person = { id: string; name: string; team: string; score: number }

const people: Person[] = [
	{ id: 'p1', name: 'Ines Moreau', team: 'Design', score: 82.5 },
	{ id: 'p2', name: 'Kofi Mensah', team: 'Platform', score: 91 },
	{ id: 'p3', name: 'Wren Takahashi', team: 'Design', score: 77.25 },
	{ id: 'p4', name: 'Hollis Grant', team: 'Support', score: 88 },
]

const columns: ColumnDef<Person>[] = [
	{ id: 'name', header: 'Name', sortable: true },
	{ id: 'team', header: 'Team', sortable: true },
	{ id: 'score', header: 'Score', sortable: true, format: 'decimal' },
]

export default function FirstTableStyled() {
	return (
		<div class="solid-first-table-styled">
			<style>{`@scope (.solid-first-table-styled) {
		.people [data-slot='table'] {
			border-collapse: collapse;
			font-size: 14px;
		}

		.people [data-slot='table-cell'] {
			padding: 8px 14px;
			border-block-end: 1px solid light-dark(#e3e3e8, #3a3937);
			text-align: start;
		}

		.people [data-slot='table-head'] [data-slot='table-cell'] {
			color: light-dark(#55555f, #a1a1aa);
			font-weight: 500;
		}


		.people [data-format='decimal'] {
			text-align: end;
			font-variant-numeric: tabular-nums;
		}

		.people [data-slot='table-cell'] button {
			padding: 0;
			border: 0;
			background: none;
			font: inherit;
			color: inherit;
			cursor: pointer;
		}


		.people [data-sorted='asc'] button::after {
			content: ' ↑';
		}

		.people [data-sorted='desc'] button::after {
			content: ' ↓';
		}

		.people [data-slot='table-row']:hover {
			background: light-dark(#f4f4f7, #262625);
		}


		.people [data-slot='table-cell']:focus-visible {
			outline: 2px solid light-dark(#3b5bdb, #7b93f0);
			outline-offset: -2px;
		}
		}`}</style>
			<div class="people">
				<Table
					rows={people}
					columns={columns}
					defaultSort={[{ id: 'score', desc: true }]}
					alwaysSorted
					aria-label="People by score"
				/>
			</div>
		</div>
	)
}
