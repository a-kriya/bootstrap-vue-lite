/**
 * Listens for Bootstrap's `<event>.bs.<component>` events on `el` and returns a function that
 * removes the listeners.
 *
 * Bootstrap's events bubble, so an instance nested inside another of the same type (a collapse
 * in a collapse) would otherwise report its events to the outer one too. Events that did not
 * originate on `el` are ignored.
 */
export function bindEvents<E extends string>(
  el: HTMLElement,
  component: string,
  events: readonly E[],
  handler: (event: E, e: Event) => void
): () => void {
  const listeners = events.map((event) => {
    const name = `${event}.bs.${component}`
    const listener = (e: Event) => {
      if (e.target === el) handler(event, e)
    }
    el.addEventListener(name, listener)
    return [name, listener] as const
  })
  return () => {
    for (const [name, listener] of listeners) el.removeEventListener(name, listener)
  }
}
