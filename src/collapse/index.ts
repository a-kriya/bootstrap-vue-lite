import type {App, Plugin} from 'vue'

import BsCollapse from './BsCollapse.vue'
import {useCollapse} from './useCollapse'

export {BsCollapse, useCollapse}

export const CollapsePlugin: Plugin = {
  install(app: App) {
    app.component('BsCollapse', BsCollapse)
  },
}
