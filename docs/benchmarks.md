# Benchmarks

Each column is from one computer. Use the numbers to compare one change against another on the same computer, not as absolute values.

- The column `2026-11-20` is from a development computer (Windows 11, Node.js 26).
- The columns with `cloud` in the name are from a cloud Linux machine, which is about two times slower. The difference between a `cloud` column and the first column is the computer, not the code.

## Row pipeline, 50,000 rows

Run it with:

```bash
BENCH=1 vp test run packages/core/src/rows/rows.perf --silent=false
```

Each value is the median of 9 runs, in milliseconds. Rows have 5 columns.

| Operation | 2026-11-20 | 2026-11-20 cloud, with the omit stage and detail rows | 2026-11-21 cloud, with manual stages | 2026-11-21 cloud, with day bounds in the time zone of the column | 2026-11-21 cloud under load, the code of the column before | 2026-11-21 cloud under load, with facet stages and group parents | 2026-11-21 cloud, with the function of a total chosen at run time / the code of `6bd796c` in the same minute | 2026-12-05, the source stage keyed on `getChildren` too / the code before in the same minute |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Build row nodes | 2.9 | 6.9 | 6.4 | 6.3 | 9.9 | 9.5 | 8.0 / 8.6 | 2.6 / 2.8 |
| Search, one keystroke | 8.3 | 18.0 | 14.0 | 15.2 | 21.6 | 20.8 | 20.6 / 26.3 | 8.8 / 9.5 |
| Search on sorted rows, one keystroke | 8.8 | 21.7 | 19.7 | 18.5 | 48.8 | 45.5 | 28.8 / 46.8 | 13.5 / 12.2 |
| Number range filter | 1.6 | 2.4 | 1.9 | 1.8 | 3.1 | 2.8 | 2.5 / 3.3 | 1.2 / 1.2 |
| Sort by text | 123.5 | 228.9 | 190.2 | 186.4 | 328.3 | 323.1 | 297.5 / 306.3 | 132.8 / 131.8 |
| Sort by number | 23.9 | 48.1 | 37.8 | 38.9 | 86.6 | 79.6 | 60.4 / 73.6 | 23.5 / 26.2 |
| Group by two columns, with totals | 4.8 | 10.4 | 8.7 | 9.0 | 17.7 | 18.6 | 12.6 / 13.4 | 6.3 / 6.2 |
| Page change on sorted rows | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 / 0.0 | 0.0 / 0.0 |
| Pin one row, all rows listed | not measured | 2.5 | 2.4 | 2.2 | 3.8 | 4.2 | 3.0 / 3.3 | 1.1 / 1.1 |
| Open a detail row, all rows listed | not measured | 1.6 | 5.3 | 4.8 | 8.8 | 8.5 | 6.9 / 7.6 | 2.8 / 2.9 |
| Facet values of a column, all rows | not measured | not measured | not measured | not measured | not measured | 3.0 | 3.1 / 2.9 | 1.3 / 1.4 |
| Search keystroke, then facet values of a column | not measured | not measured | not measured | not measured | not measured | 23.4 | 20.9 / 23.5 | 9.3 / 10.5 |
| Facet range after a filter on another column | not measured | not measured | not measured | not measured | not measured | 4.4 | 3.6 / 4.3 | 1.9 / 1.8 |
| Search keystroke, then facet values of a column that filters | not measured | not measured | not measured | not measured | not measured | 31.5 | 27.3 / 29.8 | 12.7 / 12.2 |
| Facet rows after a new filter of the column itself | not measured | not measured | not measured | not measured | not measured | 0.0 | 0.0 / 0.0 | 0.0 / 0.0 |

What the numbers show:

- A page change costs nothing, because no earlier stage runs again.
- A keystroke in the search costs the same with and without a sort. The pipeline sorts before it filters, so a keystroke never sorts.
- A pinned row and an open detail row cost one pass over the rows. No row is sorted or filtered again.
- The manual stages of the server-side mode add one check to the sort, filter and page stages. No number of that column is higher for that reason.
- The last column has the filter stage that takes the bounds of a day in the time zone of the column, and the value key that facets, select filters and groups share. The zone is read one time for each filter, not for each row, so the number range filter and the search cost the same as before.
- The value for an open detail row is 5.3 in the last column and 1.6 in the column before it. The code of that path is the same in both: the commit of the earlier column gives 5.5 on the same computer on 2026-11-21, so the 1.6 was a value from a faster moment of the cloud machine, not a faster program.
- The last two columns are from one minute on the cloud machine while another job used it, so both are slower than the columns before them. They are the pair to compare: the code of the commit `c6709bc`, and the code with a stage for the facets of each column, with the group above each group, and with one function for the totals of the footer, of a group and of an export. No stage that existed before is slower.
- The facets of a column are counted when a control asks for them. A column without a filter of its own counts the rows that the table shows, so a keystroke in the search filters one time, for the table, and the count adds about 3 ms. A column that filters leaves its own filter out, which is one more pass over the rows: about 10 ms more for one keystroke. A new value of the filter of the column itself keeps the rows of its facets, and costs nothing.
- The last column holds two runs of one minute: the code with a total whose function a person chooses at run time (`columnAggregates`), and the code before it. The aggregate stage asks one more question for each column, which function it has now, and not for each row: "Group by two columns, with totals" is 12.6 against 13.4, inside the spread of the runs. No other stage changed.
- The last column holds two runs of one minute on the development computer: the code whose source stage builds the rows again for another `getChildren`, and the code before it. The stage keeps one more argument, and no number moved outside the spread of the runs.
- A text sort is the most expensive operation. Its time goes to `Intl.Collator`, which gives the correct order for the locale and for numbers inside text.
- The two orb columns of 2026-12-05 ran one after the other on one cloud orb, about twice as slow as the local computer of the columns before, so they compare with each other only. The places of the screen and the holds of each listener change none of the operations here beyond the spread of the runs: a paste, a fill and a format read their places once, and a report records its step after its listener as before.

## Sheet, 50,000 rows

Run it with:

```bash
BENCH=1 vp test run packages/core/src/sheet/sheet.perf --silent=false
```

Each value is the median of 9 runs, in milliseconds, with a turn between the runs. The table has 50,000 rows of 5 columns and renders no cell, so the numbers are the work of the table itself. A block is 10,000 rows by 5 columns, 50,000 cells.

| Operation | 2026-11-21 cloud, the code of `4d4e397` | 2026-11-21 cloud, with the writer, the history and the sheet keys | 2026-11-21 cloud, with the fill, the summary, the totals at run time and the cell formats | 2026-12-04 local, the code of `d38864b` | 2026-12-04 local, with the state of now for every key | 2026-12-05 local, with the state of now for the code of a change only | 2026-12-05 orb, the code of `d18970e` | 2026-12-05 orb, with the places of the screen and the holds of each listener |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Paste of 50,000 cells, history off | 40.3 (39.2 to 44.1 in 5 runs) | 44.7 (41.5 to 49.2 in 5 runs) | 46.1 | 17.1 | 17.2 | 18.1 | 41.3 | 36.1 |
| Two pastes of 50,000 cells in one turn | not measured | 91.7 | 95.4 | 34.9 | 33.3 | 34.8 | 78.8 | 69.3 |
| Paste of 50,000 cells, history on (records a step) | not measured | 46.8 | 51.9 | 17.7 | 17.9 | 18.9 | 42.8 | 46.0 |
| Undo of a step of 50,000 cells | not measured | 70.4 | 55.2 | 17.6 | 18.0 (18.3, 18.4) | 17.8 | 47.5 | 49.7 |
| Redo of a step of 50,000 cells | not measured | 67.2 | 53.3 | 16.5 | 16.3 (18.0, 17.1) | 17.8 | 47.3 | 42.0 |
| Clear of 50,000 cells (Delete), with its step | not measured | 35.6 | 36.7 | 13.9 | 12.9 | 13.5 | 30.4 | 29.5 |
| Paste of 2 by 5 cells that repeats over 50,000 cells | not measured | 43.3 | 44.1 | 16.6 | 16.4 | 17.4 | 41.4 | 33.0 |
| `getView` with a selection of 50,000 cells, first call | not measured | 0.17 | 0.19 | 0.05 | 0.07 | 0.04 | 0.16 | 0.18 |
| `getView` with the same selection, again | not measured | 0.02 | 0.02 | 0.01 | 0.01 | 0.01 | 0.03 | 0.02 |
| `applyEdits`, 50,000 edits on 50,000 rows | not measured | 7.2 | 7.7 | 2.7 | 2.7 | 2.8 | 5.9 | 5.3 |
| `applyEdits`, the same edits on rows that were replaced | not measured | 8.9 | 11.1 | 3.8 | 3.7 | 4.0 | 7.6 | 7.4 |
| Fill down of 49,999 cells from one line, with its step | not measured | not measured | 44.3 | 16.8 | 15.4 | 15.5 | 45.7 | 41.1 |
| Fill down of 49,998 cells as a series from two lines | not measured | not measured | 51.5 | 20.1 | 18.9 | 19.1 | 39.4 | 36.5 |
| Summary of 250,000 selected cells, first ask | not measured | not measured | 27.6 | 11.1 | 10.3 | 10.1 | 22.6 | 19.3 |
| Summary of the same selection, again | not measured | not measured | 0.01 | 0 | 0 | 0 | 0 | 0 |
| `setFormats`, one format for 50,000 cells of one column | not measured | not measured | 14.3 | 6.9 | 6.8 | 7.2 | 13.9 | 14.0 |
| `setFormats`, a second property on the same 50,000 cells | not measured | not measured | 38.3 | 15.1 | 14.6 | 15.3 | 30.4 | 33.5 |
| `setFormats`, a whole column over 50,000 cell formats | not measured | not measured | 44.8 | 16.9 | 16.6 | 17.8 | 39.1 | 38.7 |
| `formatCells`, 50,000 cells (10,000 rows by 5 columns), with its step | not measured | not measured | 3.3 | 1.6 | 1.4 | 1.5 | 3.0 | 2.9 |
| Undo of that format step | not measured | not measured | 0.19 | 0.06 | 0.09 | 0.09 | 0.21 | 0.27 |
| `formatCells`, a whole column of 50,000 rows | not measured | not measured | 2.7 | 1.8 | 1.7 | 1.6 | 2.7 | 2.8 |
| Change of the function of a total, then the totals | not measured | not measured | 4.9 | 2.5 | 2.1 | 2.1 | 4.8 | 5.5 |
| The same with 25 groups, then the totals of each group | not measured | not measured | 21.3 | 4.6 | 5.1 | 5.2 | 11.8 | 10.2 |
| Export of 250,000 texts, no cell format | not measured | not measured | 93.3 (85.1 in a second run; the code of `6bd796c`: 91.5, 90.0, 90.4) | 49.6 | 52.3 | 46.2 | 72.7 | 73.9 |
| Export of 250,000 texts, one column with a format | not measured | not measured | 116.3 (124.8) | 62.1 | 64.1 | 60.2 | 97.9 | 77.1 |
| Export of 250,000 texts, 49,999 cells with a format of their own | not measured | not measured | 147.1 (137.1) | 67.4 | 68.2 | 66.4 | 126.3 | 107.6 |

What the numbers show:

- The paste went from `pasteText` in `table.ts` to the writer of `behaviors/write.ts`, and reads each value through the values of the turn. It costs about 4 ms more for 50,000 cells, which is inside the spread of the runs on this computer. Most of the time of a paste is the parse of 50,000 texts.
- The history costs about 2 ms for a step of 50,000 cells: one small object for each cell. A step holds ids and values and no row object.
- An undo builds 50,000 edits from the rows of now and reports them. The number holds the owner of the measurement, which puts each value into a `Map`; the table's part is about the time of a paste.
- A second report in one turn reads the values of the first report from a map that is built at that moment. Two pastes in one turn cost the time of two pastes.
- The selection in `getView` counts the data rows of the range one time for each range, and is free after that.
- `applyEdits` finds a row by its object first. When the owner replaced the objects already, as at the second report of one turn, it finds the rows by id in a second pass, which costs about 2 ms for 50,000 rows.
- A fill is a write as a paste is: the values of the source go through the schema of each column, and one report holds every cell. A fill of a whole column costs the time of a paste of as many cells. A series costs about 7 ms more for 50,000 cells: each value is counted from the step.
- The summary of a selection is counted when it is asked for, and not while a range grows. 250,000 cells cost about 28 ms the first time, and nothing after that until the selection or the rows change. `useSelectionSummary` asks after the selection rests for 100 ms, so a drag over many rows counts one time.
- **A format for 50,000 cells holds 3 objects, not 50,000.** `setFormats` gives every cell that had the same format before the same object after: the value is one record with 50,000 keys (the row ids), and all of them point to one row object, which points to one format object. The same holds in the state of the table (the line with 10,000 rows by 5 columns: 10,000 keys, 2 objects). A second property on cells that share one format is one new format object again. As JSON, such a value is one short entry for each row, so an app that saves formats of many rows should format the column, not the cells: a whole column is one entry (`formatCells(patch, { columns })`, or a selection that holds every row of the table).
- A format step in the history holds the value before and the value after, which share every object that did not change. Its undo is 0.19 ms for 50,000 cells, because the value before comes back whole when nothing else changed since.
- A change of the function of a total runs the aggregate stage again and no other stage: about 5 ms for 50,000 rows, and about 21 ms with the totals of 25 groups.
- A table without cell formats pays one test for each text. The export of 250,000 texts costs the same as before the formats (85 to 93 ms against 90 to 92 ms). With formats in the table, each text finds its format by row id and column id first: about 25 to 55 ms more for 250,000 texts, which is 0.1 to 0.2 microseconds for a cell. The format of a column and the format of a cell are merged one time for each pair of objects, not for each cell.
- The state of now (`createHeldState`) is free outside an action and in an action with no held value. An action with a held value reads one cached object, and checks the held keys again only for new options: a first version that checked them at each read made the undo and the redo of 50,000 cells about 2.4 ms slower (20.0 and 18.9 ms). The last two columns are one computer on one day; the numbers in brackets are two more runs.

## Formulas, 50,000 rows

Run it with:

```bash
BENCH=1 vp test run packages/core/src/formulas/formulas.perf --silent=false
BENCH=1 vp test run packages/core/src/proofs/formula-cost.perf --silent=false
```

Each value is the median of 9 runs (5 for a parse), in milliseconds, on the cloud machine on 2026-11-21. The plan of the formulas estimated its numbers with a sketch in plain `node`; the sketch had no row model and read a property of a row.

| Operation | Estimate of the plan | Measured |
| --- | --- | --- |
| One shared formula over 50,000 rows (`=[price]*[qty]`) | 3 | 17.6 |
| The same with `IF` and `ROUND` | 3 | 24.9 |
| `IFS` with 3 cases to a text | not estimated | 13.0 |
| Parse of 50,000 different formulas | 56 to 62 | 155 |
| First sort by a plain column | not estimated | 62.4 |
| First sort by a computed column, a new column object | under 10 more than a plain column | 96.9 (34.5 more) |
| Sort again by the computed column, its values kept | not estimated | 65.0 |
| `WEEKOF([created], 2)` over 50,000 moments in a zone, first read | under 30 | 62.0 |
| The same again, the values kept | under 5 | 1.8 |
| Sort and group by `WEEKOF`, a new column that computes every row | not estimated | 107 |
| Sort and group by `WEEKOF`, the values kept | not estimated | 40.6 |
| One report of 11 cells, an edit and 10 dependents (P7, before the engine) | under 2 more than one edit | 0.26, against 0.20 for one edit |
| One report of 100,000 cells through a paste (P7) | under 100 | 162 |
| 50,000 same-row formulas after 50,000 changed values, read through the values of the turn (P7) | part of the above | 34.9 |
| A chain of 50,000 cells, one edit at the top, the order only (P7) | under 90 | 21.7 |
| One report of the 50,000 cells of that chain (P7) | part of the above | 68.9 |
| Slice 3: set a formula of a column in a table, then `getView` | the cost of one pass of the pipeline | 0.89 |
| Slice 3: the same while the table sorts by that column | as above | 104 |
| Slice 3: sort again by that column, its values kept | not estimated | 79.6 |
| Slice 4: the maps of the addresses for 50,000 new rows, and one number | under 5 | 5.8 |
| Slice 4: the number of each of 50,000 rows, the maps kept | not estimated | 2.6 |
| Slice 4: a parse of `=A1+A50000*B2` at a cell, the maps kept | not estimated | 0.04 |
| Slice 5: `follow`, 50,000 same-row formulas after 50,000 changed values | under 100 | 176 |
| Slice 5: `follow`, one changed value, 50,000 same-row formulas in the table, the index kept | under 2 | 0 (below 0.01) |
| Slice 5: `follow`, a chain of 50,000 cells, one edit at the top, the index kept | under 90 | 298 |
| Slice 5: the same with a new index of readers | not estimated | 378 |
| Slice 5: `follow`, 1,000 ranges of 50 rows and 50,000 changed cells | not estimated | 129 |
| Slice 5: `follow`, a running sum over 5,000 rows (12.5 million reads), refused by `maxReads` | not estimated | 5.1 |
| Functions of the list (2026-11-22): one cell `=SUM([price@*])` over 50,000 rows, the reference | not estimated | 14.8 |
| One cell `=SUMIF([qty@*], ">5", [price@*])` over 50,000 rows | not estimated | 17.8 |
| One cell `=SUMIFS([price@*], [qty@*], ">5", [qty@*], "<10")` | not estimated | 24.4 |
| One cell `=COUNTIF([qty@*], 12)` | not estimated | 10.8 |
| One cell `XLOOKUP` that finds nothing, exact (every row read) | not estimated | 17.9 |
| One cell `MATCH` with an approximate match over data that is not sorted | not estimated | 11.1 |
| `TEXT([price], "#,##0.00")` as a formula of a column, 50,000 rows | not estimated | 124 |
| Slice 6: the mount of a table without formulas, for the line below | not estimated | 60.1 |
| Slice 6: the mount with 50,010 formula cells | nothing more than the line above | 39.1 (nothing is computed; the line above warms the code up) |
| Slice 6: `getView` after a move of the active cell, a table without formulas | not estimated | 0.27 |
| Slice 6: the same with 50,010 formula cells (the formula of the active cell only) | as the line above | 0.19 |
| Slice 6: one edit in a table without formulas, for the line below | not estimated | 0.03 |
| Slice 6: one edit that 11 formulas read, 50,010 formula cells in the table | under 2 more than the line above | 0.10 |
| Slice 6: the first edit of that table: the index of the readers and 11 results | under 15 for the index | 50.3 |
| Slice 6: a paste of 50,000 prices that 50,000 same-row formulas read (one report of 96,163 cells) | under 100 | 361 |
| Slice 6: a chain of 50,000 cells in a table, one edit at the top | under 90 | 287 |
| Slice 6: the same, the first edit (a parse of 50,000 different formulas and the index) | not estimated | 819 |
| Slice 7: the check after one edit that the owner took, 50,000 same-row formulas | under 5 | 2.8 |
| Slice 7: the check after 50,000 new row objects with the same values | not estimated | 17.3 |
| Slice 7: the check after 50,000 new prices (50,000 results) | not estimated | 211 |
| Slice 7: `recalculate`, every one of 50,000 formula cells, none changed | not estimated | 126 |
| Slice 8: a fill of one same-row formula down 50,000 rows | under 70 | 573 |
| Slice 8: the row objects of the formulas after that fill | one record of 50,000 keys and one row object | 2 (the first row and the rows it filled) |
| Slice 8: a paste of 49,999 formulas that each name another row | under 160 | 1,280 |
| Slice 11: an Excel file of 50,000 rows and 4 columns, the results only (not compressed) | not estimated | 171 |
| Slice 11: the same with 50,000 formulas in the file (`excelFormulas()`) | not estimated | 252 |
| State of now (2026-12-04, another computer, one run each, `d38864b` to the change): set a formula of a column, then `getView` | no change | 0.30 to 0.38 |
| State of now: the same while the table sorts by that column | no change | 40.0 to 39.8 |
| State of now: one edit that 11 formulas read, 50,010 formula cells | no change | 0.03 to 0.03 |
| State of now: a paste of 50,000 prices that 50,010 formulas read | no change | 107 to 114 |
| State of now: a chain of 50,000 cells, one edit at the top | no change | 83.5 to 88.5 |
| State of now: the check after 50,000 new prices | no change | 49.5 to 41.0 |
| State of now: `recalculate`, every one of 50,000 formula cells | no change | 39.8 to 38.0 |
| State of now: a fill of one same-row formula down 50,000 rows | no change | 179 to 191 |
| State of now: a paste of 49,999 formulas that each name another row | no change | 432 to 406 |

What the numbers show:

- A cell reads its column through `cellValue` and the closure of each node, where the sketch read `row.price`: about six times the sketch for the shortest formula. The first sort by a computed column computes each row once, so it costs one pass of the formula more than a plain sort, and a sort again reads the kept values.
- The first version of the engine cut every comparison to 15 digits with `toPrecision`; `IFS` was 70 ms and `IF` with `ROUND` 62 ms. A comparison now cuts only two numbers that are closer than 1e-13 of their size, which gives the same answers.
- A date function first read the zone of its column with `timeZoneOf` for each row, which asks `Intl` whether the zone exists: 386 ms for the first read of 50,000 moments. The zone is now kept for each column object, and the offset of the zone for each day of UTC (`formulas/zone.ts`), so a row reads `Intl` only on a day that the clock changes.
- A formula of a column at run time (`setColumnFormula`, slice 3) reports no value. It gives the row model new column objects, so the next read of the rows runs the stages again: nothing to compute until a stage reads the column, and one pass of the formula and one sort when the table sorts by it. The three lines of slice 3 come from the second test of `formulas/formulas.perf.test.ts`, which mounts a table with 50,000 rows.
- `follow` (slice 5) builds a node for each cell to compute, with the list of its readers, puts them in order (Kahn), counts the reads against `maxReads` and only then computes. The first version kept a text key and a `Set` of edges for each cell: 402 ms for 50,000 same-row formulas, 571 ms for the ranges and 2,056 ms before the running sum was refused. A map by row id and then column id and a list of readers with a mark for the last reader give the numbers of the table. The rest of the time of a chain is the walk itself: each of the 50,000 cells is a node, and each is computed through its compiled tree.
- The lines of slice 6 come from the last test of `formulas/formulas.perf.test.ts`, which mounts a table with 50,000 rows and edits it through the controller. A paste with formulas costs the paste (P7: 162 ms for a report of 100,000 cells) and `follow` of its readers (176 ms above), so the estimate of the plan, which counted the paste alone, is three times too low. The rows with a quantity of 0 keep a total of 0, so they are no part of the report.
- The lines of slice 7 measure `recheck` of the engine on two maps of 50,000 rows, which is the work of the check of the table after new rows; a `mount` of the tests cannot give a table new rows. The check after an edit that the owner took compares the row objects by id (50,000 reads of a map) and the values of the one changed row.
- Of the fill of slice 8 (about 520 to 580 ms), `follow` is 230 to 280 ms (a new index of the readers and 50,000 nodes, each computed), `setFormulas` 70 to 90 ms, the moves of the formula 20 to 30 ms, and the rest is the check and the report of 50,000 cells by the writer. Of the paste, `follow` is about 790 ms: 50,000 different texts are each read and compiled once for the index. The estimates of the plan counted the parse alone.
- A report of 100,000 cells through a paste reads each text with `parseText`; a report of dependents will not. The budgets of the report are written again before slice 5, with the real path of dependents.

## Size of the build

The size of each entry now is the table "Size" of the Installation page (`apps/docs/src/docs/pages/installation.md`), which `pnpm size` writes from the build. This section is the history of the sizes as the sheet and the formulas came in, measured on the commits it names.

`vp pack src/index.ts src/export/index.ts --platform neutral --minify` in `packages/core`, without `@ui-sdk/core`, which is a peer.

| Code | Minified | Compressed (gzip) |
| --- | --- | --- |
| `4d4e397`, before the sheet behaviors | 116.0 kB | 40.9 kB |
| `6bd796c`, with the writer, the history, the sheet keys, clear and cut | 128.3 kB | 45.2 kB |
| With row numbers, the fill, the summary, the totals at run time and the cell formats | 154.4 kB | 53.9 kB |

The formula engine is the entry `@ui-sdk-table/core/formulas` (`vp pack src/index.ts src/export/index.ts src/formulas/index.ts --platform neutral --minify`). Measured on `f96f84c` and on the branch of the formulas with the engine of its own row (slice 1):

| Code | Main entry, minified | Main entry, gzip | Formulas entry, minified | Formulas entry, gzip |
| --- | --- | --- | --- | --- |
| `master` at `f96f84c`, without the entry | 133.29 kB | 45.25 kB | none | none |
| Slice 1, built without the entry | 133.29 kB, the same bytes | 45.25 kB | none | none |
| Slice 1, built with the entry | 131.29 kB, and a shared chunk of the row helpers of 2.15 kB | 44.72 kB, and 0.99 kB | 18.61 kB | 6.68 kB |
| Slice 2, with the date functions, built with the entry | 131.29 kB, the row helpers 2.17 kB | 44.71 kB, and 1.01 kB | 25.38 kB | 9.05 kB |
| Slice 2 with the fix of P2, built with the entry | 131.60 kB, the row helpers 2.17 kB | 44.82 kB, and 1.01 kB | 25.38 kB | 9.05 kB |
| Slice 3, the glue of column formulas, built with the entry | 134.44 kB, and a chunk of 2.32 kB with the error codes and the row helpers | 45.65 kB, and 1.10 kB | 30.61 kB | 10.74 kB |
| Slice 9, every slice of the formulas up to the reads of an agent, built with the entry | 139.69 kB, and a chunk of 5.08 kB with the error codes, the row helpers and the shared write helpers | 47.23 kB, and 2.25 kB | 44.92 kB | 15.18 kB |
| Slice 12, every slice of the formulas, built with the entry | 140.47 kB, and chunks of 4.91 kB (the row helpers and the shared write helpers) and 0.17 kB (the error codes) | 47.49 kB, and 2.17 kB and 0.19 kB | 47.11 kB | 16.01 kB |

The glue of the formulas in the main entry has a limit of 12 kB minified, which `src/formulas-size.test.ts` checks with a build: the main entry and every chunk that it loads, against 147,528 bytes before the fix of P2 (131.60 kB, the row helpers 2.17 kB, the formats 13.76 kB). The rule that keeps it: the main entry holds only what must touch the inside of the table (the state key, its change path, the shells of the actions, the hooks, the attributes and the view). Everything that runs only with an engine is in the formulas entry and comes in through the engine object: the words of the issues, `setFormulas` and `revertFormulas`, the build of the columns with their formulas and the check for a circle of columns.

| After slice | Glue in the main entry, minified |
| --- | --- |
| 3, the first build, with the words and the helpers in the main entry | 8.93 kB |
| 3, with them behind the engine | 2.99 kB |
| 4, the address mode of the numbers and the letters, `getAddress` and `cellAt` | 3.58 kB |
| 5, the engine of cell formulas (all of it in the formulas entry) | 3.58 kB |
| 6, cell formulas in the table: the rule of `=`, the join in `report()`, the steps, `getCellFormula`, `setCellFormula`, the attributes, the slot props and the view | 8.32 kB |
| 7, the check after new rows, its guard and `recalculate()` | 9.46 kB |
| 8, the formulas of a copy, a paste, a fill, a cut and a clear | 10.47 kB |
| 9, `getFormulaSummary`, `evaluateFormula`, `getFormulaFunctions` and the formula in the state of a cell part (`useFormulaBar` is in the Vue entry of the formulas) | 10.99 kB |
| 10, the docs and the numbers | 10.99 kB |
| 11, `formulaOf` and the ids of the rows for an export (`excelFormulas` is in the formulas entry, the writer of `<f>` in the export entry) | 11.32 kB |
| 12, the field of a cell of a computed column shows the formula of the column, and a save changes the column | 11.85 kB |

The main entry holds no text of the engine. The format `period` is in the main entry, as the plan says: the chunk of the formats, which the main entry and the export entry share, grows from 12.59 kB to 13.76 kB (4.66 kB to 5.09 kB compressed). The plan estimated about 20 kB for the entry with about 45 functions; slice 2 has 51 of them in 25.38 kB.

The sheet behaviors are options of the table primitive and not plugins, so a table without them carries them: 38.4 kB minified, 13.0 kB compressed. The plan of the sheet behaviors estimated under 6 kB; that estimate was wrong by a factor of six. `definePrimitive` has static `state`, `slots` and `selects`, so a behavior cannot add a slot or a state key from outside, and a split into plugins is no small change. The export writers stay in their own entry (13.4 kB), which a table without an export does not load.

## Rendering, 50,000 rows

The benchmark page of `apps/docs` (`vp run dev`, then the "50,000 rows" button) measures a full render in the browser.

| State of the table | 2026-11-20 | 2026-11-20 cloud |
| --- | --- | --- |
| Every row rendered, no row window, plain cells | 1,438 ms | not measured |
| Row window, 50,000 rows replace 10,000 rows, until the second frame | not measured | 55 to 74 ms |
| Row window, the frame scrolls by 900 pixels, until the second frame | not measured | 33 ms (median), 39 ms (slowest of 60) |

The row window page of `apps/docs` (`/test/window`) gives the two row window numbers. Each measurement ends at the second animation frame after the change, so 33 ms is the lowest value that it can give at 60 frames in one second. With a row window, the number of rows in the page does not depend on the number of rows in the data: 22 to 31 `tr` elements for 10,000 rows and for 50,000 rows.

## Rendering in a browser, each adapter, 50,000 rows

Run it with:

```bash
BENCH=1 pnpm --filter docs bench:render
```

The command builds the docs app for production (`vp build` into `apps/docs/dist/bench`, only when a source of the app or of a package is newer than that build, or with `BENCH_REBUILD=1`), serves the build (`vp preview`) and opens six hidden pages in headless Chromium at 1280 × 720 pixels and 60 frames in a second: `/test/render-vue`, `render-react`, `render-svelte`, `render-solid`, `render-angular` and `render-web`. Each page mounts the same scene with the reference `Table` of its adapter (`apps/docs/src/benchmark/render`): 50,000 rows of 5 columns, the row window with rows of 36 pixels, a sticky header, a frame 540 pixels high (23 rows and 2 spacers in the body), and an owner that passes each edit back with `applyEdits`. The development builds of the frameworks check more than a person's browser runs, and not by the same amount, so the benchmark does not use the dev server. `e2e/render.spec.ts`, in the normal browser tests, checks that the six scenes show the same rows and scroll, edit and sort.

Each value is the median of 9 runs, in milliseconds, after one run that is not counted, with a garbage collection before each run. The adapters take turns, one run of each operation at a time, each in a browser context of its own, so a moment when the computer is busy with something else falls on all of them.

- **Scroll**: the frame moves by 10 rows (360 pixels) in each of 120 animation frames, so every frame brings rows that were not in the page. The work of a frame is the time from its scroll event, before the handler of the table, to a task that runs after the paint of that frame: the handler, the render of the adapter, style, layout and paint. A frame has 16.7 ms. The time between frames is the mean distance of the animation frames, 16.7 ms when no frame is dropped.
- **Edit**: the editor of a score in the first screen holds a new value. The time runs from the keydown of Enter to the first frame that has painted the new value with the editor closed. The owner makes a new array of 50,000 rows, and the table runs its stages again.
- **Sort**: a click on the header Score, from the order of the data to ascending, to the first painted frame that shows the sorted rows. The sort alone is "Sort by number" in "Row pipeline, 50,000 rows".

The cells hold three runs of the command, one after the other, on 2026-12-05 on a development computer (AMD Ryzen 7 9800X3D, Windows 11, Chromium 159 of Playwright 1.65.2, the code of `945297e`), while other work ran on the computer at times.

| Operation | Vue | React | Svelte | Solid | Web Components |
| --- | --- | --- | --- | --- | --- |
| Scroll, work of a frame, median | 6.2 / 5.2 / 5.2 | 5.8 / 4.8 / 5.1 | 7.9 / 6.4 / 6.9 | 5.8 / 4.7 / 4.8 | 4.9 / 4.2 / 4.2 |
| Scroll, work of a frame, 95th percentile | 8.8 / 7.4 / 7.5 | 7.7 / 6.0 / 7.3 | 10.0 / 9.5 / 9.2 | 8.6 / 5.7 / 6.5 | 6.2 / 5.3 / 5.6 |
| Scroll, time between frames, mean | 16.7 / 16.7 / 16.7 | 16.7 / 16.7 / 16.7 | 16.7 / 16.7 / 16.7 | 16.7 / 16.7 / 16.7 | 16.7 / 16.7 / 16.7 |
| Edit a score, Enter to paint | 16.7 / 16.0 / 15.5 | 15.5 / 13.5 / 15.0 | 17.7 / 16.4 / 16.6 | 16.1 / 14.2 / 13.1 | 12.4 / 11.2 / 11.5 |
| Sort by Score, click to paint | 41.2 / 40.6 / 36.8 | 49.6 / 38.7 / 40.0 | 48.8 / 42.6 / 43.7 | 37.2 / 35.7 / 34.2 | 38.8 / 34.6 / 34.8 |

What the numbers show:

- Compare the adapters within one run, where they took turns. The scroll values of the first run are about 1.2 times those of the other two on every adapter: the computer was busier then, not the code slower.
- Every adapter scrolls 50,000 rows at 60 frames in a second: the time between frames is 16.7 ms in every run, and the 95th percentile of the work stays under the 16.7 ms of a frame.
- Svelte does the most work in each frame of a scroll in every run, about 1.4 times the work of Solid and 1.6 times that of Web Components. Web Components does the least; Vue, React and Solid are between them.
- An edit paints in 11 to 18 ms on every adapter. Web Components is the fastest in every run, and Svelte the slowest, by 1.1 ms at most.
- A sort paints in 34 to 50 ms. The sort itself is part of it on every adapter, so the adapters are closer together here than in a scroll. Solid or Web Components is the fastest in each run, and React or Svelte the slowest.
- The table above is older than the Angular adapter. One run of all six adapters on 2026-12-22, on the same computer, gave for Angular a scroll median of 5.4 ms, a 95th percentile of 6.9 ms and 16.7 ms between frames, 14.1 ms for the edit and 43.5 ms for the sort. In that run Vue gave 5.7, 7.4, 16.7, 15.5 and 39.9 ms, and Solid 4.9, 6.3, 16.7, 15.0 and 37.9 ms.
- The parts of a table read the columns and the rows from a cache of one state (`perState` in `table.ts`). A run of 2026-12-04 without it (the code of `f3e3381`) gave a scroll median of 6.7, 6.3, 7.7, 5.4 and 5.5 ms; edit and sort were the same.
- The scene passes the same options at each render. An owner that passes a new function or object as an option makes every part on screen read its attributes again (`getRowId` and `canGroup` excepted); a test in `packages/react/src/parts.test.tsx` counts those calls.

## Rendering, 2,000 rows and 202 columns

The page `/test/wide` of `apps/docs` has 2,000 stations, 200 day columns, a name and a total, with `rowWindow`, in a frame of 1,440 by 900 pixels. Its box Column window turns `columnWindow` on and off, and `?off` starts with it off. Each time ends at the second animation frame after the change.

| State of the table | 2026-12-04 |
| --- | --- |
| Cells in the body, column window off | 5,050 (202 in a row) |
| Cells in the body, column window on | 350 (14 in a row, two of them spacers) |
| A render of the whole table, column window off (the box turned off) | 402 to 634 ms |
| A render of the whole table, column window on (the box turned on) | 97 to 156 ms |
| The frame scrolls sideways by 900 pixels, column window off | 32 ms (median), 34 ms (slowest of 60) |
| The frame scrolls sideways by 900 pixels, column window on | 36 ms (median), 59 ms (slowest of 60) |

A scroll sideways costs the column window about one frame more than a table that has all its columns, because it renders the columns that come into view; a table without the window pays for every column at each render instead.
