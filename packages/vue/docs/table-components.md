# Table components

Compose a table from native parts. Start with the root, add the header and body, then choose the interactive parts you need.

## Choose a component

| What you need | Parts |
| --- | --- |
| Supply rows, columns, options and change callbacks | [TableRoot](./component-root.md) |
| Render column headers | [TableHead](./component-head.md), [TableHeaderRow](./component-header-row.md), [TableHeaderCell](./component-header-cell.md) |
| Render the visible records and their cells | [TableBody](./component-body.md), [TableRow](./component-row.md), [TableCell](./component-cell.md) |
| Lay out columns or resize a column | [TableCol](./component-col.md), [TableResizer](./component-resizer.md) |
| Show a footer or a structural row | [TableFoot](./component-foot.md), [TablePlainRow](./component-plain-row.md) |
| Reserve space for rows outside the window | [TableSpacer](./component-spacer.md) |
| Reserve space for columns outside the window | [TableColSpacer](./component-col-spacer.md), [TableCellSpacer](./component-cell-spacer.md) |
| Edit a value and show a validation error | [TableEditor](./component-editor.md), [TableEditError](./component-edit-error.md) |
| Fill cells from a selection | [TableFillHandle](./component-fill-handle.md) |

Each component page explains its inputs, the events it handles and the behavior supplied by the primitive. Structural parts do not introduce their own change events. Use the selected framework’s example below to see how the parts fit together.

```vue title="parts.vue"
<script setup lang="ts">
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeaderCell,
	TableHeaderRow,
	TableRoot,
	TableRow,
	type ColumnDef,
} from '@ui-sdk-table/vue'

type Planet = { id: string; name: string; moons: number }

const planets: Planet[] = [
	{ id: 'mars', name: 'Mars', moons: 2 },
	{ id: 'jupiter', name: 'Jupiter', moons: 95 },
	{ id: 'saturn', name: 'Saturn', moons: 146 },
]

// `TableRoot` is not generic: its columns are `ColumnDef` of rows of an unknown type.
const columns: ColumnDef[] = [
	{ id: 'name', header: 'Planet' },
	{ id: 'moons', header: 'Moons' },
]
</script>

<template>
	<!-- The root takes the options of the table. Each part gets a key of its own as `value`, and its place in the grid. -->
	<TableRoot :rows="planets" :columns="columns" aria-label="Planets and their moons">
		<TableHead>
			<TableHeaderRow value="header" :index="0">
				<TableHeaderCell
					v-for="(column, col) in columns"
					:key="column.id"
					:value="`h|${column.id}`"
					:row="0"
					:col="col"
					header
				>
					{{ column.header }}
				</TableHeaderCell>
			</TableHeaderRow>
		</TableHead>
		<TableBody>
			<TableRow
				v-for="(planet, index) in planets"
				:key="planet.id"
				:value="planet.id"
				:index="index + 1"
			>
				<TableCell :value="`${planet.id}|name`" :row="index + 1" :col="0">{{
					planet.name
				}}</TableCell>
				<TableCell :value="`${planet.id}|moons`" :row="index + 1" :col="1">{{
					planet.moons
				}}</TableCell>
			</TableRow>
		</TableBody>
	</TableRoot>
</template>
```

Click Mars, then press ArrowRight to reach its moon count and ArrowDown to reach Jupiter’s. The parts move focus without an arrow-key handler in the example.

## The four layers

1. **Behaviors** implement individual interactions. For example, `createTableGrid` handles grid focus and `createTableRange` handles a range of cells. These are pieces of the table implementation, not separate imports you need in an app.
2. **The primitive**, `table` from `@ui-sdk-table/core`, connects those behaviors to the row model and table state. It defines what each element does: which cell can take focus, which role and attributes it exposes, and how it responds to a key. It doesn't render the rows.
3. **Parts** bind the primitive to elements you compose. In the example, the app supplies the header, rows, cells and their text. The cell part supplies the focus and keyboard behavior; your CSS can target it with `[data-slot="table-cell"]`.
4. **The reference implementation** is an optional composition of those parts. It turns rows and columns into a complete table, including grouped headers, editors and a footer. Read the [reference implementation source code](./reference-implementation.md#source-code) to see where it puts an editor or how it renders a group. You don't need the reference to use the parts.

## Two kinds of slot

A **primitive slot** describes an element's job: for example, both a column header and a body cell use `cell`. Supplying **content** is a different job. With parts, you put the content inside the cell yourself. With the reference, you can replace the content of a column while keeping the cell element and its behavior.

In Vue, put content inside `TableCell`. The reference `Table` from `@ui-sdk-table/vue/reference` also offers named scoped slots: `<template #col-name="{ text }"><strong>{{ text }}</strong></template>` changes just the `name` column. Bind selection with `v-model:selected="selected"`. The scoped slot supplies content; it doesn't replace the primitive's `cell` slot.

## Build a table from the parts

Give the root `rows`, `columns` and an accessible name. Give each row a stable `id` (or supply `getRowId`) and each column an `id`. A row part's `value` is its row id. A cell part's `value` identifies that cell: Mars's moon count stays `mars|moons` even if Mars changes position.

**Identity stays fixed; coordinates follow the view.** Here the header row has `value="header"` and `index` 0. The first body row has `index` 1; its moon count has `row` 1 and `col` 1. Set `header` on each column header. If you add sorting, filtering or paging, render the model's visible rows rather than the original array so the coordinates still match what the user sees.

Import `TableRoot`, `TableRow` and `TableCell` from `@ui-sdk-table/vue`. Pass `:rows="planets" :columns="columns"`. The parts root isn't generic: keep `planets` typed as `Planet[]`, but declare `columns: ColumnDef[]`, not `ColumnDef<Planet>[]`. In a `v-for`, use `:key="planet.id" :value="planet.id" :index="i + 1"` on `TableRow`. See the [Vue guide](./vue.md) and [Vue API](./api-vue.md).

Inspect the example: the root has role `grid` and reports `aria-rowcount` and `aria-colcount`. The header and body cells have roles `columnheader` and `gridcell`. Grid coordinates start at zero in code, but `aria-rowindex` and `aria-colindex` start at one. As you move with the arrow keys, `tabindex="0"` follows the active cell.

## Names

The primitive's structural slots are `root`, `head`, `body`, `foot`, `col`, `header-row`, `row`, `plain-row`, `cell` and `spacer`. For editing, filling and resizing it also defines `editor`, `edit-error`, `fill-handle` and `resizer`. These are the names behind the `data-slot` attributes: for example, `[data-slot="table-header-row"]` targets a header row regardless of which renderer created it.
