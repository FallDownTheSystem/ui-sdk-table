<script lang="ts" generics="Row">
	import { getContext, onDestroy, type Snippet } from 'svelte'
	import type { PrimitiveHandle } from '@ui-sdk/svelte/primitive'
	import { table } from 'ui-sdk-table-core'
	import {
		referenceStructureKeys, renderReference, type ReferenceOptions,
	} from 'ui-sdk-table-core/reference'
	import Tree from './Tree.svelte'
	import type { ReferenceProps, ViewNode } from './types'

	let { source }: { source: ReferenceProps<Row> } = $props()
	const handle = getContext<PrimitiveHandle<typeof table>>(table)
	function structure() {
		const state = handle.instance.get()
		return referenceStructureKeys.map((key) => state[key])
	}
	let seen = structure()
	let version = $state(0)
	onDestroy(handle.instance.subscribe(() => {
		const next = structure()
		if (next.some((item, i) => item !== seen[i])) version++
		seen = next
	}))

	const content = $derived.by(() => {
		void version
		const slots: Record<string, (argument: unknown) => ViewNode> = {}
		for (const [name, snippet] of Object.entries(source.snippets ?? {})) {
			if (typeof snippet === 'function') {
				slots[name] = (argument) => ({ kind: 'snippet', snippet: snippet as Snippet<[unknown]>, argument })
			}
		}
		const { rowAttrs, cellAttrs, sectionAttrs } = source
		return renderReference<ViewNode>(
			handle.api,
			(kind, props, children) => ({ kind, props, children }),
			{ slots, rowAttrs, cellAttrs, sectionAttrs } as ReferenceOptions<ViewNode>,
		)
	})
</script>

<Tree {content} />
