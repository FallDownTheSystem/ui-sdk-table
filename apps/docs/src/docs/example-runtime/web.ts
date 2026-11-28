type MountExample = (host: HTMLElement) => void | (() => void)

export function mount(host: HTMLElement, component: unknown) {
	return (component as MountExample)(host)
}
