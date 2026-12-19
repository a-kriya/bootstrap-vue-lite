import type {App, Plugin} from 'vue'

import BsOffcanvas from './BsOffcanvas.vue'

export {BsOffcanvas}
export type {BsOffcanvasProps, OffcanvasPart} from './types'

export const OffcanvasPlugin: Plugin = {
  install(app: App) {
    app.component('BsOffcanvas', BsOffcanvas)
  },
}
