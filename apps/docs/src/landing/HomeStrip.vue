<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import HomeDemoCard from './HomeDemoCard.vue'
import { builds, starters } from './home-demos'
const props = defineProps<{ build?: boolean }>()
const cards = computed(() => (props.build ? builds : starters))
const phoneCards = computed(() => cards.value.filter((card) => card.phone))
const strip = useTemplateRef<HTMLElement>('strip')
const active = ref(0),
	playing = ref(false)
function visible() {
	return Array.from(strip.value?.querySelectorAll<HTMLElement>('[data-phone]') ?? [])
}
function scroll() {
	const list = strip.value
	if (!list || list.scrollWidth <= list.clientWidth) return
	const center = list.getBoundingClientRect().left + list.clientWidth / 2
	let best = Infinity
	visible().forEach((el, i) => {
		const distance = Math.abs(el.getBoundingClientRect().left + el.offsetWidth / 2 - center)
		if (distance < best) {
			best = distance
			active.value = i
		}
	})
}
function go(i: number) {
	const list = strip.value
	const card = visible()[i]
	if (!list || !card) return
	list.scrollTo({
		left: card.offsetLeft - (list.clientWidth - card.offsetWidth) / 2,
		behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
	})
}
function play() {
	if (!playing.value && active.value === phoneCards.value.length - 1) go(0)
	playing.value = !playing.value
}
let timer: ReturnType<typeof setTimeout> | undefined
watch([playing, active], () => {
	clearTimeout(timer)
	if (playing.value)
		timer = setTimeout(() => {
			if (active.value === phoneCards.value.length - 1) playing.value = false
			else go(active.value + 1)
		}, 4000)
})
onBeforeUnmount(() => clearTimeout(timer))
</script>
<template>
	<div
		ref="strip"
		class="home-strip"
		:data-builds="build || undefined"
		:aria-label="build ? 'Table compositions' : 'Starter components'"
		role="group"
		@scroll.passive="scroll"
		@pointerdown="playing = false"
		@focusin="playing = false"
	>
		<HomeDemoCard v-for="card in cards" :key="card.id" :demo="card" :build="Boolean(build)" />
		<div v-if="!build" class="strip-filler" aria-hidden="true" />
	</div>
	<div
		class="strip-controls"
		role="group"
		:aria-label="build ? 'Browse compositions' : 'Browse starter components'"
	>
		<div class="strip-dots">
			<Button
				v-for="(card, i) in phoneCards"
				:key="card.id"
				:aria-label="card.name"
				:aria-current="active === i ? 'true' : undefined"
				@click="
					playing = false;
					go(i)
				"
				><span :data-playing="(playing && active === i) || undefined"
			/></Button>
		</div>
		<Button @click="play">{{ playing ? 'Pause' : 'Play' }}</Button>
	</div>
</template>
