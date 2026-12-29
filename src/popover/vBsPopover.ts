import {createTipDirective, type TipOptions} from '../core/createTipDirective'

export interface PopoverOptions extends TipOptions {
  content?: string | null
}

/** A string is the popover's content. */
export type PopoverValue = string | PopoverOptions | null | undefined

/**
 * Bootstrap popover as a directive.
 *
 *   <button v-bs-popover="'Body text'">…</button>
 *   <input v-bs-popover.focus.html="{title: 'Rules', content: rulesHtml}" />
 *
 * Modifiers: a placement (`top`, `bottom`, `left`, `right`, `auto`, or a side with `-start` /
 * `-end`, as in `bottom-end`), triggers (`hover`, `focus`, `click`, `manual`), `html`, and
 * `interactive` (the popover stays open while the pointer is over it). Bootstrap's defaults
 * apply otherwise: opened by click, placed to the right. The host element gets a
 * `data-popover-status` attribute (`show` / `shown` / `hide` / `hidden`).
 */
export const vBsPopover = createTipDirective<PopoverValue>('Popover')
