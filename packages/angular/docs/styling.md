# Styling

Give the table the looks of your app with CSS that reads its parts and its state.

The table has no looks of its own: no class, no colour and no inline style for state. Every element carries a `data-slot`, and its state shows as `aria-*` and `data-*` attributes and a few CSS variables. A style reads those. Write it in plain CSS, in Tailwind CSS or in the tokens of your design system.

```angular-ts title="sticky.ts"
import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core'
import { Toggle } from '@ui-sdk/angular/toggle'
import { type ColumnDef } from '@ui-sdk-table/core'
import { Table } from '@ui-sdk-table/angular/reference'

const stations = [
	{ station: 'Bergen', low: 3, high: 8, rain: 12, wind: 34 },
	{ station: 'Cork', low: 6, high: 12, rain: 4, wind: 28 },
	{ station: 'Porto', low: 11, high: 18, rain: 0, wind: 16 },
	{ station: 'Gdańsk', low: 2, high: 7, rain: 1, wind: 22 },
	{ station: 'Tromsø', low: -4, high: 1, rain: 2, wind: 31 },
	{ station: 'Nantes', low: 7, high: 14, rain: 3, wind: 19 },
]
const readings = [0, 1, 2].flatMap((day) =>
	stations.map(({ station, low, high, rain, wind }, i) => ({
		id: `r${day * stations.length + i}`,
		station,
		day: `${10 + day} Nov`,
		low: low - day,
		high: high + day,
		rain: Math.max(0, rain - day),
		wind: wind + day * 2,
	})),
)
type Reading = (typeof readings)[number]
const columns: ColumnDef<Reading>[] = [
	{ id: 'station', header: 'Station', aggregate: () => 'Extremes' },
	{ id: 'low', header: 'Low °C', format: 'integer', aggregate: 'min' },
	{ id: 'high', header: 'High °C', format: 'integer', aggregate: 'max' },
	{ id: 'rain', header: 'Rain mm', format: 'integer', aggregate: 'max' },
	{ id: 'wind', header: 'Gust km/h', format: 'integer', aggregate: 'max' },
	{ id: 'day', header: 'Date' },
]
const pinning = { start: ['station'] }

@Component({
	selector: 'app-styling-sticky',
	changeDetection: ChangeDetectionStrategy.OnPush,
	// The rows and cells are elements of the table, so the styles are scoped by the class of the frame.
	encapsulation: ViewEncapsulation.None,
	imports: [Table, Toggle],
	styles: `
		.weather-log {
			--paper: light-dark(#fff, #191d1c);
			--ink: light-dark(#18382f, #e2eee8);
			--secondary: light-dark(#52665e, #b0bfb7);
			--rule: light-dark(#dce4de, #36443c);
			--band: light-dark(#edf3ef, #25332c);
			inline-size: 100%;
			min-inline-size: 0;
			color: var(--ink);
			font:
				14px/1.4 system-ui,
				sans-serif;
		}
		.weather-log header {
			margin-block-end: 18px;
		}
		.weather-log h2 {
			margin: 0;
			font:
				500 clamp(25px, 3vw, 32px)/1.15 Georgia,
				serif;
			letter-spacing: -0.03em;
			color: var(--ink);
		}
		.weather-log p,
		.weather-log .log-tools {
			margin: 6px 0 0;
			font-size: 13px;
			color: var(--secondary);
		}
		.weather-log .frame {
			max-block-size: 23rem;
			overflow: auto;
			scrollbar-width: thin;
			background: var(--paper);
		}
		.weather-log [data-slot='table'] {
			display: table;
			inline-size: 100%;
			min-inline-size: 29rem;
			border-collapse: separate;
			border-spacing: 0;
			font: inherit;
			font-variant-numeric: tabular-nums;
		}
		.weather-log [data-wide] [data-slot='table'] {
			min-inline-size: max(48rem, 130%);
			table-layout: fixed;
		}
		.weather-log [data-wide] col[data-column='station'] {
			width: 7rem;
		}
		.weather-log :is(td, th) {
			box-sizing: border-box;
			block-size: 46px;
			padding: 0 10px;
			white-space: nowrap;
			text-align: start;
			border: 0;
			border-block-end: 1px solid var(--rule);
			background: var(--paper);
			color: var(--ink);
		}
		.weather-log [data-format='integer'] {
			text-align: end;
		}
		.weather-log tbody [data-column='station'] {
			font-weight: 650;
		}
		.weather-log tbody [data-column='low'] {
			color: light-dark(#30617a, #a3cada);
		}
		.weather-log tbody [data-column='high'] {
			color: light-dark(#92522f, #e6b18e);
		}
		.weather-log tbody [data-column='day'] {
			color: var(--secondary);
		}
		.weather-log [data-pinned='start'] {
			position: sticky;
			inset-inline-start: var(--table-pin-offset, 0px);
			z-index: 1;
		}
		.weather-log tr[data-sticky] > * {
			position: sticky;
			z-index: 2;
			background: var(--band);
			font-weight: 600;
		}
		.weather-log tr[data-sticky='top'] > * {
			inset-block-start: var(--table-sticky-offset, 0px);
			block-size: 38px;
			font-size: 12px;
		}
		.weather-log tr[data-sticky='bottom'] > * {
			inset-block-end: var(--table-sticky-offset, 0px);
			border-block: 1px solid var(--rule);
		}
		.weather-log tr[data-sticky] > [data-pinned] {
			z-index: 3;
		}
		.weather-log :focus-visible {
			outline: 2px solid currentColor;
			outline-offset: -2px;
		}
		.weather-log .log-tools {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 8px;
			flex-wrap: wrap;
			margin-block-start: 12px;
		}
		.weather-log .log-tools button {
			padding: 5px 10px;
			border: 1px solid var(--secondary);
			border-radius: 5px;
			background: transparent;
			color: var(--ink);
			font: inherit;
			cursor: pointer;
		}
		.weather-log .log-tools button[aria-pressed='true'] {
			background: var(--ink);
			color: var(--paper);
		}
	`,
	template: `
		<section class="weather-log">
			<header>
				<h2>Coastal weather log</h2>
				<p>Sample observations · 10–12 November 2026</p>
			</header>
			<div class="frame" [attr.data-wide]="wide() ? '' : null">
				<table
					uiReferenceTable
					aria-label="Weather readings"
					stickyHeader
					stickyFooter
					[rows]="readings"
					[columns]="columns"
					[defaultColumnPinning]="pinning"
				></table>
			</div>
			<div class="log-tools">
				<span>{{ readings.length }} readings · {{ stations.length }} stations</span>
				<button uiToggle [(pressed)]="wide">Wide columns</button>
			</div>
		</section>
	`,
})
export default class WeatherLog {
	readonly stations = stations
	readonly readings = readings
	readonly columns = columns
	readonly pinning = pinning
	readonly wide = signal(false)
}
```

Scroll down to compare each station with the Extremes row: it shows the lowest low, highest high, most rain in a day and strongest gust across all readings. The headings and extremes stay in view. Scroll sideways on a phone, or turn on Wide columns on a larger screen: station names stay pinned while the measures move.

## Parts

| Part | `data-slot` | Element |
| --- | --- | --- |
| The table | `table` | `table` |
| The head, the body and the foot | `table-head`, `table-body`, `table-foot` | `thead`, `tbody`, `tfoot` |
| A column | `table-col` | `col` |
| A header row | `table-header-row` | `tr` |
| A body row and a footer row | `table-row` | `tr` |
| The row of an empty or a loading table | `table-plain-row` | `tr` |
| The stand-in for rows of the row window | `table-spacer` | `tr` |
| The stand-in for columns of the [column window](./row-window.md#a-window-over-the-columns) | `table-col-spacer` in the `colgroup`, `table-cell-spacer` in each row | `col`, `td` |
| A cell | `table-cell` | `th` in the head and for a row number, else `td` |
| The editor of a cell | `table-editor` | `input` |
| Why an edit was refused | `table-edit-error` | `span` |
| The handle of a [resize](./column-resize.md) | `table-resizer` | `span` |
| The fill handle of a sheet | `table-fill-handle` | `span` |

In the reference table, the default header of a sortable column contains a `button` without a `data-slot`. When you replace the header content, you supply the button too.

## State as attributes

| What | Where | Attribute |
| --- | --- | --- |
| Kind of a row | `tr` | `data-kind`: `row`, `group`, `detail`, `empty`, `letters` |
| Kind of a cell of a group row | `td` | `data-kind`: `group-label`, `group-total`, `group-blank` |
| Column of a cell | cell | `data-column` |
| Format | cell | `data-format`, the name of the format that makes the text |
| Sort | header cell | `aria-sort`, `data-sorted` (`asc`, `desc`), `data-sort-index` from 1 |
| A selected row | `tr` | `aria-selected="true"`, `data-selected`. A row that can be selected and is not has `aria-selected="false"` |
| An open tree row, group or detail | `tr` | `aria-expanded`, `data-expanded` |
| The level of a row of a tree or a group | `tr` | `aria-level`, from 1 |
| A pinned cell ([Column pinning](./column-pinning.md)) | cell | `data-pinned` (`start`, `end`), `data-pinned-edge` on the last one |
| A pinned or sticky row ([Pinned and sticky rows](./pinned-rows.md)) | `tr` | `data-pinned` (`top`, `bottom`), `data-sticky` (`top`, `bottom`) |
| A lead column | cell | `data-lead` |
| The cell with the tab stop | cell | `data-active` |
| A cell in a selected range | cell | `data-selected`, `data-range-edge` (`top`, `right`, `bottom`, `left`) |
| A cell that can be edited, or is | cell | `data-editable`, `data-editing`, `data-checking` while a check runs |
| A refused text | editor | `aria-invalid="true"`, `data-invalid` |
| Rows on their way | table | `aria-busy`, `data-loading` |
| Options that change keys | table | `data-cell-selection`, `data-sheet`, `data-row-window`, `data-column-window` |

The attributes of the data sheet and of formulas are on their own pages.

## CSS variables

| Variable | On | What it holds |
| --- | --- | --- |
| `--table-width` | table | The sum of the widths, for a table whose columns are resized |
| `--table-column-width` | cell | The width of the column of the cell |
| `--table-pin-offset` | pinned cell | How far it sticks from its edge |
| `--table-pin-start-size`, `--table-pin-end-size` | head, body | The widths of the pinned columns at each edge |
| `--table-sticky-offset` | sticky cell | How far it sticks from its edge |
| `--table-sticky-top-size`, `--table-sticky-bottom-size` | head, body | The heights of what sticks at each edge |
| `--table-row-height` | table | The height of a row in the row window |
| `--table-spacer-size` | spacer row, spacer cell | The height of the rows, or the width of the columns, that it stands in for |

A page with a fixed header or footer of its own sets `--table-sticky-top` and `--table-sticky-bottom` on the table or a parent, and the sticky rows stop there.

## Sticky rows and pinned columns

The table marks what sticks. The style makes it stick. Which rows stick is on [Pinned and sticky rows](./pinned-rows.md), and which columns on [Column pinning](./column-pinning.md):

```css
[data-slot='table'] tr[data-sticky] > * {
	position: sticky;
	z-index: 2;
	background: var(--background, Canvas);
}
[data-slot='table'] tr[data-sticky='top'] > * {
	inset-block-start: var(--table-sticky-offset, 0);
}
[data-slot='table'] tr[data-sticky='bottom'] > * {
	inset-block-end: var(--table-sticky-offset, 0);
}
[data-slot='table-cell'][data-pinned] {
	position: sticky;
	z-index: 1;
	background: var(--background, Canvas);
}
[data-slot='table-cell'][data-pinned='start'] {
	inset-inline-start: var(--table-pin-offset);
}
[data-slot='table-cell'][data-pinned='end'] {
	inset-inline-end: var(--table-pin-offset);
}
[data-slot='table'] tr[data-sticky] > [data-pinned] {
	z-index: 3;
}
```

- A sticky cell needs an opaque background, so the rows that scroll under it stay hidden.
- A row sticks inside its nearest scroll container. Give that container a height limit and `overflow: auto` to keep the headings in view as you scroll through the readings.
- Where a pinned column meets a sticky row, draw their shared cell above both layers. Otherwise a heading can slide over the station name.
- A cell that gets focus scrolls into view. Give the cells `scroll-margin-block: var(--table-sticky-top-size, 0) var(--table-sticky-bottom-size, 0)` and `scroll-margin-inline: var(--table-pin-start-size, 0) var(--table-pin-end-size, 0)`, so it stops beside what sticks and not under it.

## Give every part its classes

A design system often styles with classes, as Tailwind CSS does. UI SDK can give each part of a table its classes from one place around the table, so you need no component of your own around each part. Pass it the `table` primitive and a function of the slot. This example styles every table inside it:

```angular-ts
import { Component } from '@angular/core'
import { table } from '@ui-sdk-table/core'
import { providePartAttributes } from '@ui-sdk/angular/primitive'

const classes: Record<string, string> = {
	root: 'w-full text-sm',
	row: 'border-b data-selected:bg-blue-50',
	cell: 'px-3 py-2 text-start',
}

@Component({
	selector: 'app-table-theme',
	template: '<ng-content />',
	providers: [providePartAttributes(table, (slot) => ({ class: classes[slot] }))],
})
export class TableTheme {}
```

- The name of a slot is its `data-slot` without `table-`, and `root` for the table itself.
- It works for the native parts and for the [reference table](./reference-implementation.md).
- Header cells and body cells have the same slot, `cell`. Tell them apart in CSS (`th`, `td`), or give a class to one kind of cell with `cellAttrs` of the reference table.
- The function runs for each part that renders, so keep it cheap: read constants, and leave state to selectors such as `data-selected`.
- `table` comes from `@ui-sdk-table/core`. Add that package to your app, at the version of the adapter: the function reaches only the parts that were made from the same copy.

UI SDK describes the function in full on its page Custom Parts, such as [the one for Vue](https://ui-sdk.dev/docs/vue/custom-parts#give-parts-their-attributes).

## Right to left

Set `dir="rtl"` on the page or a parent. The arrow keys follow the reading direction, and a pin to the start sticks at the right edge. Use logical properties, such as `inset-inline-start`, in your style.

See the [Style tiles of the sink](https://ui-sdk-table.fdts.dev/sink?only=style): four looks of the same table, each in CSS of its own.

## Keep going

- [Cells and slots](./cells-and-slots.md) gives rows and cells a class of your own.
