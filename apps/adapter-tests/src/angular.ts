import {
	ChangeDetectionStrategy,
	Component,
	createComponent,
	InjectionToken,
	inject,
	provideZonelessChangeDetection,
} from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { createAgent } from '@ui-sdk/angular/agent'
import { Table } from '@ui-sdk-table/angular/reference'
import type { Options } from './people'

export { createAgent }

const OPTIONS = new InjectionToken<Options>('options')

@Component({
	selector: 'app-people',
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Table],
	template: `
		<table
			uiReferenceTable
			[attr.aria-label]="options['aria-label']"
			[rows]="options.rows"
			[columns]="options.columns"
			[columnWindow]="options.columnWindow"
			[getRowId]="options.getRowId"
			[selection]="options.selection"
			(selectedChange)="options.onSelectedChange($event)"
		></table>
	`,
})
class People {
	readonly options = inject(OPTIONS)
}

export function mount(target: HTMLElement, props: Options) {
	const app = createApplication({
		providers: [provideZonelessChangeDetection(), { provide: OPTIONS, useValue: props }],
	}).then((app) => {
		const ref = createComponent(People, {
			environmentInjector: app.injector,
			hostElement: target,
		})
		app.attachView(ref.hostView)
		return app
	})
	return () => void app.then((app) => app.destroy())
}
