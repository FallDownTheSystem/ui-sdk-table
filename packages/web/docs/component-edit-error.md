# TableEditError

Show the validation message where the open editor can name it as its error.

## Composition

When the cell reports an `error`, put this part beside its editor inside the cell and render the message as its content. The part provides the association, not the error text or a second validation step.

Register the parts with `defineTableElements()` from `@ui-sdk-table/web`, or load the standalone parts module. See the [Web Components guide](./web-components.md) for the complete setup.

```html
<ui-table-edit-error value='["order-7","price"]'>Price must be positive.</ui-table-edit-error>
```

## Inputs

`value: string` is the same `cellKey(rowId, columnId)` as the editor. It does not take an error string as `value`. Use the cell’s `error` for content; omit the part when there is no error.

## Behavior and changes

The primitive generates an id for the message and sets `aria-errormessage` on the invalid editor to that id. Do not generate ids by hand. There is no error-part event to subscribe to: the column’s parser or schema refuses a value, and the cell reflects the refusal.

## Try it

[Edit a price and try a value the column refuses](./cell-editing.md).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For custom elements, properties and DOM events, see the [Web Components API reference](./api-web-components.md).
