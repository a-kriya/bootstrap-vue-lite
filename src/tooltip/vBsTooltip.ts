import {createTipDirective, type TipOptions} from '../core/createTipDirective'

export type TooltipOptions = TipOptions

/** A string is the tooltip's title. An empty value falls back to the element's `title`. */
export type TooltipValue = string | TooltipOptions | null | undefined

/**
 * Bootstrap tooltip as a directive.
 *
 *   <button v-bs-tooltip="'Save'">…</button>
 *   <button v-bs-tooltip.bottom.html="{title: label, customClass: 'wide'}">…</button>
 *   <button v-bs-tooltip title="Read from the attribute">…</button>
 *
 * Modifiers: a placement (`top`, `bottom`, `left`, `right`, `auto`), triggers (`hover`,
 * `focus`, `click`, `manual`) and `html`. The host element gets a `data-tooltip-status`
 * attribute (`show` / `shown` / `hide` / `hidden`).
 */
export const vBsTooltip = createTipDirective<TooltipValue>('Tooltip')
