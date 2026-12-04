<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import { menuFor, pageHref, sectionOf } from '../page'
import { sections } from './nav'

const props = defineProps<{
	current: string
	headings?: readonly { id: string; text: string; level: number }[]
	active?: string
}>()
// Each section has its own sidebar: Components lists the components only.
const menu = menuFor(props.current)
const label = sections.find((item) => item.id === sectionOf(props.current))?.title ?? 'Docs'
const list = useTemplateRef('list')

onMounted(() => {
	const el = list.value
	const current = el?.querySelector('[aria-current="page"]')
	if (!el || !current) return
	const frame = el.getBoundingClientRect()
	const link = current.getBoundingClientRect()
	// Scroll only the page list: a deep link must not move the article.
	if (link.bottom > frame.bottom || link.top < frame.top)
		el.scrollTop += link.top - frame.top - (frame.height - link.height) / 2
})
</script>

<template>
	<nav ref="list" class="page-list" :aria-label="label">
		<div v-for="group in menu" :key="group.title" class="group">
			<p class="group-title">{{ group.title }}</p>
			<ul :aria-label="group.title">
				<li v-for="(page, index) in group.pages" :key="page.id">
					<p v-if="page.topic && page.topic !== group.pages[index - 1]?.topic" class="topic-title">
						{{ page.topic }}
					</p>
					<a :href="pageHref(page.id)" :aria-current="page.id === current ? 'page' : undefined">
						{{ page.title }}
					</a>
					<ul
						v-if="page.id === current && headings && headings.length > 1"
						class="sidebar-outline"
						aria-label="On this page"
					>
						<li v-for="heading in headings" :key="heading.id">
							<a
								:href="`#${heading.id}`"
								:aria-current="heading.id === active ? 'location' : undefined"
								>{{ heading.text }}</a
							>
						</li>
					</ul>
				</li>
			</ul>
		</div>
	</nav>
</template>
