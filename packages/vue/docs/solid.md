# Solid

Render the table’s sorted row model with a keyed `For` and control selection with a Solid signal.

For exact imports and part signatures, see the [Solid API reference](./api-solid.md).

## Install

```sh
pnpm add @ui-sdk-table/solid
```

Use Solid 2 (`solid-js` and `@solidjs/web`) and its JSX compiler. Set `jsx` to `preserve` and `jsxImportSource` to `@solidjs/web`. In a Vite app use `@solidjs/vite-plugin` and add `optimizeDeps: { exclude: ['@ui-sdk/core'] }` so your app and the renderer share a single core. See [installation](./installation.md) for peer dependencies.

## First table

Tab to **Name** and press Enter to sort. Move down to a name and press Space to select its row. The table supplies focus, sorting and ARIA; you supply the elements and their content.

```tsx title="People.tsx"
import { createSignal, For } from 'solid-js'
import {
	TableRoot, TableHead, TableHeaderRow, TableHeaderCell,
	TableBody, TableRow, TableCell,
} from '@ui-sdk-table/solid'

type Person = { id: string; name: string }
const people: Person[] = [{ id: 'lin', name: 'Lin' }, { id: 'ada', name: 'Ada' }]
const columns = [{ id: 'name', header: 'Name', sortable: true }]

export default function People() {
	const [selected, setSelected] = createSignal<string[]>([])
	return (
		<>
			<TableRoot aria-label="People" rows={people} columns={columns}
				selection="multiple" selected={selected()} onSelectedChange={next => setSelected(next)}>
				<TableHead>
					<TableHeaderRow index={0}>
						<TableHeaderCell header value="h|name" row={0} col={0}>Name</TableHeaderCell>
					</TableHeaderRow>
				</TableHead>
				<TableBody<Person>>{body => (
					<For each={body.rows} keyed={entry => entry.id}>{(entry, i) => {
						const index = () => body.headerRowCount + i()
						const name = () => {
							const node = entry().node
							return node.kind === 'row' ? node.row.name : String(node.value)
						}
						return (
							<TableRow value={entry().id} index={index()}>
								<TableCell value={`r|${entry().id}|name`} row={index()} col={0}>
									{name()}
								</TableCell>
							</TableRow>
						)
					}}</For>
				)}</TableBody>
			</TableRoot>
			<p>{selected().length} selected</p>
		</>
	)
}
```

Use `TableRoot` for your own composition. The package root keeps `Table` as an alias. `TableRoot` accepts the core `TableOptions<Row>` and native table props. It does **not** generate a head or body. A `TableBody` child function receives the current model: iterate `body.rows`, **not the input array**, so each visible name stays at its grid position after sorting or filtering. The generic on `TableBody<Person>` describes the row type supplied to the nearest root. The primitive keeps the original object at `node.row` for a data row.

`row`, `col` and row `index` are zero-based and include header rows. Use a stable `id` or `getRowId`. Key `For` by that id; read `entry()` and `i()` inside reactive expressions so replacements and moves reach the right DOM nodes.

## Other parts and options

- Put `TableCol` inside a native `colgroup`. Use `TableFoot` with `TablePlainRow` for a footer, and `TableSpacer` for a virtualized gap.
- Use `TableResizer` inside a resizable header. The `TableCell` child function receives `editing`, `error` and `fillHandle`; use them to decide when to render `TableEditor`, `TableEditError` and `TableFillHandle`.
- Use `class` to style a part. To change its element, use `render={(props) => <td {...props} />}` on a cell and forward all props. No stylesheet is required.
- Omit `selected` and use `defaultSelected` for uncontrolled selection. With a controlled signal, `onSelectedChange(next, details)` lets you accept the change into the signal or call `details.cancel()` to refuse it.

## Optional reference composition

To see a complete composition, import `Table` from `@ui-sdk-table/solid/reference`. This separate entry generates headers, keyed rows, cells, editors and totals. It does not add styles. Prefer `TableRoot` and the separate parts for markup that your app owns.

```tsx
import { Table } from '@ui-sdk-table/solid/reference'

<Table aria-label="People" rows={people} columns={columns}
  slots={{ 'col-name': ({ row, text }) => <strong title={row.id}>{text}</strong> }} />
```

Use `slots.cell` for all data cells or `slots['col-name']` for just the `name` column. The column-specific function wins. Use `rowAttrs`, `cellAttrs` or `sectionAttrs` for attributes on generated elements. Signal reads, controlled callbacks and the controller work as they do on `TableRoot`.
