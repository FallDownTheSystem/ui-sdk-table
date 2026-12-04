# Tree rows

Nest child rows under a row that opens and closes.

A tree is for data that holds data of its own kind: folders and files, regions and offices, a task and its steps, an assembly and its parts. Turn it on with `getChildren(row)`, which gives the child rows of a row.

<Example name="tree-rows/tree" caption="Press the arrow before docs to open the folder. Sort by Size: the child rows sort inside their folder." />

## What it does

- **Nesting.** `getChildren(row)` gives the child rows of a row. With it, the table is a tree.
- **Open and close.** `expanded` holds the ids of the open rows. A child row shows when every row above it is open.
- **Sort inside the parent.** A sort orders the child rows inside their parent, unless `sortChildren` is false.
- **Roles.** The root has the role `treegrid`, and each row has `aria-level`, `aria-posinset` and `aria-setsize`, and `aria-expanded` when it has child rows.
- **Your own button.** Custom cell content gets what it needs to render the button that opens a row.

## Use it

### Give each row an id and its children

Each row needs a stable id: its `id` property, or what `getRowId(row, index, parent)` returns. The table never copies or changes a row object. In a tree, `parent` is the node of the row above, so an id can add the id of the parent when the same object sits in two places.

```ts
getChildren: (entry) => entry.children,
getRowId: (part, index, parent) => (parent ? `${parent.id}/${part.code}` : part.code),
```

Define `getChildren` once, beside the data, and pass that function at each render. A new function builds every row again, as new `rows` do, and a listener of `subscribe` hears new rows: an owner that renders the view and passes a new function each time never stops.

### Keep the open rows, if you need them

`expanded` holds the ids of the open rows. Start with `defaultExpanded`, or hold it yourself with `expanded` and `onExpandedChange`, as every state of the table works ([State and events](./state-and-events.md)).

### Render the button

Custom [cell content](./cells-and-slots.md) receives `expandable`, `expanded`, `level` and `toggleExpanded`. Use them to render the button that opens a row, and `level` (from 0) to indent it. The reference table renders such a button itself.

## Keep the order of the children

`sortChildren: false` keeps the child rows in their order: a sort orders the top rows only. Use it where the order of the children means something, such as the lessons of a course.

<Example name="tree-rows/sort-children" caption="Sort by Minutes: the modules change places, but the lessons inside Basics stay 1, 2, 3. Check the box and sort again: the lessons sort too." />

## Open rows from code

`expand(rowId)`, `collapse(rowId)` and `toggleExpanded(rowId)` change one row. Each throws for a row that cannot open. A child row shows only when every row above it is open, so open the parents too.

```ts
controller.expand('eu')
controller.expand('eu/de')
```

<Example name="tree-rows/from-code" caption="Press Show Germany: Europe and Germany open, and Berlin and Munich show. Press Close Europe: Europe closes, and the line under the table still lists eu/de, which opens again with Europe." />

## Open everything

`expandAll()` opens every tree row and group in one change; a detail row stays as it is. `collapseAll()` closes every row, detail rows too. The view says whether there is something to open (`hasExpandable`) and whether something is open (`hasExpanded`), so the buttons know when they do nothing.

<Example name="tree-rows/expand-all" caption="Press Expand all: every task and step shows, Cart and Payments too. Press Collapse all: only the two top tasks are left, and the button turns off." />

## Examples

### Parts of a bike

A bill of materials where the same screw sits in two assemblies. `getRowId` adds the id of the parent, so each place of the screw has its own id, and a style indents the child rows by their `aria-level`.

<Example name="tree-rows/parts" caption="Sort by Price: Frame and Wheel change order, and the parts inside each sort among themselves. Screw M4 shows under both assemblies." />

### Org chart

Who reports to whom, three levels deep. A computed column counts the direct reports, and one style rule for each `aria-level` indents the rows.

<Example name="tree-rows/org-chart" caption="Press Team of Omar Haddad: his three reports show, one level further in. Press Show everyone to open Tess Moreau's team too." />

## Keyboard

| Key | What it does |
| --- | --- |
| Enter | On a cell of a row with child rows, opens or closes it |

A key from a control inside the cell, such as the button that opens the row, belongs to that control.

## API reference

### Options

| Option | What it does |
| --- | --- |
| `getChildren(row)` | The child rows of a row. With it, the table is a tree |
| `getRowId(row, index, parent)` | A stable id for a row. Without it, the `id` property of the row is used |
| `sortChildren` | Also sort the child rows of each row. Defaults to true |
| `expanded`, `defaultExpanded` | The ids of the open rows |
| `onExpandedChange(value, details)` | Runs when a row opens or closes |

### Methods

| Method | What it does |
| --- | --- |
| `expand(rowId)` | Opens a row. It throws for a row that cannot open |
| `collapse(rowId)` | Closes a row. It throws for a row that cannot open |
| `toggleExpanded(rowId, event?)` | Opens a closed row and closes an open one |
| `expandAll()` | Opens every tree row and group, in one change. A detail row stays as it is |
| `collapseAll()` | Closes every row and group, detail rows too, in one change |

### View

| Field | What it holds |
| --- | --- |
| `expanded` | The ids of the open rows |
| `hasExpandable` | Whether the table has a group or a row with child rows: what `expandAll` opens |
| `hasExpanded` | Whether one of them is open now |

### Attributes

- The root has the role `treegrid`.
- A row of a tree has `aria-level`, `aria-posinset` and `aria-setsize`, and `aria-expanded` when it has child rows. An open row has `data-expanded`.
- Cell content receives `expandable`, `expanded`, `level` and `toggleExpanded`.

### Names

- **Types:** `TableRow`.

For shared methods and result types, see [Controller](./reference-controller.md) and [View](./reference-view.md).

<AdapterReference />

See the [Rows tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=rows).
