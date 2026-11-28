<script setup lang="ts">
import { Button } from '@ui-sdk/vue/button'
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

const parts = [
	{ label: 'Grid focus', name: 'createTableGrid', note: 'Move between cells.' },
	{ label: 'Range', name: 'createTableRange', note: 'Select a block.' },
	{ label: 'Editor', name: 'createCellEdit', note: 'Change a value.' },
]
const drawing = useTemplateRef<HTMLElement>('drawing')
const narrow = ref(false)
let observer: ResizeObserver | undefined
onMounted(() => {
	if (!drawing.value) return
	observer = new ResizeObserver(([entry]) => {
		if (entry) narrow.value = entry.contentRect.width < 480
	})
	observer.observe(drawing.value)
})
onBeforeUnmount(() => observer?.disconnect())
const picked = ref(0)
const hover = ref<number | null>(null)
const active = computed(() => hover.value ?? picked.value)
const rows = [
	['Linen', '240'],
	['Vellum', '80'],
	['Kraft', '360'],
]
</script>

<template>
	<section class="home-poster home-blueprint" aria-label="Table blueprint">
		<div ref="drawing" class="blueprint-body">
			<svg
				class="blueprint-drawing"
				:viewBox="narrow ? '50 16 370 312' : '0 0 500 324'"
				role="img"
				aria-label="A grid blueprint with three numbered callouts: keyboard focus, cell selection, and an editor."
			>
				<path class="guide" d="M60 16v288 M360 16v288 M24 102h350 M24 146h350 M24 190h350" />
				<path
					class="measure"
					d="M60 34H360 M60 29v10 M360 29v10 M40 102v44 M35 102h10 M35 146h10"
				/>
				<rect x="161" y="24" width="98" height="16" class="paper" />
				<text x="210" y="37" text-anchor="middle" class="meta">COLUMN WIDTHS</text>
				<text x="31" y="127" text-anchor="end" class="meta">44</text>
				<rect x="60" y="54" width="300" height="180" class="paper edge" />
				<path class="measure" d="M232 54v180 M60 102h300 M60 146h300 M60 190h300" />
				<text x="75" y="83" class="cell">Paper</text>
				<text x="247" y="83" class="cell">Copies</text>
				<g v-for="(row, i) in rows" :key="row[0]">
					<text x="75" :y="129 + i * 44" class="cell">{{ row[0] }}</text>
					<text x="247" :y="129 + i * 44" class="cell">{{ row[1] }}</text>
				</g>
				<rect
					x="62"
					y="104"
					width="168"
					height="40"
					fill="none"
					:class="active === 0 ? 'accent-edge' : 'edge'"
				/>
				<rect
					x="234"
					y="104"
					width="124"
					height="84"
					:class="active === 1 ? 'range-on' : 'range'"
				/>
				<rect
					x="67"
					y="195"
					width="158"
					height="34"
					class="paper"
					:class="active === 2 ? 'accent-edge' : 'edge'"
				/>
				<text x="75" y="218" class="cell">Kraft</text>
				<path d="M111 201v20" class="measure" />
				<g
					v-for="(part, i) in parts"
					:key="part.name"
					:data-lit="active === i || undefined"
					class="tag"
					@click="picked = i"
				>
					<path :d="['M230 112h138l26 -36', 'M358 170h20l16 -8', 'M225 222h144l25 15'][i]" />
					<circle :cx="[230, 358, 225][i]" :cy="[112, 170, 222][i]" r="2.5" />
					<rect x="394" :y="[67, 153, 228][i]" width="18" height="18" />
					<text x="403" :y="[80, 166, 241][i]" text-anchor="middle" class="num">{{ i + 1 }}</text>
					<text x="420" :y="[80, 166, 241][i]" class="meta">{{ part.label.toUpperCase() }}</text>
				</g>
				<g v-for="(key, i) in ['←', '↑', '↓', '→']" :key="key">
					<rect :x="246 + i * 29" y="258" width="23" height="23" class="edge paper" />
					<text :x="257 + i * 29" y="274" text-anchor="middle" class="cell">{{ key }}</text>
				</g>
				<text x="60" y="322" class="meta">TABLE · 1:1</text>
			</svg>
			<div
				class="blueprint-legend"
				role="group"
				aria-label="Behaviors in a table"
				@pointerleave="hover = null"
			>
				<Button
					v-for="(part, i) in parts"
					:key="part.name"
					:aria-pressed="picked === i"
					:data-lit="active === i || undefined"
					@pointerenter="
						(event) => {
							if (event.pointerType === 'mouse') hover = i
						}
					"
					@click="
						picked = i;
						hover = null
					"
					><span><b aria-hidden="true">{{ i + 1 }}</b><code>{{ part.name }}</code></span
					><small>{{ part.note }}</small></Button
				>
			</div>
		</div>
	</section>
</template>

<style scoped>
.home-blueprint {
	grid-area: blueprint;
	background-color: var(--background);
}
.home-blueprint::before {
	background-image:
		linear-gradient(to right, var(--strong) 1px, transparent 1px),
		linear-gradient(to bottom, var(--strong) 1px, transparent 1px),
		linear-gradient(to right, var(--line) 1px, transparent 1px),
		linear-gradient(to bottom, var(--line) 1px, transparent 1px);
	background-size:
		96px 96px,
		96px 96px,
		12px 12px,
		12px 12px;
	background-position: -1px -1px;
}
.blueprint-body {
	position: relative;
	display: flex;
	flex: 1;
	flex-direction: column;
	justify-content: center;
	gap: 2.5rem;
}
.blueprint-drawing {
	width: 100%;
	height: auto;
	max-width: 43rem;
	align-self: center;
	overflow: visible;
}
.guide {
	fill: none;
	stroke: var(--foreground);
	opacity: 0.3;
	stroke-dasharray: 3 3;
}
.measure,
.tag path {
	fill: none;
	stroke: currentColor;
}
.paper {
	fill: var(--background);
}
.edge {
	stroke: var(--foreground);
}
.cell {
	fill: var(--foreground);
	font: 15px var(--font-sans);
}
.meta,
.num {
	font: 9px var(--font-mono);
	letter-spacing: 0.06em;
	fill: var(--muted-foreground);
}
.tag {
	color: var(--foreground);
	fill: currentColor;
	cursor: pointer;
}
.tag[data-lit],
.tag[data-lit] .meta {
	color: var(--blue);
	fill: var(--blue);
}
.tag .num {
	fill: var(--background);
}
.accent-edge,
.range-on {
	stroke: var(--blue);
	stroke-width: 2;
}
.range-on,
.range {
	fill: color-mix(in oklab, var(--foreground) 5%, transparent);
}
.range-on {
	fill: color-mix(in oklab, var(--blue) 10%, transparent);
}
.blueprint-legend {
	display: grid;
	gap: 0.5rem;
}
.blueprint-legend button {
	border: 1px solid var(--frame);
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
	padding: 0.625rem 0.75rem;
	text-align: start;
	background: var(--background);
	color: inherit;
}
.blueprint-legend [data-lit] {
	border-color: var(--blue);
	color: var(--blue);
}
.blueprint-legend span {
	display: flex;
	align-items: center;
	gap: 0.5rem;
}
.blueprint-legend b {
	display: grid;
	place-items: center;
	width: 18px;
	height: 18px;
	background: var(--foreground);
	color: var(--background);
	font: 9px var(--font-mono);
}
.blueprint-legend [data-lit] b {
	background: var(--blue);
}
.blueprint-legend code {
	font: 17px/1.25 var(--font-mono);
}
.blueprint-legend small {
	font-size: 0.875rem;
	color: var(--muted-foreground);
}
@container (min-width:35rem) {
	.blueprint-legend {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}
	.blueprint-legend code {
		font-size: clamp(0.76rem, 2cqi, 1.0625rem);
	}
}
@container (max-width:30rem) {
	.blueprint-drawing {
		width: 100%;
		overflow: hidden;
	}
}
</style>
