# TableHead

Group the header rows so their cells can share the pinned-column offsets and sticky-row measurements.

## Composition

Put the head before the body. Add one [header row](./component-header-row.md) for each level of headings, and one more above them if you render column letters. Put header cells inside those rows, not directly in the head.

Register the parts with `defineTableElements()` from `@ui-sdk-table/web`, or load the standalone parts module. See the [Web Components guide](./web-components.md) for the complete setup.

```html
<ui-table-head>
  <ui-table-header-row value="head" index="0"></ui-table-header-row>
</ui-table-head>
```

## Inputs

No table-specific props. The head neither takes a list of columns nor generates headings. The root options and column definitions determine the header model; your composition supplies its markup.

## Behavior and changes

The head binds a `rowgroup` to the pinning and sticky-row behaviors. It does not sort, take focus or emit a header-click event. Enter to sort is handled by a sortable leaf header cell. Style the section with `[data-slot="table-head"]`.

## Try it

[Scroll a table with sticky headings and totals](https://ui-sdk-table.fdts.dev/docs/styling.md).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).
