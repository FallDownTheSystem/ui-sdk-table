# Build a data sheet

A sheet is a table with editing and cell interactions. Keep your app’s native parts and add one behavior at a time. Start in the installed adapter’s guide, then inspect its `/reference` source for how a cell in editing state mounts the editor and error parts. Do not assume a root generates an editor, that a Vue preset exists on another root, or that every adapter exports the same helpers.

1. **Give writes an owner.** Use stable row and column ids. An edit proposes a change; the owner validates it and replaces the affected data. The grid does not mutate the input rows. Wire one editable cell first and verify Enter commits, Escape cancels and focus returns to it. Do not layer a second keyboard handler on the parts.
2. **Add the behaviors the app needs.** A range, clipboard, fill or undo operation can involve several cells. Apply an accepted report once, in full; do not accept half a paste. Test a refusal as well as a success. Undo and redo are proposed edits too.
3. **Keep addresses stable.** Persist formats and formulas by row id and column id, not on-screen position. Keep a formula engine for the lifetime of its table rather than constructing it during renders. Check the installed API before promising spreadsheet functions or server-page support. Give inputs room for the app’s actual values (including a decimal comma, a percent sign or an error), without widening the column as it enters edit mode.
4. **Test navigation and writeback in a browser.** Sort first; then edit a visible cell and assert the correct source row changed, not the one at its old visible index. Test range movement, pasted values, history, and focus restoration for the features you enabled. See [testing.md](testing.md).

## Vue convenience APIs only

When working on Vue’s complete composition or adapting its source, `@ui-sdk-table/vue` ships these additional pages under its own `docs/` directory:

| Need | Where to look |
| --- | --- |
| `sheet` preset (`editable`, `cellSelection`, `history`, `fillHandle`) | `docs/sheet-options.md` |
| `@cell-edit`, `applyEdits`, draft Save/Cancel | `docs/cell-editing.md` |
| Range, copy, paste, fill and history | `docs/cell-range.md`, `docs/copy-and-paste.md`, `docs/fill-handle.md`, `docs/undo-and-redo.md` |
| `v-model:cell-formats`, addresses and number formats | `docs/formats.md`, `docs/row-numbers-and-letters.md` |
| Optional `@ui-sdk-table/vue/formulas` engine, functions and formula errors | `docs/sheet-formulas.md`, `docs/reference-formulas.md` |
| Exporting formulas in Excel files | `docs/excel-formulas.md` |

For React, Svelte, Solid, Angular or Web Components, open the selected adapter’s `docs/examples.md`. Look under Editing for validation and drafts, Formulas for computed cells, or A formula writer for the formula input. Each link opens native source for that adapter. Use the imports in that file; do not install Vue to implement a sheet.
