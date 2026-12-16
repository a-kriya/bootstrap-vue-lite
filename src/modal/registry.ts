export interface ModalControls {
  show(): void
  hide(): void
}

// Each mounted BsModal registers its own show/hide here, keyed by its `.modal` element, so
// that `useModal().show(id)` goes through the component (which prepares lazy content first)
// instead of calling Bootstrap directly.
export const modalControls = new WeakMap<Element, ModalControls>()
