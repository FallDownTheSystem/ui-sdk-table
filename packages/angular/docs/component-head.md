# TableHead

Group the header rows so their cells can share the pinned-column offsets and sticky-row measurements.

## Composition

Put the head before the body. Add one [header row](./component-header-row.md) for each level of headings, and one more above them if you render column letters. Put header cells inside those rows, not directly in the head.

Import `TableHead` and its surrounding parts from `@ui-sdk-table/angular`. See the [Angular guide](./angular.md) for the complete setup.

```angular-html
<thead uiTableHead>
  <tr uiTableHeaderRow value="head" [index]="0"></tr>
</thead>
```

## Inputs

No table-specific props. The head neither takes a list of columns nor generates headings. The root options and column definitions determine the header model; your composition supplies its markup.

## Behavior and changes

The head binds a `rowgroup` to the pinning and sticky-row behaviors. It does not sort, take focus or emit a header-click event. Enter to sort is handled by a sortable leaf header cell. Style the section with `[data-slot="table-head"]`.

## Try it

[Scroll a table with sticky headings and totals](https://ui-sdk-table.fdts.dev/docs/styling.md).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).
