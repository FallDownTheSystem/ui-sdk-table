<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import type { HomeDemo } from './home-demos'
import HomeReadTable from './HomeReadTable.vue'
import { pageHref } from '../page'

const props = defineProps<{ demo: HomeDemo; build: boolean }>()
const phone = matchMedia('(width < 40rem)')
const shot = ref(props.build && phone.matches)
const updateShot = () => {
	shot.value = props.build && phone.matches
}
onMounted(() => phone.addEventListener('change', updateShot))
onBeforeUnmount(() => phone.removeEventListener('change', updateShot))
const root = useTemplateRef<HTMLElement>('root')
function releaseCell(event: KeyboardEvent) {
	// Editors and range gestures own their first Escape. A resting grid returns focus to its card.
	if (!event.defaultPrevented && event.target instanceof HTMLTableCellElement)
		root.value?.focus({ preventScroll: true })
}
const near = ref(typeof IntersectionObserver === 'undefined')
let observer: IntersectionObserver | undefined
onMounted(() => {
	if (!root.value || near.value) return
	observer = new IntersectionObserver(
		(entries) => {
			if (entries.some((entry) => entry.isIntersecting)) {
				near.value = true
				observer?.disconnect()
			}
		},
		{ rootMargin: '65% 0px' },
	)
	observer.observe(root.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>
<template>
	<article
		ref="root"
		class="demo-card"
		tabindex="-1"
		@keydown.esc="releaseCell"
		:data-build="build || undefined"
		:data-phone="demo.phone || undefined"
		:aria-labelledby="`home-${demo.id}`"
	>
		<div class="card-body">
			<div class="card-patch" aria-hidden="true" />
			<h3 :id="`home-${demo.id}`" class="card-display">
				<span>{{ demo.title }}</span><span v-if="demo.second">{{ demo.second }}</span>
			</h3>
			<div class="home-island" :data-shot="shot || undefined" :inert="shot">
				<template v-if="near">
					<HomeReadTable
						v-if="demo.id === 'filter-search' || demo.id === 'rows-pages'"
						:search="demo.id === 'filter-search'"
					/>
					<component
						:is="demo.component"
						v-else
						v-bind="demo.id === 'columns-resize' ? { compact: true } : {}"
					/>
				</template>
			</div>
			<div class="card-caption">
				<p>{{ demo.note }}</p>
				<a
					v-if="build"
					:href="`${pageHref('sink')}#${demo.id}`"
					:aria-label="`Try ${demo.name} in the sink`"
					>Try it <span aria-hidden="true">↗</span></a
				>
			</div>
		</div>
	</article>
</template>
