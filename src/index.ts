import type {App, Plugin} from 'vue'

export * from './core/index'
export * from './collapse/index'
export * from './dropdown/index'
export * from './modal/index'
export * from './offcanvas/index'
export * from './popover/index'
export * from './toast/index'
export * from './tooltip/index'

import {CollapsePlugin} from './collapse/index'
import {DropdownPlugin} from './dropdown/index'
import {ModalPlugin} from './modal/index'
import {OffcanvasPlugin} from './offcanvas/index'
import {PopoverPlugin} from './popover/index'
import {ToastPlugin} from './toast/index'
import {TooltipPlugin} from './tooltip/index'

const VueBootstrapModular: Plugin = {
  install(app: App) {
    app.use(CollapsePlugin)
    app.use(DropdownPlugin)
    app.use(ModalPlugin)
    app.use(OffcanvasPlugin)
    app.use(PopoverPlugin)
    app.use(ToastPlugin)
    app.use(TooltipPlugin)
  },
}

export default VueBootstrapModular
