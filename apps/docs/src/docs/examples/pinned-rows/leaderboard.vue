<script setup lang="ts">
import { Table, type ColumnDef } from '@ui-sdk-table/vue'

type Player = { id: string; rank: number; name: string; points: number }

const NAMES = ['Kira', 'Lio', 'Maya', 'Nico', 'Oda', 'Pax', 'Quin', 'Rhea', 'Sami', 'Tao', 'Uma']
const players: Player[] = Array.from({ length: 40 }, (_, index) => ({
	id: index === 26 ? 'me' : `p${index + 1}`,
	rank: index + 1,
	name: index === 26 ? 'You' : `${NAMES[index % NAMES.length]} ${index + 1}`,
	points: 9800 - index * 173,
}))

const columns: ColumnDef<Player>[] = [
	{ id: 'rank', header: 'Rank', format: 'integer' },
	{ id: 'name', header: 'Player' },
	{ id: 'points', header: 'Points', format: 'integer' },
]
</script>

<template>
	<!-- Your own row stays at the bottom of the frame while the others scroll. -->
	<div class="frame">
		<Table
			:rows="players"
			:columns="columns"
			:default-row-pinning="{ bottom: ['me'] }"
			sticky-header
			locale="en-US"
			aria-label="Leaderboard of the week"
		/>
	</div>
</template>

<style scoped>
.frame {
	max-block-size: 260px;
	overflow: auto;
	border: 1px solid light-dark(#e4e4e7, #3a3937);
}
.frame :deep(tr[data-sticky] > *) {
	position: sticky;
	z-index: 2;
	background: light-dark(#fff, #1a1a19);
}
.frame :deep(tr[data-sticky='top'] > *) {
	inset-block-start: var(--table-sticky-offset, 0);
}
.frame :deep(tr[data-sticky='bottom'] > *) {
	inset-block-end: var(--table-sticky-offset, 0);
	background: light-dark(#e0f2fe, #223758);
	font-weight: 600;
}
</style>
