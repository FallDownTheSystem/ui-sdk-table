import { booleanAttribute, numberAttribute, type OutputEmitterRef } from '@angular/core'
import type { ChangeDetails } from '@ui-sdk/core'

// An input left out stays undefined, so the default of the table applies, and
// a bare attribute such as `resizable` reads as true.
export const optionalBoolean = (value: unknown): boolean | undefined =>
	value === undefined ? undefined : booleanAttribute(value)

// A number written as an attribute arrives as a string.
export const optionalNumber = (value: unknown): number | undefined =>
	value === undefined ? undefined : numberAttribute(value)

/** An option that is a boolean or a value of its own: a bare attribute reads as true. */
export const bareIsTrue = <Value>(
	value: Value | boolean | '' | undefined,
): Value | boolean | undefined => (value === '' ? true : value)

type Emitted = ChangeDetails<string> & { value: unknown }

/**
 * An output carries one value, so a change is two outputs, as in the
 * components of UI SDK: `before` with the details and `cancel()`, then
 * `changed` with the value alone, which `[(key)]` listens to.
 */
export const emitChange =
	<Change extends Emitted>(
		before: OutputEmitterRef<Change>,
		changed: OutputEmitterRef<Change['value']>,
	) =>
	(value: Change['value'], details: ChangeDetails<string>) => {
		// The object of the table itself, so `cancel()` and `canceled` stay one.
		before.emit(Object.assign(details, { value }) as Change)
		if (!details.canceled) changed.emit(value)
	}
