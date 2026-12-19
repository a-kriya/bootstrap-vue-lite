import type {ClassValue} from 'vue'

export type OffcanvasPart = 'root' | 'header' | 'body'

export interface BsOffcanvasProps {
  modelValue?: boolean
  title?: string
  /** The edge the panel slides in from. */
  placement?: 'start' | 'end' | 'top' | 'bottom'
  /** Bootstrap's `backdrop` option. `false` shows no backdrop; `'static'` ignores clicks on it. */
  backdrop?: boolean | 'static'
  /** Bootstrap's `keyboard` option: close on Escape. */
  keyboard?: boolean
  /** Bootstrap's `scroll` option: let the page behind scroll while the panel is open. */
  scroll?: boolean
  noCloseButton?: boolean
  /** Render the slots only while the panel is open, so their content is created fresh each time. */
  lazy?: boolean
  teleportTo?: string
  classes?: Partial<Record<OffcanvasPart, ClassValue>>
}
