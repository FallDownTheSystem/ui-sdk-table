# TableFoot

Group the footer rows without turning a total into a selectable data record.

## Composition

Put the foot after the body. Inside it, render a [plain row](./component-plain-row.md) with `footer` set and cells for the totals you want to show. The foot does not calculate totals. Supply the totals from your data, or read them from a table controller with `getTotals`; do not sum just the rows currently mounted in the window.

Import `TableFoot` and its surrounding parts from `@ui-sdk-table/angular`. See the [Angular guide](./angular.md) for the complete setup.

```angular-html
<tfoot uiTableFoot>
  <tr uiTablePlainRow footer [index]="footerIndex"></tr>
</tfoot>
```

## Inputs

No table-specific props. The root owns aggregate definitions, any supplied totals, and `stickyFooter` (off by default). Footer position belongs on the row, not on this section.

## Behavior and changes

The foot has role `rowgroup` and binds the pinning and sticky behaviors so footer cells can line up with body columns. The footer row, not the foot itself, is marked `data-sticky="bottom"` when it sticks. There is no footer change event.

## Try it

[Compare the footer total with a group total](./groups-and-totals.md).

## API

See the [table components overview](./table-components.md) for how the parts fit together. For all imports, types and signatures in your renderer:

For directives, inputs, outputs and templates, see the [Angular API reference](./api-angular.md).
