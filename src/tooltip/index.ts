import type {App, Plugin} from 'vue'

import {vBsTooltip} from './vBsTooltip'

export {vBsTooltip}
export type {TooltipOptions, TooltipValue} from './vBsTooltip'
export type {TipModifier, TipPlacement, TipTrigger} from '../core/createTipDirective'

export const TooltipPlugin: Plugin = {
  install(app: App) {
    app.directive('bs-tooltip', vBsTooltip)
  },
}
