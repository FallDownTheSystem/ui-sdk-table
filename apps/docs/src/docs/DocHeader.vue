<script setup lang="ts">
import {
	Command,
	CommandEmpty,
	CommandInput,
	CommandList,
	CommandItem,
	CommandGroup,
	CommandGroupLabel,
} from '@ui-sdk/vue/command'
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '@ui-sdk/vue/dialog'
import FrameworkSelect from './FrameworkSelect.vue'
import { bindPersistentLayer } from '@ui-sdk/core'
import {
	computed,
	onBeforeUnmount,
	onMounted,
	shallowRef,
	useTemplateRef,
	watch,
	watchEffect,
} from 'vue'
import { groups, loadSearch, type DocView } from 'virtual:docs'
import { searchDocs, type SearchSection } from './search'
import DocIcon from './DocIcon.vue'
import DocBrand from './DocBrand.vue'
import { markdownFilename } from './nav'
import { setupFramework } from './setup-framework'
import DocPageList from './DocPageList.vue'

import '../docs-shell.css'

const props = defineProps<{ doc?: DocView; desktop: boolean }>()
const all = groups.flatMap((group) => group.pages)
const sections = computed(() => {
	const section = groups.find((group) =>
		group.pages.some((page) => page.id === props.doc?.id),
	)?.title
	return [
		{ id: 'introduction', title: 'Docs', current: section === 'Get started' },
		{ id: 'table-components', title: 'Components', current: section === 'Components' },
		{ id: 'behaviors', title: 'Behaviors', current: section === 'Behaviors' },
		{ id: 'agents', title: 'Agents', current: section === 'Agents' },
		{ id: 'guides', title: 'Guides', current: section === 'Guides' || section === 'Data sheet' },
		{
			id: `api-${setupFramework.value}`,
			title: 'Reference',
			current: section === 'Reference',
		},
		{ id: 'sink', title: 'Sink', current: false },
	]
})
const tucked = shallowRef(false)
let lastY = 0
let turnY = 0
let movingDown = false
const followScroll = () => {
	const y = window.scrollY
	if (lastY === y) return
	if (movingDown !== y > lastY) {
		movingDown = y > lastY
		turnY = lastY
	}
	lastY = y
	if (y < 56 || (!movingDown && turnY - y > 120)) tucked.value = false
	else if (movingDown && y - turnY > 8) tucked.value = true
}
onMounted(() => window.addEventListener('scroll', followScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', followScroll))
const query = shallowRef('')
const header = useTemplateRef('header')
const menuOpen = shallowRef(false)
const searchOpen = shallowRef(false)
function changeSearch(open: boolean) {
	searchOpen.value = open
	if (open) {
		menuOpen.value = false
		highlighted.value = hits.value[0]?.value ?? null
	} else query.value = ''
}
watchEffect((cleanup) => {
	if (props.desktop) menuOpen.value = false
	else if ((menuOpen.value || searchOpen.value) && header.value) {
		cleanup(bindPersistentLayer(header.value))
	}
})
const index = shallowRef<readonly SearchSection[]>()
const failed = shallowRef(false)
watch([searchOpen, setupFramework], async ([open, framework], _, cleanup) => {
	if (!open) return
	let current = true
	cleanup(() => {
		current = false
	})
	index.value = undefined
	failed.value = false
	try {
		const loaded = await loadSearch(framework)
		if (current) index.value = loaded
	} catch {
		if (current) failed.value = true
	}
})
const pages = all.map((page) => ({ value: `?page=${page.id}`, label: page.title, snippet: '' }))
const hits = computed(() =>
	query.value.trim() ? searchDocs(index.value ?? [], query.value) : pages,
)
const highlighted = shallowRef<string | null>(null)
watch(
	hits,
	(rows) => {
		highlighted.value = rows[0]?.value ?? null
	},
	{ immediate: true },
)
const openGuide = (value: unknown) => {
	const hit = hits.value.find((item) => item.value === value)
	if (!hit) return
	changeSearch(false)
	location.assign(hit.value)
}
</script>

<template>
	<header ref="header" class="doc-header" :data-tucked="!desktop && tucked ? '' : undefined">
		<nav aria-label="Site" class="pages">
			<a class="skip-link" href="#doc-content">Skip to content</a>
			<DocBrand />
			<div v-if="desktop" class="header-sections">
				<template v-for="section in sections" :key="section.id">
					<a :href="`?page=${section.id}`" :aria-current="section.current ? 'page' : undefined">{{
						section.title
					}}</a>
					<FrameworkSelect v-if="section.id === 'introduction'" />
				</template>
			</div>
			<div class="header-actions">
				<a class="quickstart" href="?page=introduction#quick-start">Quickstart</a>
				<Dialog :open="searchOpen" @open-change="changeSearch">
					<DialogTrigger class="search-trigger" aria-label="Search the docs" shortcut="mod+k">
						<DocIcon v-if="!desktop" name="search" :size="20" /><span>{{
							desktop ? 'Search the docs' : 'Search'
						}}</span>
					</DialogTrigger>
					<DialogContent class="doc-search" initial-focus="input">
						<DialogTitle class="visually-hidden">Search the docs</DialogTitle>
						<DialogClose v-if="!desktop" class="menu-close" aria-label="Close search"
							><span class="menu-icon" aria-hidden="true"
						/></DialogClose>
						<Command
							class="doc-command"
							v-model:query="query"
							v-model:value="highlighted"
							:items="hits"
							:filter="false"
							:auto-highlight="false"
							@action="openGuide"
						>
							<div class="search-bar">
								<CommandInput aria-label="Search pages" placeholder="Search the docs" />
							</div>
							<CommandEmpty>{{
								failed
									? 'Search could not load. Close and reopen to retry.'
									: !index
										? 'Loading search…'
										: `Nothing found for “${query}”.`
							}}</CommandEmpty>
							<CommandList aria-label="Search results">
								<CommandGroup
									><CommandGroupLabel v-if="!query">Pages</CommandGroupLabel>
									<CommandItem
										v-for="hit in hits"
										:key="hit.value"
										:value="hit.value"
										:label="hit.label"
										:aria-label="hit.label"
										:aria-description="hit.snippet || undefined"
										><span>{{ hit.label }}</span
										><small v-if="hit.snippet">{{ hit.snippet }}</small></CommandItem
									>
								</CommandGroup>
							</CommandList>
						</Command>
					</DialogContent>
				</Dialog>
				<a
					class="repository"
					href="https://github.com/FallDownTheSystem/ui-sdk-table"
					aria-label="GitHub repository"
					><DocIcon name="github" :size="desktop ? 16 : 20"
				/></a>
				<Dialog v-if="!desktop" v-model:open="menuOpen">
					<DialogTrigger class="menu-button" aria-label="Menu"
						><span class="menu-icon" aria-hidden="true"
					/></DialogTrigger>
					<DialogContent class="docs-menu" initial-focus="[data-slot=dialog-close]">
						<DialogTitle class="visually-hidden">Documentation</DialogTitle>
						<DialogClose class="menu-close" aria-label="Close"
							><span class="menu-icon" aria-hidden="true"
						/></DialogClose>
						<div class="mobile-menu-scroll">
							<p id="framework-label" class="group-title">Framework</p>
							<FrameworkSelect compact />
							<nav class="mobile-sections" aria-label="Sections">
								<p class="group-title">Menu</p>
								<ul>
									<li v-for="section in sections" :key="section.id">
										<a
											:href="`?page=${section.id}`"
											:aria-current="section.current ? 'page' : undefined"
											>{{ section.title }}</a
										>
									</li>
									<li v-if="doc">
										<a :href="`docs/${markdownFilename(doc, setupFramework)}`">Open as Markdown</a>
									</li>
									<li class="small-repository">
										<a href="?page=introduction#quick-start">Quickstart</a>
									</li>
									<li class="small-repository">
										<a href="https://github.com/FallDownTheSystem/ui-sdk-table"
											>GitHub repository</a
										>
									</li>
								</ul>
							</nav>
							<DocPageList v-if="doc" :current="doc.id" />
						</div>
					</DialogContent>
				</Dialog>
			</div>
		</nav>
	</header>
</template>
