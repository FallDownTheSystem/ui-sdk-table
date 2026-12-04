# TableEditor

Give the active edit a text field that participates in validation, save, cancel and grid focus.

## Composition

Render the editor inside its data cell only while that cell is editing. Use its sibling [error part](./component-edit-error.md) to display a refusal. The component part renders an input; for custom elements put a native `input` inside the editor tag.

Register the parts with `defineTableElements()` from `@ui-sdk-table/web`, or load the standalone parts module. See the [Web Components guide](./web-components.md) for the complete setup.

```html
<ui-table-editor value='["order-7","price"]'><input></ui-table-editor>
```

## Inputs

`value: string` is the editing cell’s identity from `cellKey(rowId, columnId)` in `@ui-sdk-table/core`. It is not the draft text. Let the behavior bind the input and initialize its contents. An eligible numeric field gets `inputmode="decimal"`, not `type="number"`.

## Behavior and changes

The editor handles `keydown` and `focusout`. Enter requests a save; Escape cancels. A pending check makes the field read-only and `aria-busy`; a refusal keeps it open with `aria-invalid` and a link to the error. Handle the root’s cell-edit report to apply accepted changes to your rows.

## Try it

[Edit a price and try a value the column refuses](./cell-editing.md).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).
