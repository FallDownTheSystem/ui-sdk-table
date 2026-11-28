<script setup lang="ts">
import {
	Select,
	SelectContent,
	SelectItem,
	SelectItemIndicator,
	SelectTrigger,
} from '@ui-sdk/vue/select'
import { chooseFramework, frameworkChoices, selectedFramework } from './setup-framework'
import DocIcon from './DocIcon.vue'

defineProps<{ compact?: boolean }>()
</script>

<template>
	<Select :value="selectedFramework.id" @value-change="chooseFramework">
		<SelectTrigger :class="compact ? 'guide-select' : 'section-button'" aria-label="Framework">
			{{ selectedFramework.name }} <DocIcon :name="compact ? 'select' : 'chevron'" :size="14" />
		</SelectTrigger>
		<SelectContent class="framework-links" align="start" :side-offset="6" aria-label="Frameworks">
			<SelectItem v-for="choice in frameworkChoices" :key="choice.id" :value="choice.id"
				>{{ choice.name }}<SelectItemIndicator><DocIcon name="check" /></SelectItemIndicator
			></SelectItem>
		</SelectContent>
	</Select>
</template>
