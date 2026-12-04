<script setup lang="ts">
import { Toggle, ToggleGroup } from '@ui-sdk/vue/toggle'
import { shallowRef } from 'vue'
import { readColorScheme, setColorScheme } from './color-scheme'
import DocIcon from './DocIcon.vue'
import { siteHref } from '../page'

const themes = ['system', 'light', 'dark'] as const
const scheme = shallowRef(readColorScheme())
function changeTheme(values: readonly string[]) {
	const next = themes.find((value) => value === values.at(-1))
	if (!next) return
	setColorScheme(next)
	scheme.value = next
}
</script>

<template>
	<footer class="doc-footer">
		<div class="footer-bar">
			<div class="footer-credit">
				<a class="footer-brand" href="https://fdts.dev/">
					<img :src="siteHref('fdts.svg')" alt="fdts.dev" width="32" height="32" />
				</a>
				<p>
					The
					<a class="footer-source" href="https://github.com/FallDownTheSystem/ui-sdk-table"
						>source code</a
					>
					is available on GitHub.
				</p>
			</div>
			<ToggleGroup
				class="theme-switch"
				aria-label="Theme"
				:value="[scheme]"
				@value-change="changeTheme"
			>
				<Toggle
					v-for="theme in themes"
					:key="theme"
					:value="theme"
					:aria-label="theme[0]?.toUpperCase() + theme.slice(1)"
					><DocIcon :name="theme"
				/></Toggle>
			</ToggleGroup>
		</div>
	</footer>
</template>

<style scoped>
.doc-footer {
	width: 100%;
	max-width: 1920px;
	padding-inline: 1.5rem;
	margin-inline: auto;
	color: var(--foreground);
	font-family: var(--font-sans);
}
.footer-bar {
	display: flex;
	justify-content: space-between;
	align-items: center;
	flex-wrap: wrap;
	gap: 1rem;
	padding-block: 2rem;
	border-block-start: 1px solid color-mix(in oklab, var(--foreground) 6%, transparent);
}
.footer-credit {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	font-size: 13px;
}
.footer-credit p {
	margin: 0;
}
.footer-brand img {
	display: block;
}
.footer-source {
	color: inherit;
	text-underline-offset: 3px;
	text-decoration-color: color-mix(in oklab, var(--foreground) 25%, transparent);
}
.footer-source:hover {
	text-decoration-color: currentColor;
}
.theme-switch {
	display: flex;
	gap: 4px;
}
.theme-switch button {
	position: relative;
	display: grid;
	place-items: center;
	width: 2rem;
	height: 2rem;
	padding: 0;
	border: 1px solid transparent;
	border-radius: var(--radius);
	background: transparent;
	color: var(--muted-foreground);
}
.theme-switch button::after {
	content: '';
	position: absolute;
	inset: -5px 0;
}
.theme-switch button:hover,
.theme-switch [data-pressed] {
	color: var(--foreground);
}
.theme-switch [data-pressed] {
	border-color: var(--foreground);
}
.doc-footer :is(button, a):focus-visible {
	outline: 2px solid var(--blue);
	outline-offset: 2px;
	border-radius: var(--radius);
}
@media (min-width: 40rem) {
	.doc-footer {
		padding-inline: 2rem;
	}
}
@media (min-width: 64rem) {
	.doc-footer {
		padding-inline: 2.5rem;
	}
}
</style>
