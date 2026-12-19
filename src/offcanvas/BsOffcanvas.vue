<script setup lang="ts">
import type {Offcanvas} from 'bootstrap'
import {ref, watch, nextTick, onMounted, useId} from 'vue'

import {bindEvents} from '../core/events'
import {flushTransition} from '../core/instance'
import {useBootstrapInstance} from '../core/useBootstrap'
import type {BsOffcanvasProps} from './types'

// The root is a <Teleport>, so attributes are forwarded to `.offcanvas` explicitly.
defineOptions({inheritAttrs: false})

const props = withDefaults(defineProps<BsOffcanvasProps>(), {
  modelValue: false,
  title: '',
  placement: 'start',
  backdrop: true,
  keyboard: true,
  scroll: false,
  noCloseButton: false,
  lazy: false,
  teleportTo: 'body',
  classes: () => ({}),
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'show': [event: Event]
  'shown': [event: Event]
  'hide': [event: Event]
  'hidden': [event: Event]
  'hide-prevented': [event: Event]
}>()

defineSlots<{
  header?(props: {hide: () => void}): any
  default?(props: {hide: () => void}): any
}>()

type Phase = 'show' | 'shown' | 'hide' | 'hidden'

const titleId = useId()
const elRef = ref<HTMLElement | null>(null)

// Mirrors Bootstrap's `show` class, so that a class change coming from the parent (a new
// `placement`, say) does not remove it (Vue rewrites the whole class attribute). Bootstrap
// keeps the class until the panel has slid out, so it follows `shown` and `hidden`.
const isOpen = ref(false)
// With `lazy`, the slots exist only from the request to open until the panel is hidden.
const active = ref(false)

let phase: Phase | undefined
// A show() while the panel is closing, or a hide() while it is opening, would leave
// Bootstrap's transition classes in a mixed state. A request made at such a moment is kept
// here and applied when the transition has ended.
let pending: 'show' | 'hide' | undefined
let unbind = () => {}

const {instance} = useBootstrapInstance<Offcanvas>(
  elRef,
  'Offcanvas',
  {backdrop: props.backdrop, keyboard: props.keyboard, scroll: props.scroll},
  {dispose: teardown}
)

async function show() {
  if (phase === 'hide') {
    pending = 'show'
    return
  }
  pending = undefined
  if (props.lazy && !active.value) {
    // Render the content before Bootstrap shows the panel, so that it is there for `shown`.
    active.value = true
    await nextTick()
  }
  instance.value?.show()
}

function hide() {
  if (phase === 'show') {
    pending = 'hide'
    return
  }
  pending = undefined
  instance.value?.hide()
}

const toggle = () => (phase === 'show' || phase === 'shown' ? hide() : show())

// v-model → Bootstrap
watch(
  () => props.modelValue,
  (value) =>
    nextTick(() => {
      if (props.modelValue !== value) return
      if (value) show()
      else hide()
    })
)

onMounted(() => {
  const el = elRef.value
  if (!el) return

  // Bootstrap events → v-model
  unbind = bindEvents(
    el,
    'offcanvas',
    ['show', 'shown', 'hide', 'hidden', 'hidePrevented'] as const,
    (evt, e) => {
      if (evt === 'hidePrevented') {
        el.dataset.status = 'hide-prevented'
        emit('hide-prevented', e)
        return
      }

      // `shown` and `hidden` cannot be cancelled, so the phase is known before listeners
      // run; one of them may unmount this panel, and teardown has to see where it stands.
      if (evt === 'shown' || evt === 'hidden') phase = evt

      emit(evt as 'show', e)

      if (e.defaultPrevented) {
        // A listener cancelled the change, so the panel stays as it was. Bring v-model back
        // in line if it asked for the change.
        if (evt === 'show') {
          active.value = false
          if (props.modelValue) emit('update:modelValue', false)
        } else if (!props.modelValue) {
          emit('update:modelValue', true)
        }
        return
      }

      phase = evt
      el.dataset.status = evt

      if (evt === 'show') {
        active.value = true
      } else if (evt === 'shown') {
        isOpen.value = true
        if (pending === 'hide') hide()
        else emit('update:modelValue', true)
      } else if (evt === 'hidden') {
        isOpen.value = false
        if (pending === 'show') {
          show()
        } else {
          active.value = false
          emit('update:modelValue', false)
        }
      }
    }
  )

  if (props.modelValue) show()
})

// Disposing an open panel would skip Bootstrap's own cleanup (backdrop, scroll lock on
// <body>), so an open panel is closed first and disposed once it reports `hidden`.
function teardown(offcanvas: Offcanvas, el: HTMLElement) {
  unbind()

  const once = (event: string, fn: () => void) => {
    const listener = (e: Event) => {
      if (e.target !== el) return
      el.removeEventListener(event, listener)
      fn()
    }
    el.addEventListener(event, listener)
  }

  if (!phase || phase === 'hidden') {
    offcanvas.dispose()
    return
  }

  once('hidden.bs.offcanvas', () => offcanvas.dispose())
  if (phase === 'show') {
    // Still opening: finish that at once, then close.
    once('shown.bs.offcanvas', () => offcanvas.hide())
    flushTransition(el)
  } else if (phase === 'shown') {
    offcanvas.hide()
  }
}

defineExpose({show, hide, toggle})
</script>

<template>
  <Teleport :to="teleportTo">
    <!-- `role`, `aria-modal` and `visibility` are managed by Bootstrap as the panel opens and closes. -->
    <div
      v-bind="$attrs"
      ref="elRef"
      :class="['offcanvas', `offcanvas-${placement}`, {show: isOpen}, classes.root]"
      tabindex="-1"
      :aria-labelledby="title && !$slots.header ? titleId : undefined"
    >
      <template v-if="!lazy || active">
        <div
          v-if="title || $slots.header || !noCloseButton"
          :class="['offcanvas-header', classes.header]"
        >
          <slot name="header" :hide="hide">
            <h5 :id="titleId" class="offcanvas-title">{{ title }}</h5>
          </slot>
          <button
            v-if="!noCloseButton"
            type="button"
            class="btn-close"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          />
        </div>
        <div :class="['offcanvas-body', classes.body]">
          <slot :hide="hide" />
        </div>
      </template>
    </div>
  </Teleport>
</template>
