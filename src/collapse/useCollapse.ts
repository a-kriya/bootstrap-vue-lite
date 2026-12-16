import {Collapse} from 'bootstrap'

function instance(id: string) {
  const el = document.getElementById(id)
  return el ? Collapse.getInstance(el) : null
}

/**
 * Programmatic collapse API, for a trigger that does not own the collapse's state.
 *
 * Usage:
 *   const collapse = useCollapse()
 *   collapse.toggle('details')   // toggles <BsCollapse id="details">, wherever it is rendered
 */
export function useCollapse() {
  /** Toggles the collapse whose element has the given `id`. */
  const toggle = (id: string) => {
    instance(id)?.toggle()
  }

  /** Opens the collapse whose element has the given `id`. */
  const show = (id: string) => {
    instance(id)?.show()
  }

  /** Closes the collapse whose element has the given `id`. */
  const hide = (id: string) => {
    instance(id)?.hide()
  }

  return {toggle, show, hide}
}
