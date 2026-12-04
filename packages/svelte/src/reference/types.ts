import type { Snippet } from 'svelte'
import type { SvelteHTMLElements } from 'svelte/elements'
import type { TableOptions } from '@ui-sdk-table/core'
import type {
	ReferenceSlots,
	TableAttrsProps,
	ReferenceKind,
	ReferenceContent,
	ReferenceState,
	PartAttrs,
} from '@ui-sdk-table/core/reference'

type ToSnippet<F> = NonNullable<F> extends (...args: infer Args) => unknown ? Snippet<Args> : never
export type TableSnippets<Row> = {
	[K in keyof ReferenceSlots<Row, unknown>]?: ToSnippet<ReferenceSlots<Row, unknown>[K]>
}
export type ReferenceProps<Row> = TableOptions<Row> &
	TableAttrsProps<Row> &
	Omit<SvelteHTMLElements['table'], keyof TableOptions<Row> | 'children'> & {
		snippets?: TableSnippets<Row>
	}

export type ViewNode =
	| { kind: 'snippet'; snippet: Snippet<[unknown]>; argument: unknown }
	| {
			kind: ReferenceKind
			props: PartAttrs
			children?: (state: ReferenceState) => ReferenceContent<ViewNode>
	  }
export type ViewContent = ReferenceContent<ViewNode>
