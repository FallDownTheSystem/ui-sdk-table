<script setup lang="ts">
import { TabsPanel } from '@ui-sdk/vue/tabs'

defineProps<{ value: string }>()
</script>

<template>
	<TabsPanel :value="value" keep-mounted>
		<!-- Both panels size the shared grid cell. The inactive one cannot take focus or expose its controls. -->
		<template #render="{ props: { hidden, ...panel } }">
			<div v-bind="panel" :inert="hidden === '' || hidden === true"><slot /></div>
		</template>
	</TabsPanel>
</template>
