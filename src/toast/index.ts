import type {App, Plugin} from 'vue'

import BsToast from './BsToast.vue'
import BsToastContainer from './BsToastContainer.vue'
import BsToaster from './BsToaster.vue'
import {useToast} from './useToast'

export {BsToast, BsToastContainer, BsToaster, useToast}
export type {ToastEntry, ToastOptions, ToastPosition} from './types'

export const ToastPlugin: Plugin = {
  install(app: App) {
    app.component('BsToast', BsToast)
    app.component('BsToastContainer', BsToastContainer)
    app.component('BsToaster', BsToaster)
  },
}
