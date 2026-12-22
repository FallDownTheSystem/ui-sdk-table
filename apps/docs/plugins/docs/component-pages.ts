import { frameworkChoices } from '../../src/docs/nav.ts'

type Framework = (typeof frameworkChoices)[number]['id']
type Markup = Record<Framework, string>
type Part = {
	name: string
	summary: string
	composition: string
	inputs: string
	behavior: string
	markup: Markup
	notes?: Partial<Record<Framework, string>>
	example: string
}

// Literal component tags often read alike; bindings and state reads stay in the renderer's syntax.
function markup(
	jsx: string,
	vue: string,
	web: string,
	angular: string,
	svelte = jsx,
	solid = jsx,
): Markup {
	return { react: jsx, vue, svelte, solid, angular, 'web-components': web }
}

const partsExample = '[Move between planets with the arrow keys](./table-components.md).'
const widthsExample =
	'[Drag a header edge, then move or pin its column](./column-definitions.md#width-order-and-pins).'
const stickyExample = '[Scroll a table with sticky headings and totals](./styling.md).'
const windowExample = '[Jump to row 5,000 in the row window](./row-window.md).'
const columnsExample =
	'[Scroll 104 weeks of sales sideways](./row-window.md#a-window-over-the-columns).'
const editExample = '[Edit a price and try a value the column refuses](./cell-editing.md).'
const parts: ReadonlyMap<string, Part> = new Map<string, Part>(
	Object.entries({
		root: {
			name: 'TableRoot',
			summary: 'Connect rows and columns to one grid and supply the parts that render it.',
			composition:
				'Start here. Put a head and a body inside the root; add a column group or foot if you render widths or totals. Give the root an accessible name with `aria-label` or `aria-labelledby`. A root with data but no children does not generate a single cell.',
			inputs:
				'`rows?: readonly Row[]` and `columns?: readonly ColumnDef<Row>[]` describe the data. Omit them for an empty model. A row needs a stable `id` or a `getRowId` function. The other parts use these ids, not the source array indices. Options such as `selection` and `editable` belong here, not on each row or cell.',
			behavior:
				'The root supplies the grid (or treegrid) role and row and column counts. It binds grid focus and tracks fill and pick drags that outlive a single cell. Keyboard navigation starts on the focused cell. Listen for state changes at the root: for example, selection is initially empty; `defaultSelected` sets a starting value, while `selected` is controlled by the owner.',
			markup: markup(
				'<TableRoot aria-label="Orders" rows={orders} columns={columns}\n  selection="multiple" selected={selected} onSelectedChange={setSelected}>\n  <TableBody />\n</TableRoot>',
				'<TableRoot aria-label="Orders" :rows="orders" :columns="columns"\n  selection="multiple" v-model:selected="selected">\n  <TableBody />\n</TableRoot>',
				'<ui-table aria-label="Orders" selection="multiple"><ui-table-body></ui-table-body></ui-table>\n<script type="module">\n  const grid = document.querySelector(\'ui-table\')\n  grid.rows = orders\n  grid.columns = columns\n  grid.selected = []\n  grid.addEventListener(\'selectedchange\', event => { grid.selected = event.detail.value })\n</script>',
				'<table uiTable aria-label="Orders" [rows]="orders" [columns]="columns"\n  selection="multiple" [(selected)]="selected">\n  <tbody uiTableBody></tbody>\n</table>',
				'<TableRoot aria-label="Orders" rows={orders} {columns} selection="multiple" bind:selected>\n  <TableBody />\n</TableRoot>',
				'<TableRoot aria-label="Orders" rows={orders} columns={columns}\n  selection="multiple" selected={selected()} onSelectedChange={next => setSelected(next)}>\n  <TableBody />\n</TableRoot>',
			),
			notes: {
				react:
					'For `orders: Order[]`, use `ColumnDef<Order>[]`. The generic root infers `Order`; pass the next selected ids to a React state setter.',
				vue: 'The parts root is not generic. Keep `orders: Order[]`, but type the columns as `ColumnDef[]` rather than `ColumnDef<Order>[]`.',
				svelte:
					'The generic root accepts `Order[]` and `ColumnDef<Order>[]`. Bind selection to a `$state<string[]>([])` variable.',
				solid:
					'The generic root accepts `Order[]` and `ColumnDef<Order>[]`. Read the selected ids from the signal and accept changes through its setter.',
				angular:
					'The generic root takes its row type from `[rows]`, and accepts `ColumnDef<Order>[]`. `[(selected)]` takes a `signal<string[]>([])`. `(beforeSelectedChange)` can refuse a change with `$event.cancel()`.',
				'web-components':
					'Assign arrays as properties, not JSON attributes. A typed `TableElement<Order>` accepts `ColumnDef<Order>[]`; the inferred tag type uses `unknown`. Change events do not bubble: listen on the root and use `event.preventDefault()` to refuse a cancelable request.',
			},
			example: partsExample,
		},
		head: {
			name: 'TableHead',
			summary:
				'Group the header rows so their cells can share the pinned-column offsets and sticky-row measurements.',
			composition:
				'Put the head before the body. Add one [header row](./component-header-row.md) for each level of headings, and one more above them if you render column letters. Put header cells inside those rows, not directly in the head.',
			inputs:
				'No table-specific props. The head neither takes a list of columns nor generates headings. The root options and column definitions determine the header model; your composition supplies its markup.',
			behavior:
				'The head binds a `rowgroup` to the pinning and sticky-row behaviors. It does not sort, take focus or emit a header-click event. Enter to sort is handled by a sortable leaf header cell. Style the section with `[data-slot="table-head"]`.',
			markup: markup(
				'<TableHead><TableHeaderRow value="head" index={0} /></TableHead>',
				'<TableHead><TableHeaderRow value="head" :index="0" /></TableHead>',
				'<ui-table-head>\n  <ui-table-header-row value="head" index="0"></ui-table-header-row>\n</ui-table-head>',
				'<thead uiTableHead>\n  <tr uiTableHeaderRow value="head" [index]="0"></tr>\n</thead>',
			),
			example: stickyExample,
		},
		'header-row': {
			name: 'TableHeaderRow',
			summary: 'Give a level of column headings its grid position and its own sticky-row identity.',
			composition:
				'Nest this row in the head and place [header cells](./component-header-cell.md) inside it. For a grouped header, render one row per level. A row of column letters, when enabled, comes before all other headings.',
			inputs:
				'`index: number` is the zero-based grid row. `value?: string` is the part key: give every header row a distinct, stable value even though the type permits omitting it. Otherwise multiple header rows share a part and only the last can stick.',
			behavior:
				'The primitive supplies role `row` and `aria-rowindex` equal to `index + 1`. With `stickyHeader` on the root it measures this row and marks it `data-sticky="top"`; without it the row scrolls normally. There is no row selection, change callback or key handler on a header row.',
			markup: markup(
				'<TableHeaderRow value="head" index={0}>\n  <TableHeaderCell value="head:price" header row={0} col={0}>Price</TableHeaderCell>\n</TableHeaderRow>',
				'<TableHeaderRow value="head" :index="0">\n  <TableHeaderCell value="head:price" header :row="0" :col="0">Price</TableHeaderCell>\n</TableHeaderRow>',
				'<ui-table-header-row value="head" index="0">\n  <ui-table-cell value="head:price" header row="0" col="0">Price</ui-table-cell>\n</ui-table-header-row>',
				'<tr uiTableHeaderRow value="head" [index]="0">\n  <th uiTableHeaderCell value="head:price" header [row]="0" [col]="0">Price</th>\n</tr>',
			),
			example: stickyExample,
		},
		'header-cell': {
			name: 'TableHeaderCell',
			summary: 'Render a heading that participates in grid focus, sorting and column operations.',
			composition:
				'Place a header cell inside a header row. It uses the same primitive slot as a [data cell](./component-cell.md). The component adapters render a `th`, and in Angular you write it with `uiTableHeaderCell`; the custom element uses the `header` property on the ordinary cell tag. Put the column label here, and a [resizer](./component-resizer.md) if this leaf column can resize.',
			inputs:
				'`value: string` identifies the part; key a heading by column id, never by visual position. `row: number` and `col: number` locate its first grid position (both start at zero). Set `header` to give the cell the `columnheader` role: choosing a `th` alone does not set that role. Optional numeric `colspan` and `rowspan` default to one. With `columnWindow`, pass the `span` of the plan too: the columns of the markup that a header group covers. For a row-header column in the body, omit `header`.',
			behavior:
				'Focus a sortable leaf heading and press Enter: the root requests a sort change, and `aria-sort` reflects the applied sort. The cell binds column reordering and pinning for a leaf, and Alt with a horizontal arrow resizes a resizable column. For pointer sorting, supply a control that calls `toggleSort`; the cell does not turn every click into a sort.',
			markup: markup(
				'<TableHeaderCell value="head:price" header row={0} col={0}>Price</TableHeaderCell>',
				'<TableHeaderCell value="head:price" header :row="0" :col="0">Price</TableHeaderCell>',
				'<ui-table-cell value="head:price" header row="0" col="0">Price</ui-table-cell>',
				'<th uiTableHeaderCell value="head:price" header [row]="0" [col]="0">Price</th>',
			),
			example: widthsExample,
		},
		body: {
			name: 'TableBody',
			summary:
				'Render the rows of the current view so the text on screen stays aligned with grid focus after sorting or filtering.',
			composition:
				'Place the body between the head and the optional foot. Render a [row](./component-row.md) for each ordinary entry in the displayed model; branch for groups or detail rows if you enable them. An empty message belongs in a plain row instead.',
			inputs:
				"No table-specific props. Body part state supplies `rows` (the flattened display entries) and `headerRowCount: number`. A data entry has `node.kind === 'row'` and carries the original object at `node.row`. Start body coordinates at `headerRowCount`, not at zero. A child renderer needs its own row type; it cannot infer that type from an ancestor.",
			behavior:
				'The body binds pinning, sticky positioning and the row window. It has no selection or sort event of its own: the root changes the model, then you render the new order. When building a windowed body, use the window segments and [spacers](./component-spacer.md), not a loop over every source row.',
			markup: markup(
				'<TableBody<Order>>{body => body.rows.map((flat, i) => (\n  <TableRow key={flat.id} value={flat.id} index={body.headerRowCount + i} />\n))}</TableBody>',
				'<TableBody v-slot="{ state }">\n  <TableRow v-for="(flat, i) in state.rows" :key="flat.id" :value="flat.id" :index="state.headerRowCount + i" />\n</TableBody>',
				"<ui-table-body></ui-table-body>\n<script type=\"module\">\n  const grid = document.querySelector('ui-table')\n  const body = grid.querySelector('ui-table-body')\n  const start = grid.api.headerRowCount()\n  body.replaceChildren(...grid.api.rows().map((flat, i) => {\n    const row = document.createElement('ui-table-row')\n    row.value = flat.id\n    row.index = start + i\n    return row\n  }))\n</script>",
				'<table uiTable #table="uiTable" aria-label="Orders" [rows]="orders" [columns]="columns">\n  <tbody uiTableBody>\n    @for (flat of table.body().rows; track flat.id) {\n      <tr uiTableRow [value]="flat.id" [index]="table.body().headerRowCount + $index"></tr>\n    }\n  </tbody>\n</table>',
				'<script lang="ts">\n  import { TableBody, TableRow } from \'@ui-sdk-table/svelte\'\n  const OrderBody = TableBody<Order>\n</script>\n<OrderBody>\n  {#snippet children({ rows, headerRowCount })}\n    {#each rows as flat, i (flat.id)}\n      <TableRow value={flat.id} index={headerRowCount + i} />\n    {/each}\n  {/snippet}\n</OrderBody>',
				'<TableBody<Order>>{body => (\n  <For each={body.rows} keyed={flat => flat.id}>{(flat, i) => (\n    <TableRow value={flat().id} index={body.headerRowCount + i()} />\n  )}</For>\n)}</TableBody>',
			),
			example: windowExample,
		},
		row: {
			name: 'TableRow',
			summary: 'Keep a visible row attached to the same record when the model changes order.',
			composition:
				'Render a row inside the body, then add one cell per visible column for an ordinary data row. Use a [plain row](./component-plain-row.md) for a footer or empty message; neither represents a record.',
			inputs:
				'`value: string` is the displayed entry’s stable id, not a DOM `id`. `index: number` is its current zero-based grid position, including header rows. When a row moves, keep `value` and update `index`. Row part state exposes `selected`, `expanded`, `expandable` and the zero-based `level`.',
			behavior:
				'The row exposes `aria-rowindex`, selection and expansion where applicable, and tree position for tree rows. It binds row measurement and sticky positioning for pinned rows. To select with the keyboard, focus a cell and press Space with selection enabled. The cell handles the key and the root reports the new ids; there is no row-level selection callback.',
			markup: markup(
				'<TableRow key={flat.id} value={flat.id} index={index}>\n  <TableCell value={cellId} row={index} col={0}>{text}</TableCell>\n</TableRow>',
				'<TableRow :key="flat.id" :value="flat.id" :index="index">\n  <TableCell :value="cellId" :row="index" :col="0">{{ text }}</TableCell>\n</TableRow>',
				'<ui-table-row value="order-7" index="1">\n  <ui-table-cell value="order-7:price" row="1" col="0">12</ui-table-cell>\n</ui-table-row>',
				'<tr uiTableRow [value]="flat.id" [index]="index">\n  <td uiTableCell [value]="cellId" [row]="index" [col]="0">{{ text }}</td>\n</tr>',
				'<TableRow value={flat.id} {index}>\n  <TableCell value={cellId} row={index} col={0}>{text}</TableCell>\n</TableRow>',
				'<TableRow value={flat().id} index={index()}>\n  <TableCell value={cellId()} row={index()} col={0}>{text()}</TableCell>\n</TableRow>',
			),
			example: '[Select rows and inspect the selected ids](./row-selection.md).',
		},
		cell: {
			name: 'TableCell',
			summary:
				'Make one displayed value a focusable grid cell without writing navigation or selection handlers.',
			composition:
				'Put the cell in a row and supply its text or control as content. The coordinates connect it to the model; passing a number as `value` would not render that number. Render the [editor](./component-editor.md) in place of the value when the cell enters edit mode.',
			inputs:
				'`value: string` is a stable part key. `row: number` and `col: number` are zero-based grid positions, including header rows. Optional numeric `colspan` and `rowspan` describe a rectangle from that first position and otherwise act as one. With `columnWindow`, pass the `span` of the plan too: the element spans the columns of the markup, and `colspan` becomes `aria-colspan`. Leave `header` unset for a data cell. Cell part state includes `editing`, `checking`, `error` and `fillHandle`.',
			behavior:
				'The primitive gives the active cell `tabindex="0"` and handles focus, arrow keys and pointer presses. With the corresponding options on, it also handles range selection, clipboard events and starting an edit. Try F2 on an editable cell; an accepted save reports edits at the root rather than mutating the record. Native controls inside a cell keep their own input and clipboard behavior.',
			markup: markup(
				'<TableCell value={cellId} row={index} col={0}>{text}</TableCell>',
				'<TableCell :value="cellId" :row="index" :col="0">{{ text }}</TableCell>',
				'<ui-table-cell value="order-7:price" row="1" col="0">12</ui-table-cell>',
				'<td uiTableCell [value]="cellId" [row]="index" [col]="0">{{ text }}</td>',
			),
			example: partsExample,
		},
		foot: {
			name: 'TableFoot',
			summary: 'Group the footer rows without turning a total into a selectable data record.',
			composition:
				'Put the foot after the body. Inside it, render a [plain row](./component-plain-row.md) with `footer` set and cells for the totals you want to show. The foot does not calculate totals. Supply the totals from your data, or read them from a table controller with `getTotals`; do not sum just the rows currently mounted in the window.',
			inputs:
				'No table-specific props. The root owns aggregate definitions, any supplied totals, and `stickyFooter` (off by default). Footer position belongs on the row, not on this section.',
			behavior:
				'The foot has role `rowgroup` and binds the pinning and sticky behaviors so footer cells can line up with body columns. The footer row, not the foot itself, is marked `data-sticky="bottom"` when it sticks. There is no footer change event.',
			markup: markup(
				'<TableFoot><TablePlainRow footer index={footerIndex} /></TableFoot>',
				'<TableFoot><TablePlainRow footer :index="footerIndex" /></TableFoot>',
				'<ui-table-foot>\n  <ui-table-plain-row footer index="4"></ui-table-plain-row>\n</ui-table-foot>',
				'<tfoot uiTableFoot>\n  <tr uiTablePlainRow footer [index]="footerIndex"></tr>\n</tfoot>',
			),
			example: '[Compare the footer total with a group total](./groups-and-totals.md).',
		},
		col: {
			name: 'TableCol',
			summary: 'Apply the model’s width to a column without rendering another header or data cell.',
			composition:
				'In a native table put one column part per visible leaf in a `colgroup` before the head, in display order. Its key follows the column when it moves. The part is not a `ColumnDef`: define the column and its width on the root first.',
			inputs:
				'`value: string` is the column id from the definitions. There is no width prop on this part. If the model has a width, the part exposes it as `--table-column-width` in pixels; otherwise it leaves the variable unset.',
			behavior:
				'Use `[data-slot="table-col"] { width: var(--table-column-width); }` in a native table. A resize updates this column’s width; `data-column` identifies it and `data-pinned` identifies its pinned edge, if any. The part has no keyboard or pointer handlers. Put the interactive [resizer](./component-resizer.md) in the header cell instead.',
			markup: markup(
				'<colgroup><TableCol value="price" /></colgroup>',
				'<colgroup><TableCol value="price" /></colgroup>',
				'<ui-table-col value="price"></ui-table-col>',
				'<colgroup><col uiTableCol value="price" /></colgroup>',
			),
			example: widthsExample,
		},
		'plain-row': {
			name: 'TablePlainRow',
			summary: 'Place an empty message or a footer in the grid without giving it a data-row id.',
			composition:
				'Use a plain row in the body when there are no records to show, or inside the foot to hold totals. Add the cells yourself. Use a [data row](./component-row.md) instead when a row should reflect record selection, expansion or pinning.',
			inputs:
				'`index: number` is the zero-based grid position. Set `footer?: boolean` for a footer; leave it unset for an ordinary message row. There is no required `value` or record id.',
			behavior:
				'The primitive supplies role `row` and sets `aria-rowindex` to `index + 1`. A footer gets `data-kind="footer"` and can stick to the bottom when the root has `stickyFooter`; a message row does not stick. There is no row-selection event or expandable state here.',
			markup: markup(
				'<TablePlainRow index={1}><TableCell value="empty" row={1} col={0}>No orders</TableCell></TablePlainRow>',
				'<TablePlainRow :index="1"><TableCell value="empty" :row="1" :col="0">No orders</TableCell></TablePlainRow>',
				'<ui-table-plain-row index="1">\n  <ui-table-cell value="empty" row="1" col="0">No orders</ui-table-cell>\n</ui-table-plain-row>',
				'<tr uiTablePlainRow [index]="1">\n  <td uiTableCell value="empty" [row]="1" [col]="0">No orders</td>\n</tr>',
			),
			example: stickyExample,
		},
		spacer: {
			name: 'TableSpacer',
			summary: 'Reserve the height of rows that a windowed body has not mounted.',
			composition:
				'Insert a spacer in the body wherever the row window leaves a gap. Keep the leading spacer in place even when its size is zero: it marks where the row list begins for scroll measurements.',
			inputs:
				'`value: string` identifies the gap. Use `gap-0` for the first one: the row-window behavior binds its origin to that key. `size: number` is the gap height in pixels, not a count of rows or a grid index.',
			behavior:
				'Use `--table-spacer-size` in your CSS to give the gap its measured height. A zero-height gap gets `data-empty`; every spacer is `aria-hidden="true"`. It is not a data row, a focus target or a source of selection events. `rowWindow` is off by default on the root.',
			markup: markup(
				'<TableSpacer value="gap-0" size={gapHeight} />',
				'<TableSpacer value="gap-0" :size="gapHeight" />',
				'<ui-table-spacer value="gap-0" size="144"></ui-table-spacer>',
				'<tr uiTableSpacer value="gap-0" [size]="gapHeight"></tr>',
			),
			example: windowExample,
		},
		'col-spacer': {
			name: 'TableColSpacer',
			summary: 'Reserve the width of columns that the column window has not mounted.',
			composition:
				'With `columnWindow`, render the `colgroup` from the `cols` of the plan: a [column part](./component-col.md) for each column in the page, and this part for each run of columns that is not. Each row has a [cell spacer](./component-cell-spacer.md) at the same place.',
			inputs:
				'`value: string` identifies the gap, such as `gap-1`. `size: number` is the width of the columns it stands for, in pixels, not a count of columns.',
			behavior:
				'The part exposes `size` as `--table-column-width`, as a column part does, so `[data-slot="table-col-spacer"] { inline-size: var(--table-column-width); }` gives it its width. A gap of no width gets `data-empty`. It has no keyboard or pointer handlers. `columnWindow` is off by default on the root.',
			markup: markup(
				'<colgroup><TableColSpacer value="gap-1" size={gapWidth} /></colgroup>',
				'<colgroup><TableColSpacer value="gap-1" :size="gapWidth" /></colgroup>',
				'<ui-table-col-spacer value="gap-1" size="3300"></ui-table-col-spacer>',
				'<colgroup><col uiTableColSpacer value="gap-1" [size]="gapWidth" /></colgroup>',
			),
			example: columnsExample,
		},
		'cell-spacer': {
			name: 'TableCellSpacer',
			summary: 'Stand in for the cells of a row in columns that the column window has not mounted.',
			composition:
				'With `columnWindow`, render the `parts` of each row of the plan: its cells, and this part in each gap. Keep the first spacer of the last header row in place even when its size is zero: it marks where the columns that scroll start.',
			inputs:
				'`value: string` is unique in the table; the plan gives `gap-0` to the first spacer of the last header row, and the column window binds its origin to that value. `size: number` is the width of the columns it stands for, in pixels.',
			behavior:
				'The part is `aria-hidden="true"` and writes `size` as `--table-spacer-size`; a gap of no width gets `data-empty`. Give it no padding, so it adds no width to its column. It is not a grid cell, a focus target or a place for a drag: a press or a drag over it finds no cell.',
			markup: markup(
				'<TableCellSpacer value="gap-0" size={0} />',
				'<TableCellSpacer value="gap-0" :size="0" />',
				'<ui-table-cell-spacer value="gap-0" size="0"></ui-table-cell-spacer>',
				'<td uiTableCellSpacer value="gap-0" [size]="0"></td>',
			),
			example: columnsExample,
		},
		editor: {
			name: 'TableEditor',
			summary:
				'Give the active edit a text field that participates in validation, save, cancel and grid focus.',
			composition:
				'Render the editor inside its data cell only while that cell is editing. Use its sibling [error part](./component-edit-error.md) to display a refusal. The component part renders an input; for custom elements put a native `input` inside the editor tag.',
			inputs:
				'`value: string` is the editing cell’s identity from `cellKey(rowId, columnId)` in `@ui-sdk-table/core`. It is not the draft text. Let the behavior bind the input and initialize its contents. An eligible numeric field gets `inputmode="decimal"`, not `type="number"`.',
			behavior:
				'The editor handles `keydown` and `focusout`. Enter requests a save; Escape cancels. A pending check makes the field read-only and `aria-busy`; a refusal keeps it open with `aria-invalid` and a link to the error. Handle the root’s cell-edit report to apply accepted changes to your rows.',
			markup: markup(
				"<TableEditor value={cellKey(order.id, 'price')} />",
				'<TableEditor :value="cellKey(order.id, \'price\')" />',
				'<ui-table-editor value=\'["order-7","price"]\'><input></ui-table-editor>',
				'<td uiTableCell #cell="uiTableCell" [value]="cellId" [row]="index" [col]="0">\n  @if (cell.state().editing) {\n    <input uiTableEditor [value]="cellId" />\n  }\n</td>',
			),
			example: editExample,
		},
		'edit-error': {
			name: 'TableEditError',
			summary: 'Show the validation message where the open editor can name it as its error.',
			composition:
				'When the cell reports an `error`, put this part beside its editor inside the cell and render the message as its content. The part provides the association, not the error text or a second validation step.',
			inputs:
				'`value: string` is the same `cellKey(rowId, columnId)` as the editor. It does not take an error string as `value`. Use the cell’s `error` for content; omit the part when there is no error.',
			behavior:
				'The primitive generates an id for the message and sets `aria-errormessage` on the invalid editor to that id. Do not generate ids by hand. There is no error-part event to subscribe to: the column’s parser or schema refuses a value, and the cell reflects the refusal.',
			markup: markup(
				'<TableEditError value={cellId}>{error}</TableEditError>',
				'<TableEditError v-if="error" :value="cellId">{{ error }}</TableEditError>',
				'<ui-table-edit-error value=\'["order-7","price"]\'>Price must be positive.</ui-table-edit-error>',
				'@if (cell.state().error; as error) {\n  <span uiTableEditError [value]="cellId">{{ error }}</span>\n}',
			),
			example: editExample,
		},
		'fill-handle': {
			name: 'TableFillHandle',
			summary: 'Let a person drag from the corner of a selected range to fill neighbouring cells.',
			composition:
				'Inside the one cell whose `fillHandle` state is true, add the handle beside the displayed value. Give `[data-slot="table-fill-handle"]` a visible size and position in your stylesheet. Do not put a handle in every editable cell.',
			inputs:
				"No table-specific props or cell id. The source is the current selection. Configure `fillHandle` on the root: `true`, `false`, `'vertical'` or `'horizontal'`. The `sheet` preset turns it on unless explicitly disabled.",
			behavior:
				'A pointer press starts the fill, and the root tracks the drag even if the row window removes the original cell. The handle is hidden from assistive technology and adds no tab stop. Fill keys or `fillCells` provide alternatives. A successful multi-cell fill is one edit report and one history step when history is enabled; a refusal changes none of the cells.',
			markup: markup(
				'<TableFillHandle />',
				'<TableFillHandle />',
				'<ui-table-fill-handle></ui-table-fill-handle>',
				'@if (cell.state().fillHandle) {\n  <span uiTableFillHandle></span>\n}',
			),
			example: '[Drag the square to extend a series](./fill-handle.md).',
		},
		resizer: {
			name: 'TableResizer',
			summary:
				'Adjust one column’s width with a drag or the keyboard and report the final width separately from the drag steps.',
			composition:
				'Put the resizer at the edge of a resizable leaf header cell. Render it only where resizing is allowed by the root and column options. Style the handle’s hit area yourself; the headless part has no visible grip by default.',
			inputs:
				'`value: string` is the column id, not a pixel width. The root’s `columnWidths` and the column definition supply the width; minimum and maximum widths constrain it. Inspect `data-column` on the handle and `data-dragging` during a drag.',
			behavior:
				'The part is a focusable vertical separator with an accessible name and current width. Drag with the primary pointer or focus the handle and press Left or Right; Shift takes a larger step. The handle keeps those arrow keys out of grid navigation. The root reports width changes during the gesture (`onColumnWidthsChange`) and reports its end separately (`onColumnWidthsCommit`), including after a keyboard step. In Angular, listen for `(columnWidthsChange)` and `(columnWidthsCommit)`. On the custom element, listen for `columnwidthschange` and `columnwidthscommit` instead.',
			markup: markup(
				'<TableHeaderCell header value="head:price" row={0} col={0}>\n  Price <TableResizer value="price" />\n</TableHeaderCell>',
				'<TableHeaderCell header value="head:price" :row="0" :col="0">\n  Price <TableResizer value="price" />\n</TableHeaderCell>',
				'<ui-table-cell header value="head:price" row="0" col="0">\n  Price <ui-table-resizer value="price"></ui-table-resizer>\n</ui-table-cell>',
				'<th uiTableHeaderCell header value="head:price" [row]="0" [col]="0">\n  Price <span uiTableResizer value="price"></span>\n</th>',
			),
			example: widthsExample,
		},
	} satisfies Record<string, Part>),
)

const languages: Record<Framework, string> = {
	react: 'tsx',
	vue: 'vue',
	svelte: 'svelte',
	solid: 'tsx',
	angular: 'angular-html',
	'web-components': 'html',
}

export function componentPage(id: string): string | undefined {
	if (!id.startsWith('component-')) return undefined
	const part = parts.get(id.slice('component-'.length))
	if (!part) return undefined
	const usage = frameworkChoices.map(({ id, name, adapter }) => {
		const intro =
			id === 'web-components'
				? 'Register the parts with `defineTableElements()` from `@ui-sdk-table/web`, or load the standalone parts module.'
				: `Import \`${part.name}\` and its surrounding parts from \`@ui-sdk-table/${adapter}\`.`
		const note = part.notes?.[id]
		return [
			`<!-- framework:${id} -->`,
			`${intro} See the [${name} guide](./${id}.md) for the complete setup.`,
			`\`\`\`${languages[id]}\n${part.markup[id]}\n\`\`\``,
			...(note ? [note] : []),
			'<!-- /framework -->',
		].join('\n\n')
	})
	return (
		[
			`# ${part.name}`,
			part.summary,
			'## Composition',
			part.composition,
			...usage,
			'## Inputs',
			part.inputs,
			'## Behavior and changes',
			part.behavior,
			'## Try it',
			part.example,
			'## API',
			'See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:',
			'<AdapterReference />',
		].join('\n\n') + '\n'
	)
}
