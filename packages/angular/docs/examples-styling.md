# Angular: Styling

[All examples and setup](./examples.md)

## sticky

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
