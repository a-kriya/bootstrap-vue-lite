import type {DirectiveBinding, ObjectDirective, VNode} from 'vue'

import {bindEvents} from './events'
import {createInstance, flushTransition, getInstance} from './instance'

export type TipSide = 'top' | 'bottom' | 'left' | 'right'
/** A side, optionally lined up with one end of the element (`bottom-end`), or `auto`. */
export type TipPlacement = 'auto' | TipSide | `${TipSide}-start` | `${TipSide}-end`
export type TipTrigger = 'hover' | 'focus' | 'click' | 'manual'
export type TipModifier = TipPlacement | TipTrigger | 'html' | 'interactive'

/**
 * Options shared by the tooltip and popover directives. The names and meanings are Bootstrap's
 * own, apart from `disabled`, `interactive` and the `-start` / `-end` placements.
 */
export interface TipOptions {
  /** Falls back to the element's `title` attribute when empty. */
  title?: string | null
  /**
   * Bootstrap's `top`, `bottom`, `left`, `right` and `auto`. A side can also take `-start` or
   * `-end` (`bottom-end`) to line the tip up with that end of the element instead of its
   * middle; that part is not Bootstrap's, and is handed to Popper.
   */
  placement?: TipPlacement
  /** One or more of `hover`, `focus`, `click`, separated by spaces, or `manual`. */
  trigger?: string
  /** Treat the title and content as HTML. Bootstrap sanitizes it against `allowList`. */
  html?: boolean
  customClass?: string
  delay?: number | {show: number; hide: number}
  offset?: [number, number] | string
  container?: string | Element | false
  boundary?: string | Element
  fallbackPlacements?: string[]
  animation?: boolean
  allowList?: Record<string, Array<string | RegExp>>
  sanitize?: boolean
  sanitizeFn?: ((html: string) => string) | null
  popperConfig?: object | ((defaultConfig: object) => object) | null
  /** Keeps the tip from showing. Not a Bootstrap option. */
  disabled?: boolean
  /**
   * Keeps the tip open while the pointer is over it, so that its text can be selected and its
   * links followed. Hiding then waits a moment, for the pointer to cross from the element to
   * the tip. Not a Bootstrap option.
   */
  interactive?: boolean
}

type TipKind = 'Tooltip' | 'Popover'

interface TipInstance {
  show(): void
  hide(): void
  enable(): void
  disable(): void
  dispose(): void
  setContent(content: Record<string, string>): void
}

interface TipState {
  title: string
  content: string
  disabled: boolean
  /**
   * Bootstrap's constructor options, plus `interactive`. A change to any of them re-creates
   * the instance.
   */
  options: Record<string, unknown>
  /** The content last handed to Bootstrap, to tell real changes from re-renders. */
  applied: string
  /** Hides the tip at once, also an interactive one that the pointer is over. */
  hide: () => void
  unbind: () => void
}

const SIDES = ['top', 'bottom', 'left', 'right'] as const
const PLACEMENTS: readonly TipPlacement[] = [
  'auto',
  ...SIDES,
  ...SIDES.flatMap((side) => [`${side}-start`, `${side}-end`] as const),
]
// Bootstrap's own default for `fallbackPlacements`.
const FALLBACK_SIDES = ['top', 'right', 'bottom', 'left'] as const
const TRIGGERS = ['hover', 'focus', 'click', 'manual'] as const
const STATUS_EVENTS = ['show', 'shown', 'hide', 'hidden'] as const

/**
 * How long, in milliseconds, an interactive tip waits before hiding: the time the pointer has
 * to get from the element to the tip, or back.
 */
const INTERACTIVE_GRACE = 100

const isRTL = () => document.documentElement.dir === 'rtl'

/**
 * Bootstrap only knows the four sides (and mirrors `left` / `right` in RTL). For a placement
 * with `-start` or `-end`, this returns options that give Bootstrap the side and have Popper
 * do the alignment; other options are returned as they are.
 */
function withAlignment(options: Record<string, unknown>): Record<string, unknown> {
  const {placement, popperConfig} = options
  const match = typeof placement === 'string' ? /^(\w+)-(start|end)$/.exec(placement) : null
  if (!match) return options
  const side = match[1] as TipSide
  const align = match[2] as 'start' | 'end'

  // Popper's sides and ends are physical: `start` is the left or the top one.
  const aligned = () => {
    if (!isRTL()) return `${side}-${align}`
    if (side === 'top' || side === 'bottom') return `${side}-${align === 'start' ? 'end' : 'start'}`
    return `${side === 'left' ? 'right' : 'left'}-${align}`
  }

  return {
    ...options,
    placement: side,
    // Keep the alignment when the tip has to flip to another side.
    fallbackPlacements: options.fallbackPlacements ?? FALLBACK_SIDES.map((s) => `${s}-${align}`),
    popperConfig: (defaults: object) => {
      const config = {...defaults, placement: aligned()}
      return typeof popperConfig === 'function'
        ? popperConfig(config)
        : {...config, ...(popperConfig as object | null | undefined)}
    },
  }
}

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && Object.getPrototypeOf(v) === Object.prototype

// Structural equality for option values, so that an options object written inline in a
// template does not count as changed on every render. Functions and elements compare by
// identity.
function isEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => isEqual(v, b[i]))
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const keys = Object.keys(a)
    return keys.length === Object.keys(b).length && keys.every((k) => isEqual(a[k], b[k]))
  }
  return false
}

/**
 * Builds the directive for Bootstrap's Tooltip or Popover (which extends Tooltip).
 *
 * A directive has no component scope to hang lifecycle hooks on, so per-element state lives
 * in a WeakMap; the Bootstrap instance itself is kept by Bootstrap, keyed by the element.
 */
export function createTipDirective<V>(kind: TipKind): ObjectDirective<HTMLElement, V, TipModifier> {
  const name = kind.toLowerCase()
  const statusKey = `${name}Status`
  const states = new WeakMap<HTMLElement, TipState>()

  function parse(binding: DirectiveBinding<V, TipModifier>) {
    const {value, modifiers} = binding
    const given: TipOptions & {content?: string | null} =
      value == null
        ? {}
        : typeof value === 'object'
          ? value
          : kind === 'Popover'
            ? {content: String(value)}
            : {title: String(value)}
    const {title, content, disabled, ...rest} = given

    // Value object first, then modifiers, then Bootstrap's defaults.
    const options: Record<string, unknown> = {}
    const placement = PLACEMENTS.find((p) => modifiers[p])
    if (placement) options.placement = placement
    const triggers = TRIGGERS.filter((t) => modifiers[t])
    if (triggers.length) options.trigger = triggers.join(' ')
    if (modifiers.html) options.html = true
    if (modifiers.interactive) options.interactive = true
    for (const [key, v] of Object.entries(rest)) {
      if (v !== undefined) options[key] = v
    }

    return {title: title ?? '', content: content ?? '', disabled: !!disabled, options}
  }

  // The tip element of a tip that is showing, or still fading out.
  function tipOf(el: HTMLElement) {
    const id = el.getAttribute('aria-describedby')
    const tip = id ? document.getElementById(id) : null
    return tip?.classList.contains(name) ? tip : null
  }

  function contentOf(el: HTMLElement, state: TipState): Record<string, string> {
    const title = state.title || el.getAttribute('data-bs-original-title') || ''
    return kind === 'Popover'
      ? {'.popover-header': title, '.popover-body': state.content}
      : {'.tooltip-inner': title}
  }

  // Bootstrap moves the `title` attribute to `data-bs-original-title` when the instance is
  // created, so that the browser's own tooltip does not show as well. Vue writes a bound
  // `title` again whenever its value changes; this moves it back out of the way.
  function adoptTitle(el: HTMLElement, vnode: VNode) {
    if (vnode.props && 'title' in vnode.props) {
      const title = vnode.props.title
      if (title) el.setAttribute('data-bs-original-title', String(title))
      else el.removeAttribute('data-bs-original-title')
    }
    el.removeAttribute('title')
  }

  /**
   * Makes the tip of `el` stay open while the pointer is over it. Bootstrap hides a tip as
   * soon as the pointer leaves the element, so every hide it starts is put off for a moment,
   * and dropped if the pointer has reached the tip, or is back on the element, by then.
   */
  function keepOpenWhileHovered(el: HTMLElement) {
    let tip: HTMLElement | null = null
    let overTip = false
    let hiding = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const hide = () => {
      clearTimeout(timer)
      hiding = true
      getInstance<TipInstance>(el, kind)?.hide()
      hiding = false
    }
    const hideSoon = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (!overTip) hide()
      }, INTERACTIVE_GRACE)
    }
    const cancel = () => clearTimeout(timer)
    const onTipEnter = () => {
      overTip = true
      cancel()
    }
    const onTipLeave = () => {
      overTip = false
      hideSoon()
    }
    const unwatch = () => {
      tip?.removeEventListener('mouseenter', onTipEnter)
      tip?.removeEventListener('mouseleave', onTipLeave)
      tip = null
      overTip = false
    }

    // Back on the element (or focused again): Bootstrap keeps the tip, and so must we.
    el.addEventListener('mouseenter', cancel)
    el.addEventListener('focusin', cancel)

    return {
      hide,
      /** Called for each tip element Bootstrap adds to the page. */
      watch() {
        unwatch()
        tip = tipOf(el)
        tip?.addEventListener('mouseenter', onTipEnter)
        tip?.addEventListener('mouseleave', onTipLeave)
      },
      /** Puts off a hide that Bootstrap is starting. False for the one this asked for. */
      putOff(e: Event) {
        if (hiding) return false
        e.preventDefault()
        hideSoon()
        return true
      },
      stop() {
        cancel()
        unwatch()
        el.removeEventListener('mouseenter', cancel)
        el.removeEventListener('focusin', cancel)
      },
    }
  }

  function create(el: HTMLElement, state: TipState) {
    const {interactive, ...options} = state.options
    const instance = createInstance<TipInstance>(el, kind, {
      ...withAlignment(options),
      // Read by Bootstrap each time the tip is about to show.
      title: () => state.title,
      ...(kind === 'Popover' ? {content: () => state.content} : {}),
    })
    if (state.disabled) instance.disable()
    state.applied = JSON.stringify(contentOf(el, state))

    const hover = interactive ? keepOpenWhileHovered(el) : null
    const unbindStatus = bindEvents(el, name, STATUS_EVENTS, (event, e) => {
      // A hide that was put off has not started: the status stays as it is.
      if (event === 'hide' && hover?.putOff(e)) return
      el.dataset[statusKey] = event
    })
    const unbindInserted = hover ? bindEvents(el, name, ['inserted'] as const, hover.watch) : null
    state.hide = hover ? hover.hide : () => getInstance<TipInstance>(el, kind)?.hide()
    state.unbind = () => {
      unbindStatus()
      unbindInserted?.()
      hover?.stop()
    }
  }

  function destroy(el: HTMLElement, state: TipState) {
    state.unbind()
    const instance = getInstance<TipInstance>(el, kind)
    if (!instance) return
    const tip = tipOf(el)
    if (tip) {
      // Bootstrap nulls the instance's fields on dispose, so a show or hide still waiting on
      // the tip's transition would throw afterwards. Finish any pending show, hide the tip,
      // and finish that too.
      flushTransition(tip)
      instance.hide()
      flushTransition(tip)
    }
    instance.dispose()
  }

  function applyContent(el: HTMLElement, state: TipState, instance: TipInstance) {
    const content = contentOf(el, state)
    const signature = JSON.stringify(content)
    if (signature === state.applied) return
    state.applied = signature

    const isShowing = !!tipOf(el)?.classList.contains('show')
    const isEmpty = Object.values(content).every((text) => !text)
    if (isShowing && isEmpty) state.hide()

    // Once used, the content given to setContent() takes precedence over the options, so it
    // is called on every change. For a tip that is showing, Bootstrap swaps in a new tip
    // element.
    instance.setContent(content)

    if (isShowing && !isEmpty) {
      // Skip the fade-in on the replacement, which would otherwise flicker on each change.
      const tip = tipOf(el)
      if (tip) {
        tip.style.transition = 'none'
        void tip.offsetWidth
        tip.style.transition = ''
      }
    }
  }

  return {
    // Not `created`: Bootstrap looks up the element's ancestors (a surrounding modal).
    mounted(el, binding) {
      const state: TipState = {...parse(binding), applied: '', hide: () => {}, unbind: () => {}}
      states.set(el, state)
      create(el, state)
    },

    // Runs on every re-render of the host component, so each step first checks for a change.
    updated(el, binding, vnode) {
      const state = states.get(el)
      if (!state) return
      const next = parse(binding)
      adoptTitle(el, vnode)

      if (!isEqual(state.options, next.options)) {
        const wasShowing = !!tipOf(el)?.classList.contains('show')
        destroy(el, state)
        Object.assign(state, next)
        create(el, state)
        if (wasShowing) getInstance<TipInstance>(el, kind)?.show()
        return
      }

      const instance = getInstance<TipInstance>(el, kind)
      if (!instance) return

      state.title = next.title
      state.content = next.content
      if (state.disabled !== next.disabled) {
        state.disabled = next.disabled
        if (next.disabled) {
          state.hide()
          instance.disable()
        } else {
          instance.enable()
        }
      }
      applyContent(el, state, instance)
    },

    beforeUnmount(el) {
      const state = states.get(el)
      if (!state) return
      destroy(el, state)
      states.delete(el)
    },
  }
}
