import {Modal} from 'bootstrap'
import {createApp, h, ref} from 'vue'

import BsModal from './BsModal.vue'
import {modalControls} from './registry'
import type {AlertOptions, ConfirmOptions, ConfirmResult} from './types'

function open(opts: ConfirmOptions, withCancel: boolean): Promise<ConfirmResult> {
  return new Promise((resolve) => {
    const host = document.createElement('div')
    document.body.appendChild(host)

    let result: ConfirmResult = 'cancel'
    const show = ref(true)

    const button = (variant: string, text: string, value: ConfirmResult) =>
      h(
        'button',
        {
          type: 'button',
          class: `btn btn-${variant}`,
          onClick: () => {
            result = value
            show.value = false
          },
        },
        text
      )

    const app = createApp({
      setup() {
        const onHidden = () => {
          app.unmount()
          host.remove()
          resolve(result)
        }

        return () =>
          h(
            BsModal,
            {
              'modelValue': show.value,
              'onUpdate:modelValue': (v: boolean) => (show.value = v),
              'title': opts.title,
              'size': opts.size,
              'centered': opts.centered,
              'scrollable': opts.scrollable,
              'backdrop': opts.backdrop,
              'staticBackdrop': opts.staticBackdrop,
              'keyboard': opts.keyboard,
              'noFade': opts.noFade,
              'noCloseButton': opts.noCloseButton,
              'classes': opts.classes,
              onHidden,
            },
            {
              // A string body is a text node, never markup.
              default: () => (typeof opts.body === 'function' ? opts.body() : opts.body),
              footer: () => [
                withCancel &&
                  button(opts.cancelVariant ?? 'secondary', opts.cancelText ?? 'Cancel', 'cancel'),
                button(opts.confirmVariant ?? 'primary', opts.confirmText ?? 'OK', 'confirm'),
              ],
            }
          )
      },
    })
    app.mount(host)
  })
}

function controls(id: string) {
  const el = document.getElementById(id)
  if (!el) return null
  return modalControls.get(el) ?? Modal.getInstance(el)
}

/**
 * Programmatic modal API.
 *
 * Usage:
 *   const modal = useModal()
 *   const result = await modal.confirm({ title: 'Delete?', body: 'Sure?' })
 *   if (result === 'confirm') { ... }
 *
 *   modal.show('settings')   // opens <BsModal id="settings">, wherever it is rendered
 */
export function useModal() {
  /** Asks a question. Resolves to `'confirm'`, or to `'cancel'` however else it is closed. */
  const confirm = (opts: ConfirmOptions = {}) => open(opts, true)

  /** Shows a message with a single button. Resolves once it is closed. */
  const alert = async (opts: AlertOptions = {}) => {
    await open(opts, false)
  }

  /** Opens the modal whose element has the given `id`. */
  const show = (id: string) => {
    controls(id)?.show()
  }

  /** Closes the modal whose element has the given `id`. */
  const hide = (id: string) => {
    controls(id)?.hide()
  }

  return {confirm, alert, show, hide}
}
