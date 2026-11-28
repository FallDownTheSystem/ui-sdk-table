<script setup lang="ts">
import { Select, SelectContent, SelectItem, SelectTrigger } from '@ui-sdk/vue/select'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/vue/tabs'
import { loadSource } from 'virtual:reference-sources'
import { computed, ref, watch } from 'vue'
import DocCopy from './DocCopy.vue'
import DocIcon from './DocIcon.vue'
import { referenceSources } from './reference-sources'
import { selectedFramework } from './setup-framework'

const tabs = [
	{ id: 'framework', name: 'Framework source' },
	{ id: 'shared', name: 'Shared composition' },
] as const
const tab = ref('framework')
const group = computed(() => (tab.value === 'shared' ? 'shared' : selectedFramework.value.id))
const files = computed(() => referenceSources[group.value])
const choices = ref<Partial<Record<keyof typeof referenceSources, string>>>({})
const file = computed(
	() => files.value.find(({ path }) => path === choices.value[group.value]) ?? files.value[0],
)
function choose(value: unknown) {
	if (typeof value === 'string') choices.value[group.value] = value
}

const listing = ref<Awaited<ReturnType<typeof loadSource>>>()
const failed = ref(false)
watch(
	file,
	async (current, _, onCleanup) => {
		let active = true
		onCleanup(() => {
			active = false
		})
		listing.value = undefined
		failed.value = false
		try {
			const source = await loadSource(current.path)
			if (active) listing.value = source
		} catch {
			if (active) failed.value = true
		}
	},
	{ immediate: true },
)
</script>

<template>
	<Tabs v-model:value="tab" class="example-frame reference-source">
		<div class="example-bar">
			<TabsList aria-label="Reference source">
				<TabsTab v-for="item in tabs" :key="item.id" :value="item.id">{{ item.name }}</TabsTab>
			</TabsList>
		</div>
		<TabsPanel v-for="item in tabs" :key="item.id" :value="item.id">
			<template v-if="tab === item.id">
				<div class="source-tools">
					<Select :key="group" :value="file.path" @value-change="choose">
						<SelectTrigger class="source-choice" aria-label="Source file">
							<span>{{ file.path }}</span><DocIcon name="chevron" :size="14" />
						</SelectTrigger>
						<SelectContent
							class="source-options"
							aria-label="Source files"
							align="start"
							:side-offset="4"
						>
							<SelectItem v-for="entry in files" :key="entry.path" :value="entry.path">{{
								entry.path
							}}</SelectItem>
						</SelectContent>
					</Select>
					<DocCopy v-if="listing" :key="file.path" :source="() => listing?.text ?? ''" />
				</div>
				<p class="source-description">{{ file.description }}</p>
				<!-- Shiki escapes the package source at build time. -->
				<!-- eslint-disable-next-line vue/no-v-html -->
				<div
					v-if="listing"
					:key="file.path"
					class="source-code"
					data-code-frame
					role="region"
					:aria-label="file.path"
					v-html="listing.html"
				/>
				<p v-else role="status" class="source-description">
					{{ failed ? 'Could not load this file. Reopen the tab to retry.' : 'Loading source…' }}
				</p>
			</template>
		</TabsPanel>
	</Tabs>
</template>

<style scoped>
.reference-source {
	min-inline-size: 0;
	max-inline-size: 100%;
	margin-block: 24px;
}
.reference-source .example-bar :deep([data-slot='tabs-list']) {
	flex-wrap: wrap;
}
.source-tools {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 8px;
	padding: 8px;
}
.source-tools :deep(.doc-tool) {
	margin-inline-start: auto;
}
.source-choice,
.source-options {
	background: var(--background);
	color: var(--foreground);
	font: 12px/1.5 var(--font-mono);
	overflow-wrap: anywhere;
}
.source-choice {
	display: inline-flex;
	align-items: center;
	gap: 8px;
	max-inline-size: 100%;
	padding: 6px 8px;
	text-align: start;
	border: 1px solid var(--border);
	cursor: pointer;
}
.source-choice svg {
	flex: none;
}
.source-options {
	z-index: 1;
	max-inline-size: calc(100vw - 32px);
	max-block-size: min(18rem, 50vh);
	overflow: auto;
	padding: 4px;
	border: 1px solid var(--border);
}
.source-options :deep([data-slot='select-item']) {
	padding: 5px 8px;
	cursor: pointer;
}
.source-options :deep([data-highlighted]) {
	background: var(--muted);
}
.source-description {
	margin: 0;
	padding: 0 16px 10px;
	font: 13px/1.5 var(--font-sans);
	color: var(--muted-foreground);
}
.source-code {
	border-block-start: 1px solid var(--border);
}
.source-code :deep(.shiki) {
	max-block-size: min(26rem, 60vh);
	scrollbar-width: thin;
}
.source-code :deep(pre:focus-visible),
.source-choice:focus-visible {
	outline: 2px solid var(--blue);
	outline-offset: -2px;
}
</style>
