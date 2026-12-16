<script setup lang="ts">
import type {Dropdown} from 'bootstrap'
import {ref, onMounted, onBeforeUnmount, cloneVNode, h, type ClassValue} from 'vue'

import {bindEvents} from '../core/events'
import {useBootstrapInstance} from '../core/useBootstrap'

const props = withDefaults(
  defineProps<{
    text?: string
    variant?: string
    direction?: 'down' | 'up' | 'start' | 'end'
    autoClose?: boolean | 'inside' | 'outside'
    dark?: boolean
    disabled?: boolean
    menuAlign?: 'start' | 'end'
    menuClass?: ClassValue
    /** Extra classes for the toggle, e.g. `btn-sm` or `nav-link`. */
    toggleClass?: ClassValue
    /** Bootstrap's `popperConfig` option. Read once, when the dropdown is created. */
    popperConfig?: object | ((defaultConfig: object) => object)
    /** Root element, e.g. `li` for a dropdown inside a nav. */
    tag?: string
  }>(),
  {
    text: 'Dropdown',
    variant: 'secondary',
    direction: 'down',
    autoClose: true,
    dark: false,
    disabled: false,
    menuAlign: 'start',
    menuClass: undefined,
    toggleClass: undefined,
    popperConfig: undefined,
    tag: 'div',
  }
)

const emit = defineEmits<{
  show: [event: Event]
  shown: [event: Event]
  hide: [event: Event]
  hidden: [event: Event]
}>()

// The `trigger` slot's first root must be a DOM element (button/a/div) — a
// component vnode would bind the ref to the component instance, not the DOM
// node, breaking `new Dropdown(el)`.
const slots = defineSlots<{
  trigger?(props: {isOpen: boolean}): any
  default?(): any
}>()

const triggerRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const bsOptions = ref({
  autoClose: props.autoClose,
  ...(props.popperConfig ? {popperConfig: props.popperConfig} : {}),
})

function setTriggerRef(el: unknown) {
  triggerRef.value = el as HTMLElement | null
}

const {instance} = useBootstrapInstance<Dropdown>(triggerRef, 'Dropdown', bsOptions)

let unbind = () => {}

onMounted(() => {
  const el = triggerRef.value
  if (!el) return
  unbind = bindEvents(el, 'dropdown', ['show', 'shown', 'hide', 'hidden'] as const, (evt, e) => {
    el.dataset.status = evt
    emit(evt as 'show', e)
    if (evt === 'shown') isOpen.value = true
    if (evt === 'hidden') isOpen.value = false
  })
})

onBeforeUnmount(() => unbind())

const show = () => instance.value?.show()
const hide = () => instance.value?.hide()
const toggle = () => instance.value?.toggle()
/** Repositions the menu, for when its content or the toggle's position has changed. */
const update = () => instance.value?.update()

defineExpose({show, hide, toggle, update})

function TriggerSlot() {
  const provided = slots.trigger?.({isOpen: isOpen.value})
  const base =
    provided?.[0] ??
    h('button', {class: `btn btn-${props.variant} dropdown-toggle`, type: 'button'}, props.text)
  return cloneVNode(
    base,
    {
      'ref': setTriggerRef,
      // Bootstrap marks the open dropdown with `show` on the toggle and the menu; both are
      // mirrored here so that a class change on re-render does not remove it.
      'class': [props.toggleClass, {show: isOpen.value}],
      'data-bs-toggle': 'dropdown',
      'aria-expanded': String(isOpen.value),
      ...(props.disabled ? {disabled: true} : {}),
    },
    true
  )
}
</script>

<template>
  <component :is="tag" :class="['dropdown', direction !== 'down' ? 'drop' + direction : '']">
    <TriggerSlot />

    <ul
      :class="['dropdown-menu', 'dropdown-menu-' + menuAlign, menuClass, {show: isOpen}]"
      :data-bs-theme="dark ? 'dark' : null"
    >
      <slot />
    </ul>
  </component>
</template>
