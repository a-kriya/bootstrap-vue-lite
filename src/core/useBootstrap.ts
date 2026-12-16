import {ref, shallowRef, onMounted, onBeforeUnmount, type Ref} from 'vue'

import {
  createInstance,
  disposeInstance,
  type BootstrapInstance,
  type BootstrapModuleName,
} from './instance'

export type {BootstrapModuleName}

/**
 * Core composable: manages a Bootstrap JS instance lifecycle.
 *
 * - Creates the instance on mount
 * - Disposes on unmount
 * - Exposes the raw instance ref for imperative control
 *
 * Options are read when the instance is created. Call `init()` to re-create the instance
 * with the current options.
 *
 * @param elRef      - template ref pointing to the root DOM element
 * @param moduleName - Bootstrap class name, e.g. 'Modal', 'Dropdown', 'Toast'
 * @param options    - constructor options (reactive ref or plain object)
 * @param hooks      - `dispose` replaces the default disposal on unmount, for components
 *                     that have to finish something first (a modal that is still open)
 */
export function useBootstrapInstance<T>(
  elRef: Ref<HTMLElement | null>,
  moduleName: BootstrapModuleName,
  options: Ref<Record<string, any>> | Record<string, any> = {},
  hooks: {dispose?: (instance: T, el: HTMLElement) => void} = {}
) {
  const instance = shallowRef<T | null>(null)
  const isReady = ref(false)
  let el: HTMLElement | null = null

  function init() {
    el = elRef.value
    if (!el) return
    const opts = 'value' in options ? (options as Ref).value : options
    instance.value = createInstance<T>(el, moduleName, opts)
    isReady.value = true
  }

  function dispose() {
    const current = instance.value
    if (!current || !el) return
    instance.value = null
    isReady.value = false
    if (hooks.dispose) hooks.dispose(current, el)
    else disposeInstance(current as BootstrapInstance, el)
  }

  onMounted(init)
  onBeforeUnmount(dispose)

  return {instance, isReady, init, dispose}
}
