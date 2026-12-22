import { createComponent, provideZonelessChangeDetection, type Type } from '@angular/core'
import { createApplication } from '@angular/platform-browser'
import { onTestFinished } from 'vite-plus/test'

/** Runs a component as an app of its own, in the page until the test ends. */
export async function mount<Component>(component: Type<Component>) {
	const host = document.body.appendChild(document.createElement('div'))
	const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
	const ref = createComponent(component, {
		environmentInjector: app.injector,
		hostElement: host,
	})
	app.attachView(ref.hostView)
	let live = true
	const unmount = () => {
		if (live) app.destroy()
		live = false
		host.remove()
	}
	onTestFinished(unmount)
	await app.whenStable()
	return { host, page: ref.instance, settle: () => app.whenStable(), unmount }
}

export const texts = (host: HTMLElement, selector: string) =>
	[...host.querySelectorAll(selector)].map((el) => el.textContent?.trim())
