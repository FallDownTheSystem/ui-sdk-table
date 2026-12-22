# Styling

Give the table the looks of your app with CSS that reads its parts and its state.

The table has no looks of its own: no class, no colour and no inline style for state. Every element carries a `data-slot`, and its state shows as `aria-*` and `data-*` attributes and a few CSS variables. A style reads those. Write it in plain CSS, in Tailwind CSS or in the tokens of your design system.

<Example name="styling/sticky" caption="Scroll down to compare each station with the Extremes row: it shows the lowest low, highest high, most rain in a day and strongest gust across all readings. The headings and extremes stay in view. Scroll sideways on a phone, or turn on Wide columns on a larger screen: station names stay pinned while the measures move." />

## Parts

| Part | `data-slot` | Element |
| --- | --- | --- |
| The table | `table` | `table` |
| The head, the body and the foot | `table-head`, `table-body`, `table-foot` | `thead`, `tbody`, `tfoot` |
| A column | `table-col` | `col` |
| A header row | `table-header-row` | `tr` |
| A body row and a footer row | `table-row` | `tr` |
| The row of an empty or a loading table | `table-plain-row` | `tr` |
| The stand-in for rows of the row window | `table-spacer` | `tr` |
| The stand-in for columns of the [column window](./row-window.md#a-window-over-the-columns) | `table-col-spacer` in the `colgroup`, `table-cell-spacer` in each row | `col`, `td` |
| A cell | `table-cell` | `th` in the head and for a row number, else `td` |
| The editor of a cell | `table-editor` | `input` |
| Why an edit was refused | `table-edit-error` | `span` |
| The handle of a [resize](./column-resize.md) | `table-resizer` | `span` |
| The fill handle of a sheet | `table-fill-handle` | `span` |

In the reference table, the default header of a sortable column contains a `button` without a `data-slot`. When you replace the header content, you supply the button too.

## State as attributes

| What | Where | Attribute |
| --- | --- | --- |
| Kind of a row | `tr` | `data-kind`: `row`, `group`, `detail`, `empty`, `letters` |
| Kind of a cell of a group row | `td` | `data-kind`: `group-label`, `group-total`, `group-blank` |
| Column of a cell | cell | `data-column` |
| Format | cell | `data-format`, the name of the format that makes the text |
| Sort | header cell | `aria-sort`, `data-sorted` (`asc`, `desc`), `data-sort-index` from 1 |
| A selected row | `tr` | `aria-selected="true"`, `data-selected`. A row that can be selected and is not has `aria-selected="false"` |
| An open tree row, group or detail | `tr` | `aria-expanded`, `data-expanded` |
| The level of a row of a tree or a group | `tr` | `aria-level`, from 1 |
| A pinned cell ([Column pinning](./column-pinning.md)) | cell | `data-pinned` (`start`, `end`), `data-pinned-edge` on the last one |
| A pinned or sticky row ([Pinned and sticky rows](./pinned-rows.md)) | `tr` | `data-pinned` (`top`, `bottom`), `data-sticky` (`top`, `bottom`) |
| A lead column | cell | `data-lead` |
| The cell with the tab stop | cell | `data-active` |
| A cell in a selected range | cell | `data-selected`, `data-range-edge` (`top`, `right`, `bottom`, `left`) |
| A cell that can be edited, or is | cell | `data-editable`, `data-editing`, `data-checking` while a check runs |
| A refused text | editor | `aria-invalid="true"`, `data-invalid` |
| Rows on their way | table | `aria-busy`, `data-loading` |
| Options that change keys | table | `data-cell-selection`, `data-sheet`, `data-row-window`, `data-column-window` |

The attributes of the data sheet and of formulas are on their own pages.

## CSS variables

| Variable | On | What it holds |
| --- | --- | --- |
| `--table-width` | table | The sum of the widths, for a table whose columns are resized |
| `--table-column-width` | cell | The width of the column of the cell |
| `--table-pin-offset` | pinned cell | How far it sticks from its edge |
| `--table-pin-start-size`, `--table-pin-end-size` | head, body | The widths of the pinned columns at each edge |
| `--table-sticky-offset` | sticky cell | How far it sticks from its edge |
| `--table-sticky-top-size`, `--table-sticky-bottom-size` | head, body | The heights of what sticks at each edge |
| `--table-row-height` | table | The height of a row in the row window |
| `--table-spacer-size` | spacer row, spacer cell | The height of the rows, or the width of the columns, that it stands in for |

A page with a fixed header or footer of its own sets `--table-sticky-top` and `--table-sticky-bottom` on the table or a parent, and the sticky rows stop there.

## Sticky rows and pinned columns

The table marks what sticks. The style makes it stick. Which rows stick is on [Pinned and sticky rows](./pinned-rows.md), and which columns on [Column pinning](./column-pinning.md):

```css
[data-slot='table'] tr[data-sticky] > * {
	position: sticky;
	z-index: 2;
	background: var(--background, Canvas);
}
[data-slot='table'] tr[data-sticky='top'] > * {
	inset-block-start: var(--table-sticky-offset, 0);
}
[data-slot='table'] tr[data-sticky='bottom'] > * {
	inset-block-end: var(--table-sticky-offset, 0);
}
[data-slot='table-cell'][data-pinned] {
	position: sticky;
	z-index: 1;
	background: var(--background, Canvas);
}
[data-slot='table-cell'][data-pinned='start'] {
	inset-inline-start: var(--table-pin-offset);
}
[data-slot='table-cell'][data-pinned='end'] {
	inset-inline-end: var(--table-pin-offset);
}
[data-slot='table'] tr[data-sticky] > [data-pinned] {
	z-index: 3;
}
```

- A sticky cell needs an opaque background, so the rows that scroll under it stay hidden.
- A row sticks inside its nearest scroll container. Give that container a height limit and `overflow: auto` to keep the headings in view as you scroll through the readings.
- Where a pinned column meets a sticky row, draw their shared cell above both layers. Otherwise a heading can slide over the station name.
- A cell that gets focus scrolls into view. Give the cells `scroll-margin-block: var(--table-sticky-top-size, 0) var(--table-sticky-bottom-size, 0)` and `scroll-margin-inline: var(--table-pin-start-size, 0) var(--table-pin-end-size, 0)`, so it stops beside what sticks and not under it.

## Give every part its classes

A design system often styles with classes, as Tailwind CSS does. UI SDK can give each part of a table its classes from one place around the table, so you need no component of your own around each part. Pass it the `table` primitive and a function of the slot. This example styles every table inside it:

<!-- framework:react -->
```tsx
import { table } from '@ui-sdk-table/core'
import { PartAttributesProvider, type PartAttributes } from '@ui-sdk/react/primitive'
import type { ReactNode } from 'react'

const classes: Record<string, string> = {
	root: 'w-full text-sm',
	row: 'border-b data-selected:bg-blue-50',
	cell: 'px-3 py-2 text-start',
}

const themed: PartAttributes<typeof table> = (slot, props) => ({
	...props,
	className: [classes[slot], props.className].filter(Boolean).join(' '),
})

export function TableTheme({ children }: { children: ReactNode }) {
	return (
		<PartAttributesProvider primitive={table} attributes={themed}>
			{children}
		</PartAttributesProvider>
	)
}
```
<!-- /framework -->

<!-- framework:vue -->
```vue
<script setup lang="ts">
import { table } from '@ui-sdk-table/core'
import { providePartAttributes } from '@ui-sdk/vue/primitive'

const classes: Record<string, string> = {
	root: 'w-full text-sm',
	row: 'border-b data-selected:bg-blue-50',
	cell: 'px-3 py-2 text-start',
}

providePartAttributes(table, (slot, attributes) => ({
	...attributes,
	class: [classes[slot], attributes.class],
}))
</script>

<template>
	<slot />
</template>
```
<!-- /framework -->

<!-- framework:svelte -->
```svelte
<script lang="ts">
	import { table } from '@ui-sdk-table/core'
	import { providePartAttributes } from '@ui-sdk/svelte/primitive'
	import type { Snippet } from 'svelte'

	let { children }: { children: Snippet } = $props()

	const classes: Record<string, string> = {
		root: 'w-full text-sm',
		row: 'border-b data-selected:bg-blue-50',
		cell: 'px-3 py-2 text-start',
	}

	providePartAttributes(table, (slot, attributes) => ({
		...attributes,
		class: [classes[slot], attributes.class],
	}))
</script>

{@render children()}
```
<!-- /framework -->

<!-- framework:solid -->
```tsx
import { table } from '@ui-sdk-table/core'
import { PartAttributesProvider } from '@ui-sdk/solid/primitive'
import type { ParentProps } from 'solid-js'

const classes: Record<string, string> = {
	root: 'w-full text-sm',
	row: 'border-b data-selected:bg-blue-50',
	cell: 'px-3 py-2 text-start',
}

export function TableTheme(props: ParentProps) {
	return (
		<PartAttributesProvider
			primitive={table}
			attributes={(slot, given) => ({ ...given, class: [classes[slot], given.class] })}
		>
			{props.children}
		</PartAttributesProvider>
	)
}
```
<!-- /framework -->

<!-- framework:angular -->
```angular-ts
import { Component } from '@angular/core'
import { table } from '@ui-sdk-table/core'
import { providePartAttributes } from '@ui-sdk/angular/primitive'

const classes: Record<string, string> = {
	root: 'w-full text-sm',
	row: 'border-b data-selected:bg-blue-50',
	cell: 'px-3 py-2 text-start',
}

@Component({
	selector: 'app-table-theme',
	template: '<ng-content />',
	providers: [providePartAttributes(table, (slot) => ({ class: classes[slot] }))],
})
export class TableTheme {}
```
<!-- /framework -->

<!-- framework:web-components -->
```ts
import { table } from '@ui-sdk-table/core'
import { providePartAttributes } from '@ui-sdk/web'

const classes: Record<string, string> = {
	root: 'w-full text-sm',
	row: 'border-b data-selected:bg-blue-50',
	cell: 'px-3 py-2 text-start',
}

providePartAttributes(document.body, table, (slot) => ({ class: classes[slot] }))
```
<!-- /framework -->

- The name of a slot is its `data-slot` without `table-`, and `root` for the table itself.
- It works for the native parts and for the [reference table](./reference-implementation.md).
- Header cells and body cells have the same slot, `cell`. Tell them apart in CSS (`th`, `td`), or give a class to one kind of cell with `cellAttrs` of the reference table.
- The function runs for each part that renders, so keep it cheap: read constants, and leave state to selectors such as `data-selected`.
- `table` comes from `@ui-sdk-table/core`. Add that package to your app, at the version of the adapter: the function reaches only the parts that were made from the same copy.

UI SDK describes the function in full on its page Custom Parts, such as [the one for Vue](https://ui-sdk.dev/docs/vue/custom-parts#give-parts-their-attributes).

## Right to left

Set `dir="rtl"` on the page or a parent. The arrow keys follow the reading direction, and a pin to the start sticks at the right edge. Use logical properties, such as `inset-inline-start`, in your style.

See the [Style tiles of the sink](../sink?only=style): four looks of the same table, each in CSS of its own.

## Keep going

- [Cells and slots](./cells-and-slots.md) gives rows and cells a class of your own.
