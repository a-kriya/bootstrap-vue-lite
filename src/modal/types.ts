import type {ClassValue, VNode, VNodeChild} from 'vue'

export type ModalPart = 'root' | 'dialog' | 'content' | 'header' | 'body' | 'footer'

export interface BsModalProps {
  modelValue?: boolean
  title?: string
  size?: '' | 'sm' | 'lg' | 'xl'
  /** Bootstrap's `backdrop` option. `false` shows no backdrop; `'static'` ignores clicks on it. */
  backdrop?: boolean | 'static'
  /** Shorthand for `backdrop="static"`. */
  staticBackdrop?: boolean
  /** Bootstrap's `keyboard` option: close on Escape. */
  keyboard?: boolean
  /** Bootstrap's `focus` option: move focus into the modal when it opens. */
  focus?: boolean
  centered?: boolean
  scrollable?: boolean
  fullscreen?: boolean | string
  noCloseButton?: boolean
  /** Open and close without the fade transition. Read once, when the modal is created. */
  noFade?: boolean
  /** Render the slots only while the modal is open, so their content is created fresh each time. */
  lazy?: boolean
  teleportTo?: string
  classes?: Partial<Record<ModalPart, ClassValue>>
}

export interface ConfirmOptions extends Pick<
  BsModalProps,
  | 'title'
  | 'size'
  | 'centered'
  | 'scrollable'
  | 'backdrop'
  | 'staticBackdrop'
  | 'keyboard'
  | 'noFade'
  | 'noCloseButton'
  | 'classes'
> {
  /** A string is rendered as text. Pass a VNode or a render function for rich content. */
  body?: string | VNode | (() => VNodeChild)
  confirmText?: string
  cancelText?: string
  confirmVariant?: string
  cancelVariant?: string
}

export type AlertOptions = Omit<ConfirmOptions, 'cancelText' | 'cancelVariant'>

export type ConfirmResult = 'confirm' | 'cancel'
