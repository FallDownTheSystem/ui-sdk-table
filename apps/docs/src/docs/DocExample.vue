<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverTitle,
	PopoverTrigger,
} from '@ui-sdk/vue/popover'
import { Tabs, TabsList, TabsTab } from '@ui-sdk/vue/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@ui-sdk/vue/tooltip'
import type { DocExample } from 'virtual:docs'
import { computed, ref, useTemplateRef, watch } from 'vue'
import DocCopy from './DocCopy.vue'
import DocIcon from './DocIcon.vue'
import DocExamplePanel from './DocExamplePanel.vue'
import NativePreview from './example-runtime/NativePreview.vue'
import { frameworkChoices, setupFramework } from './setup-framework'

const props = defineProps<{ example: DocExample }>()
const framework = computed(() => frameworkChoices.find(({ id }) => id === setupFramework.value))
const id = computed(() => framework.value?.id ?? 'vue')
const name = computed(() => framework.value?.name ?? 'Vue')
const variant = computed(() => (id.value === 'vue' ? undefined : props.example.variants[id.value]))
const listing = computed(() => (id.value === 'vue' ? props.example : variant.value))
const tab = ref('preview')
const nativeCode = ref<string>()
const failed = ref(false)
const shownCode = computed(() => (id.value === 'vue' ? props.example.code : nativeCode.value))
watch([variant, tab], async ([current, panel], [previous], onCleanup) => {
	if (current !== previous) {
		nativeCode.value = undefined
		failed.value = false
	}
	if (!current || panel !== 'code' || nativeCode.value !== undefined) return
	let active = true
	onCleanup(() => {
		active = false
	})
	failed.value = false
	try {
		const html = await current.loadCode()
		if (active) nativeCode.value = html
	} catch {
		if (active) failed.value = true
	}
})
const run = ref(0)
const code = useTemplateRef('code')
const source = () => code.value?.querySelector('pre code')?.textContent ?? ''
</script>

<template>
	<figure class="example" :data-example="example.name">
		<Tabs v-model:value="tab" class="example-frame">
			<div class="example-bar">
				<TabsList :aria-label="`Example ${listing?.file ?? example.name}`">
					<TabsTab value="preview">Preview</TabsTab>
					<TabsTab value="code">Code</TabsTab>
				</TabsList>
				<template v-if="tab === 'code' && listing">
					<span class="example-file"
						><DocIcon name="file" :size="14" /> <span>{{ listing.file }}</span></span
					>
					<DocCopy v-if="shownCode !== undefined" :key="id" :source="source" />
					<Button v-else disabled type="button" class="doc-tool" aria-label="Copy code"
						><DocIcon name="copy" :size="14"
					/></Button>
				</template>
				<Tooltip v-else-if="listing">
					<TooltipTrigger class="doc-tool example-reset" aria-label="Reset preview" @click="run++"
						><DocIcon name="reset" :size="14"
					/></TooltipTrigger>
					<TooltipContent class="example-tooltip" :side-offset="6">Reset preview</TooltipContent>
				</Tooltip>
			</div>
			<div class="example-panels">
				<DocExamplePanel value="preview" class="example-stage">
					<div v-if="id === 'vue'" class="example-preview">
						<component :is="example.component" :key="run" />
					</div>
					<NativePreview
						v-else-if="variant"
						:key="`${example.name}:${id}:${run}`"
						:framework="id"
						:load="variant.load"
					/>
					<div v-else class="example-preview">
						No {{ name }} preview is available for this example.
					</div>
					<Popover v-if="listing">
						<PopoverTrigger class="doc-tool example-help" aria-label="About these examples"
							><DocIcon name="help" :size="14"
						/></PopoverTrigger>
						<PopoverContent class="example-note" side="top" align="end" :side-offset="6">
							<PopoverTitle>Just the essentials</PopoverTitle>
							<PopoverDescription
								><code>ui-sdk-table-{{ framework?.adapter ?? 'vue' }}</code> handles behavior, not
								looks. These examples add just enough CSS to show how each table
								works.</PopoverDescription
							>
						</PopoverContent>
					</Popover>
				</DocExamplePanel>
				<DocExamplePanel value="code" class="example-code">
					<!-- Highlighted at build time from the file that runs in Preview. -->
					<!-- eslint-disable-next-line vue/no-v-html -->
					<div v-if="shownCode !== undefined" ref="code" data-code-frame v-html="shownCode" />
					<p v-else-if="!listing">No {{ name }} source is available for this example.</p>
					<p v-else-if="tab === 'code'" role="status">
						{{
							failed ? 'Could not load the source. Open Code again to retry.' : 'Loading source…'
						}}
					</p>
				</DocExamplePanel>
			</div>
		</Tabs>
		<figcaption v-if="listing">
			<strong>{{ name }} example.</strong> {{ example.caption }}
		</figcaption>
	</figure>
</template>
