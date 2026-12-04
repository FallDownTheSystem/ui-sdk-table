# Web Components: Styling

[All examples and setup](./examples.md)

## sticky

```ts title="sticky.ts"
import '@ui-sdk/web/toggle'
import type { ColumnDef } from '@ui-sdk-table/core'
import { defineReferenceTable, type ReferenceTableElement } from '@ui-sdk-table/web/reference'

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

const styles = `
.weather-log {
	--paper: light-dark(#fff, #191d1c);
	--ink: light-dark(#18382f, #e2eee8);
	--secondary: light-dark(#52665e, #b0bfb7);
	--rule: light-dark(#dce4de, #36443c);
	--band: light-dark(#edf3ef, #25332c);
	inline-size: 100%;
	min-inline-size: 0;
	color: var(--ink);
	font: 14px/1.4 system-ui, sans-serif;
}
.weather-log header { margin-block-end: 18px; }
.weather-log h2 {
	margin: 0;
	font: 500 clamp(25px, 3vw, 32px)/1.15 Georgia, serif;
	letter-spacing: -0.03em;
	color: var(--ink);
}
.weather-log p, .weather-log .log-tools {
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
.weather-log [data-wide] [data-slot='table'] { min-inline-size: max(48rem, 130%); table-layout: fixed; }
.weather-log [data-wide] col[data-column='station'] { width: 7rem; }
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
.weather-log [data-format='integer'] { text-align: end; }
.weather-log tbody [data-column='station'] { font-weight: 650; }
.weather-log tbody [data-column='low'] { color: light-dark(#30617a, #a3cada); }
.weather-log tbody [data-column='high'] { color: light-dark(#92522f, #e6b18e); }
.weather-log tbody [data-column='day'] { color: var(--secondary); }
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
.weather-log tr[data-sticky] > [data-pinned] { z-index: 3; }
.weather-log :focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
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
.weather-log .log-tools button[aria-pressed='true'] { background: var(--ink); color: var(--paper); }
`

export default function mount(host: HTMLElement) {
	defineReferenceTable()
	const style = document.createElement('style')
	style.textContent = styles
	const log = document.createElement('section')
	log.className = 'weather-log'
	const header = document.createElement('header')
	const title = document.createElement('h2')
	title.textContent = 'Coastal weather log'
	const description = document.createElement('p')
	description.textContent = 'Sample observations · 10–12 November 2026'
	header.append(title, description)

	const frame = document.createElement('div')
	frame.className = 'frame weather-readings'
	const table = document.createElement('ui-reference-table') as ReferenceTableElement<Reading>
	table.setAttribute('aria-label', 'Weather readings')
	table.rows = readings
	table.columns = columns
	table.defaultColumnPinning = { start: ['station'] }
	table.stickyHeader = true
	table.stickyFooter = true
	frame.append(table)

	const tools = document.createElement('div')
	tools.className = 'log-tools'
	const count = document.createElement('span')
	count.textContent = `${readings.length} readings · ${stations.length} stations`
	const toggle = document.createElement('ui-toggle')
	const button = document.createElement('button')
	button.type = 'button'
	button.textContent = 'Wide columns'
	toggle.append(button)
	toggle.addEventListener('pressedchange', ({ detail }) =>
		frame.toggleAttribute('data-wide', detail.value),
	)
	tools.append(count, toggle)
	log.append(header, frame, tools)
	host.append(style, log)
}
```
