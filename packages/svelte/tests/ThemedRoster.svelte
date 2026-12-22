<script lang="ts">
	import { table } from '@ui-sdk-table/core'
	import { providePartAttributes } from '@ui-sdk/svelte/primitive'
	import Roster from './Roster.svelte'

	providePartAttributes(table, (slot, attributes) => ({
		...attributes,
		class: [`theme-${slot}`, attributes.class],
	}))
</script>

<Roster />
