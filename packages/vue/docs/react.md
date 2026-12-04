# React

Compose a native table in JSX and let the table primitive handle grid focus, selection and ARIA.

For exact imports and part signatures, see the [React API reference](./api-react.md).

## Install

```sh
pnpm add @ui-sdk-table/react
```

Use React 19 and React DOM 19. The adapter uses `@ui-sdk/react/primitive`; see [installation](./installation.md) for UI SDK peer dependencies and TypeScript setup.

## First table

Tab to **Name** and press Enter to sort. Move down to a name and press Space to select its row. The count comes from React state; the row’s `aria-selected` comes from the primitive.

```tsx title="People.tsx"
'use client'

import { useState } from 'react'
import {
	TableRoot, TableHead, TableHeaderRow, TableHeaderCell,
	TableBody, TableRow, TableCell,
} from '@ui-sdk-table/react'

type Person = { id: string; name: string }
const people: Person[] = [{ id: 'lin', name: 'Lin' }, { id: 'ada', name: 'Ada' }]
const columns = [{ id: 'name', header: 'Name', sortable: true }]

export default function People() {
	const [selected, setSelected] = useState<string[]>([])
	return (
		<>
			<TableRoot aria-label="People" rows={people} columns={columns}
				selection="multiple" selected={selected} onSelectedChange={setSelected}>
				<TableHead>
					<TableHeaderRow index={0}>
						<TableHeaderCell header value="h|name" row={0} col={0}>Name</TableHeaderCell>
					</TableHeaderRow>
				</TableHead>
				<TableBody<Person>>{body => body.rows.map(({ id, node }, i) => {
					const index = body.headerRowCount + i
					return (
						<TableRow key={id} value={id} index={index}>
							<TableCell value={`r|${id}|name`} row={index} col={0}>
								{node.kind === 'row' ? node.row.name : String(node.value)}
							</TableCell>
						</TableRow>
					)
				})}</TableBody>
			</TableRoot>
			<p>{selected.length} selected</p>
		</>
	)
}
```

Use `TableRoot` for your own composition. The package root keeps `Table` as an alias. `TableRoot` accepts `TableOptions<Row>` and native table props; infer `Row` from `rows`, or write `<TableRoot<Person>>`. A row needs a stable `id` or a `getRowId` callback. Give each part a stable `value`; use React’s `key` as well for lists. `row`, `col` and row `index` are zero-based grid positions, **including header rows**.

## Compose the parts

- `TableHead`, `TableBody` and `TableFoot` render `thead`, `tbody` and `tfoot`. `TableCol` goes inside a native `colgroup`.
- `TableHeaderRow` contains `TableHeaderCell` (`th`, with `header`); `TableRow` contains `TableCell` (`td`). Use `TablePlainRow` for a footer or an empty message, and `TableSpacer` for a virtualized gap.
- `TableResizer` goes inside a resizable column’s header. Render `TableEditor` while a cell is editing, `TableEditError` when validation fails, and `TableFillHandle` when the cell state calls for it.

Pass JSX as children or a function of part state. For example, the body function above reads `body.rows`, and a row’s child function can read `state.selected`. Use `className` to style a part, or `render` to replace its element while forwarding the supplied props and ref. The adapter adds no styles.

The root does not generate rows or cell content. `TableBody<Person>` describes the row type supplied to the nearest root. Iterate `body.rows`, **not the input array**, so rendered cells and grid coordinates stay in sync after sorting, filtering, grouping or paging.

For uncontrolled selection, omit `selected` and use `defaultSelected`. For controlled selection, `onSelectedChange(next, details)` is a request: accept `next` into React state, or call `details.cancel()` to refuse it. Other controlled options follow the same convention.

## Optional reference composition

For an example of how the parts fit together, import `Table` from `@ui-sdk-table/react/reference`. This separate entry generates the columns, headers, body rows, editors and totals. It does not add styles. Start with `TableRoot` and parts when your app owns the markup.

```tsx
import { Table } from '@ui-sdk-table/react/reference'

<Table aria-label="People" rows={people} columns={columns}
  slots={{ 'col-name': ({ row, text }) => <strong title={row.id}>{text}</strong> }} />
```

Use `slots.cell` for all data cells or `slots['col-name']` for just the `name` column. The column-specific function wins. Use `rowAttrs`, `cellAttrs` or `sectionAttrs` for attributes on generated elements. The reference uses the same options, controlled callbacks and controller as `TableRoot`.
