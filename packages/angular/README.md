# @ui-sdk-table/angular

[![npm](https://img.shields.io/npm/v/@ui-sdk-table/angular)](https://www.npmjs.com/package/@ui-sdk-table/angular) [![CI](https://img.shields.io/github/actions/workflow/status/FallDownTheSystem/ui-sdk-table/ci.yml?branch=master&label=CI)](https://github.com/FallDownTheSystem/ui-sdk-table/actions/workflows/ci.yml) [![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/LICENSE)

[Docs](https://ui-sdk-table.fdts.dev/) · [npm](https://www.npmjs.com/package/@ui-sdk-table/angular) · [GitHub](https://github.com/FallDownTheSystem/ui-sdk-table) · [Changelog](https://github.com/FallDownTheSystem/ui-sdk-table/blob/master/CHANGELOG.md)

Headless Angular directives for the `@ui-sdk-table/core` grid. Install with `npm install @ui-sdk-table/angular` in an Angular 21 or 22 app.

[Build a sortable, selectable first table](https://ui-sdk-table.fdts.dev/docs/frameworks/angular) · [Guide and example as Markdown](https://ui-sdk-table.fdts.dev/docs/frameworks/angular.md)

`uiTable` on a `table` owns one primitive instance. Put `uiTableHead`, `uiTableBody`, `uiTableRow`, `uiTableCell` and the other parts on your own elements, and loop over `table.body().rows` with `@for`. Each option is an input, and each state takes a signal with `[( )]`; a `(before…Change)` output can refuse a change. The main entry does not generate rows or supply styles.

For a complete example, import `Table` from `@ui-sdk-table/angular/reference` and write `<table uiReferenceTable>`. It generates a keyed native table with the same inputs and outputs. Customize content with `<ng-template uiTableSlot="col-name">`, or use the separate parts for your own layout.
