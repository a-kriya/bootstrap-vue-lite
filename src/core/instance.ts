import * as bootstrap from 'bootstrap'

export type BootstrapModuleName = keyof typeof bootstrap

export interface BootstrapInstance {
  dispose(): void
}

interface BootstrapComponent {
  new (el: Element, options?: Record<string, any>): BootstrapInstance
  getInstance(el: Element): BootstrapInstance | null
}

const ctor = (name: BootstrapModuleName) => bootstrap[name] as unknown as BootstrapComponent

/** Returns the Bootstrap instance attached to `el`, if there is one. */
export function getInstance<T>(el: Element, name: BootstrapModuleName): T | null {
  return ctor(name).getInstance(el) as T | null
}

/** Creates a Bootstrap instance on `el`, replacing any instance already attached to it. */
export function createInstance<T>(
  el: Element,
  name: BootstrapModuleName,
  options: Record<string, any> = {}
): T {
  const existing = ctor(name).getInstance(el)
  if (existing) disposeInstance(existing, el)
  return new (ctor(name))(el, options) as T
}

/**
 * Runs a transition callback that Bootstrap has queued on `el`, if any. Bootstrap waits for
 * `transitionend` on the element (with a timer as fallback), so dispatching it completes a
 * pending show/hide synchronously.
 */
export function flushTransition(el: Element | null | undefined) {
  el?.dispatchEvent(new Event('transitionend'))
}

/**
 * Disposes an instance. Bootstrap nulls the instance's fields on dispose, so a transition
 * callback still queued on `el` would throw when it fires later; it is completed first.
 */
export function disposeInstance(instance: BootstrapInstance, el?: Element | null) {
  flushTransition(el)
  instance.dispose()
}
