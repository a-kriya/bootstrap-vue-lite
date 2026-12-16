import type {App, Plugin} from 'vue'

import {vBsPopover} from './vBsPopover'

export {vBsPopover}
export type {PopoverOptions, PopoverValue} from './vBsPopover'
export type {TipModifier, TipPlacement, TipTrigger} from '../core/createTipDirective'

export const PopoverPlugin: Plugin = {
  install(app: App) {
    app.directive('bs-popover', vBsPopover)
  },
}
