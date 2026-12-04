<script setup lang="ts">
import { pageHref } from '../page'
</script>

<template>
	<a class="brand" :href="pageHref('home')" aria-label="UI SDK Table home">
		<svg aria-hidden="true" width="24" height="24" viewBox="0 0 32 32" fill="currentColor">
			<path
				fill-rule="evenodd"
				d="M4 6h24v20H4zm2 6v5h7v-5zm9 0v5h11v-5zm-9 7v5h7v-5zm9 0v5h11v-5z"
			/>
		</svg>
		<span aria-hidden="true">/</span>UI SDK<span aria-hidden="true">|</span>Table
	</a>
</template>
<style scoped>
.brand {
	display: inline-flex;
	align-items: center;
	gap: 0.35em;
	white-space: nowrap;
}
.brand svg {
	display: block;
	flex: none;
	color: light-dark(#000, #fff);
}
.brand span {
	opacity: 0.5;
	font-weight: 400;
}
@media (max-width: 28rem) {
	.brand {
		font-size: 0.875rem;
		gap: 0.2em;
	}
	.brand svg {
		width: 20px;
		height: 20px;
	}
}
</style>
