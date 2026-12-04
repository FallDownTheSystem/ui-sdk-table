import process from 'node:process'
import { expect, test, type Locator, type Page } from '@playwright/test'
import {
	cell,
	cellSelector,
	EDITOR,
	FRAMEWORKS,
	frameOf,
	openScene,
	ROW_HEIGHT,
	SCORE,
	scoreColumn,
	scoreSort,
} from './render-scene'
import type { RenderFramework as Framework } from '../src/benchmark/render/ids'

// What a person feels on 50,000 rows, for each adapter: the work of the main
// thread for each frame of a scroll, and the time from a press to the first
// frame that shows its result. Run with `BENCH=1 pnpm --filter docs bench:render`.

const RUNS = 9
/** Frames of one scroll, each 10 rows further: every frame brings rows that were not in the page. */
const SCROLL_FRAMES = 120
const SCROLL_STEP = 10 * ROW_HEIGHT

test.skip(!process.env.BENCH, 'The render benchmark runs with BENCH=1.')
// `gc()` before each run, so a collection of the run before does not fall into the next.
test.use({ launchOptions: { args: ['--js-flags=--expose-gc'] } })

type Check = {
	selector: string
	/** The attribute to read; else the text of the element. */
	attribute?: string
	equals?: string
	differs?: string
	/** The element is not in the page. */
	absent?: boolean
}

type Timing = { renderTime?: Promise<number>; gc?: () => void }

/**
 * Arms a timer: it starts at the next `type` event of the page, before any
 * handler of the table, and stops after the first frame that has painted
 * every check. A frame is painted when a task that its animation frame posts
 * runs, which is after style, layout and paint of that frame.
 */
async function arm(page: Page, type: 'click' | 'keydown', checks: readonly Check[]) {
	await page.evaluate(
		({ type, checks }) => {
			const timing = window as Timing
			timing.gc?.()
			const shown = () =>
				checks.every((check) => {
					const el = document.querySelector(check.selector)
					if (check.absent) return !el
					if (!el) return false
					const value = check.attribute ? el.getAttribute(check.attribute) : el.textContent
					return check.equals !== undefined ? value === check.equals : value !== check.differs
				})
			timing.renderTime = new Promise((resolve, reject) => {
				const channel = new MessageChannel()
				const close = () => {
					channel.port1.close()
					channel.port2.close()
				}
				const afterPaint = () => requestAnimationFrame(() => channel.port2.postMessage(null))
				let start = 0
				channel.port1.onmessage = () => {
					const time = performance.now() - start
					if (shown()) {
						close()
						resolve(time)
					} else if (time > 10_000) {
						close()
						reject(new Error(`Not shown: ${JSON.stringify(checks)}`))
					} else afterPaint()
				}
				addEventListener(
					type,
					() => {
						start = performance.now()
						afterPaint()
					},
					{ capture: true, once: true },
				)
			})
		},
		{ type, checks },
	)
}

const timed = (page: Page) => page.evaluate(() => (window as Timing).renderTime)

type Scroll = { work: number[]; interval: number }

/**
 * Scrolls the frame by `step` pixels in each animation frame and measures each
 * frame from its scroll event, before the handler of the table, to the task
 * after its paint.
 */
function scroll(page: Page): Promise<Scroll> {
	return page.evaluate(
		({ frames, step }) =>
			new Promise<Scroll>((resolve) => {
				;(window as Timing).gc?.()
				const frame = document.querySelector<HTMLElement>('.render-frame')
				if (!frame) throw new Error('The scene has no frame.')
				const work: number[] = []
				let scrolled = 0
				let first = 0
				let last = 0
				let ticks = 0
				const onScroll = () => {
					scrolled ||= performance.now()
				}
				addEventListener('scroll', onScroll, { capture: true })
				const channel = new MessageChannel()
				channel.port1.onmessage = () => {
					if (scrolled) work.push(performance.now() - scrolled)
					scrolled = 0
					if (work.length < frames) requestAnimationFrame(tick)
					else {
						removeEventListener('scroll', onScroll, { capture: true })
						channel.port1.close()
						channel.port2.close()
						// The first frame has no scroll event, so there is one frame more than measured.
						resolve({ work, interval: (last - first) / (ticks - 1) })
					}
				}
				const tick = (time: number) => {
					first ||= time
					last = time
					ticks++
					// The scroll event of this move comes in the next frame.
					frame.scrollTop += step
					channel.port2.postMessage(null)
				}
				requestAnimationFrame(tick)
			}),
		{ frames: SCROLL_FRAMES, step: SCROLL_STEP },
	)
}

const median = (values: readonly number[]) => percentile(values, 50)
function percentile(values: readonly number[], rank: number): number {
	const sorted = [...values].sort((a, b) => a - b)
	return sorted[Math.max(0, Math.ceil((rank / 100) * sorted.length) - 1)] ?? Number.NaN
}

/** Every run of one adapter, the first of them the warm-up. */
type Runs = { scrolls: Scroll[]; edits: number[]; sorts: number[] }

/** One adapter in its own browser context, so its renderer process and its heap are its own. */
type Scene = Runs & { framework: Framework; page: Page; table: Locator }

/** A line of the table that the run prints, from the counted runs of one adapter. */
const MEASURES: readonly (readonly [string, (runs: Runs) => number])[] = [
	[
		'Scroll, main thread work per frame, median',
		({ scrolls }) => median(scrolls.map((one) => median(one.work))),
	],
	[
		'Scroll, main thread work per frame, 95th percentile',
		({ scrolls }) => median(scrolls.map((one) => percentile(one.work, 95))),
	],
	[
		'Scroll, time between frames, mean',
		({ scrolls }) => median(scrolls.map((one) => one.interval)),
	],
	['Edit a score, Enter to paint', ({ edits }) => median(edits)],
	['Sort by Score, click to paint', ({ sorts }) => median(sorts)],
]

/** Run 0 compiles the code of each path, so it is not counted. */
const counted = ({ scrolls, edits, sorts }: Runs): Runs => ({
	scrolls: scrolls.slice(1),
	edits: edits.slice(1),
	sorts: sorts.slice(1),
})

async function scrollRun(scene: Scene) {
	const { page, table } = scene
	await toTop(scene)
	const result = await scroll(page)
	// The rows of the last frame are in the page: the table followed every step.
	const top = await frameOf(page).evaluate((el) => el.scrollTop)
	await expect(
		table.locator(`tr[aria-rowindex="${Math.floor(top / ROW_HEIGHT) + 2}"]`),
	).toHaveCount(1)
	scene.scrolls.push(result)
	await toTop(scene)
}

async function toTop({ page, table }: Scene) {
	await frameOf(page).evaluate((el) => el.scrollTo({ top: 0 }))
	await expect(table.locator('tr[aria-rowindex="2"]')).toBeVisible()
}

/** Edits the score of one row of the first screen, and times the Enter that saves it. */
async function editRun(scene: Scene, run: number) {
	const { page, table } = scene
	const row = 2 + run
	const text = `${10 + run}.25`
	await cell(table, row, SCORE).click()
	await page.keyboard.type(text)
	await expect(table.locator(EDITOR)).toHaveValue(text)
	await arm(page, 'keydown', [
		{ selector: cellSelector(row, SCORE), equals: text },
		{ selector: EDITOR, absent: true },
	])
	await page.keyboard.press('Enter')
	scene.edits.push((await timed(page)) ?? Number.NaN)
}

/** Sorts by Score from the order of the data, and times the press. */
async function sortRun(scene: Scene) {
	const { page, table } = scene
	const header = scoreColumn(table)
	const before = await table.locator('tr[aria-rowindex="2"]').textContent()
	await arm(page, 'click', [
		{ selector: cellSelector(1, SCORE), attribute: 'aria-sort', equals: 'ascending' },
		{ selector: 'tr[aria-rowindex="2"]', differs: before ?? '' },
	])
	await scoreSort(table).click()
	scene.sorts.push((await timed(page)) ?? Number.NaN)
	// Descending, then not sorted, so the next run sorts the rows in their first order again.
	await scoreSort(table).click()
	await expect(header).toHaveAttribute('aria-sort', 'descending')
	await scoreSort(table).click()
	await expect(header).toHaveAttribute('aria-sort', 'none')
}

test('render, every adapter', async ({ browser, baseURL, viewport }) => {
	const scenes: Scene[] = []
	for (const framework of FRAMEWORKS) {
		const context = await browser.newContext({ baseURL, viewport })
		const page = await context.newPage()
		const table = await openScene(page, framework)
		expect(await page.evaluate(() => typeof (window as Timing).gc)).toBe('function')
		scenes.push({ framework, page, table, scrolls: [], edits: [], sorts: [] })
	}

	// The adapters take turns, one run each, so a moment when the computer is
	// busy with something else falls on all of them. Each round starts with
	// another adapter.
	for (let run = 0; run <= RUNS; run++) {
		for (let turn = 0; turn < scenes.length; turn++) {
			const scene = scenes[(run + turn) % scenes.length]
			if (!scene) continue
			await scene.page.bringToFront()
			await scrollRun(scene)
			await editRun(scene, run)
			await sortRun(scene)
		}
	}

	const round = (value: number) => Math.round(value * 10) / 10
	const results = scenes.map((scene) => [scene.framework, counted(scene)] as const)
	console.table(
		Object.fromEntries(
			MEASURES.map(([label, measure]) => [
				label,
				Object.fromEntries(results.map(([framework, runs]) => [framework, round(measure(runs))])),
			]),
		),
	)
	for (const scene of scenes) await scene.page.context().close()
})
