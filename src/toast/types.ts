export type ToastPosition =
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'middle-start'
  | 'middle-center'
  | 'middle-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end'

export interface ToastOptions {
  title?: string
  body: string
  variant?: string
  /** Milliseconds before the toast hides itself; `0` keeps it until it is dismissed. Default 5000. */
  delay?: number
  noCloseButton?: boolean
}

export interface ToastEntry extends ToastOptions {
  id: number
  /** `false` once the toast has been asked to hide and is on its way out. */
  show: boolean
}
