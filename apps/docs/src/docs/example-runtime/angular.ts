import { APP_ID, createComponent, provideZonelessChangeDetection, type Type } from '@angular/core'
import { createApplication } from '@angular/platform-browser'

let apps = 0

export function mount(host: HTMLElement, component: unknown) {
	// Each preview is an app, with ids that no other app on the page gives.
	const providers = [
		provideZonelessChangeDetection(),
		{ provide: APP_ID, useValue: `example-${++apps}` },
	]
	const app = createApplication({ providers }).then((app) => {
		const ref = createComponent(component as Type<unknown>, {
			environmentInjector: app.injector,
			hostElement: host,
		})
		app.attachView(ref.hostView)
		return app
	})
	return () => void app.then((app) => app.destroy())
}
