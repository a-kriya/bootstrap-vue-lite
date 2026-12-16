<script setup lang="ts">
import {Modal} from 'bootstrap'
import {ref, computed, watch, nextTick, onMounted, useId} from 'vue'

import {bindEvents} from '../core/events'
import {flushTransition} from '../core/instance'
import {useBootstrapInstance} from '../core/useBootstrap'
import {modalControls} from './registry'
import type {BsModalProps} from './types'

// The root is a <Teleport>, so attributes are forwarded to `.modal` explicitly.
defineOptions({inheritAttrs: false})

const props = withDefaults(defineProps<BsModalProps>(), {
  modelValue: false,
  title: '',
  size: '',
  backdrop: true,
  staticBackdrop: false,
  keyboard: true,
  focus: true,
  centered: false,
  scrollable: false,
  fullscreen: false,
  noCloseButton: false,
  noFade: false,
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
  footer?(props: {hide: () => void}): any
}>()

type Phase = 'show' | 'shown' | 'hide' | 'hidden'

const titleId = useId()
const elRef = ref<HTMLElement | null>(null)

// Mirrors Bootstrap's `show` class, so that a class change coming from the parent does not
// remove it (Vue rewrites the whole class attribute).
const isOpen = ref(false)
// With `lazy`, the slots exist only from the request to open until the modal is hidden.
const active = ref(false)

let phase: Phase | undefined
// Bootstrap ignores show() while the modal is closing and hide() while it is opening. A
// request made at such a moment is kept here and applied when the transition has ended.
let pending: 'show' | 'hide' | undefined
let unbind = () => {}

// Bootstrap handles one modal at a time: one opened over another fights it for the focus,
// and leaves it without its focus trap afterwards. So while this modal is open, the ones
// under it are made inert and their focus traps are switched off; when it closes, they get
// both back, and the focus returns to where it was.
let covered: HTMLElement[] = []
let focusedBefore: Element | null = null

// Bootstrap has no public way to pause a modal's focus trap. If this internal goes away,
// the modals underneath are still inert; only their Tab trapping is no longer restored.
const focusTrap = (el: HTMLElement) =>
  (Modal.getInstance(el) as {_focustrap?: {activate(): void; deactivate(): void}} | null)
    ?._focustrap

function cover(el: HTMLElement) {
  focusedBefore = document.activeElement
  covered = Array.from(document.querySelectorAll<HTMLElement>('.modal.show')).filter(
    (other) => other !== el && !other.inert
  )
  for (const other of covered) {
    focusTrap(other)?.deactivate()
    other.inert = true
  }
}

function uncover() {
  for (const other of covered) {
    other.inert = false
    focusTrap(other)?.activate()
  }
  covered = []
  if (focusedBefore instanceof HTMLElement && focusedBefore.isConnected) focusedBefore.focus()
  focusedBefore = null
}

const {instance} = useBootstrapInstance<Modal>(
  elRef,
  'Modal',
  {
    backdrop: props.staticBackdrop ? 'static' : props.backdrop,
    keyboard: props.keyboard,
    focus: props.focus,
  },
  {dispose: teardown}
)

async function show() {
  if (phase === 'hide') {
    pending = 'show'
    return
  }
  pending = undefined
  if (props.lazy && !active.value) {
    // Render the content before Bootstrap shows the modal, so that it is there for `shown`.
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
    'modal',
    ['show', 'shown', 'hide', 'hidden', 'hidePrevented'] as const,
    (evt, e) => {
      if (evt === 'hidePrevented') {
        el.dataset.status = 'hide-prevented'
        emit('hide-prevented', e)
        return
      }

      // `shown` and `hidden` cannot be cancelled, so the phase is known before listeners
      // run; one of them may unmount this modal, and teardown has to see where it stands.
      if (evt === 'shown' || evt === 'hidden') phase = evt

      emit(evt as 'show', e)

      if (e.defaultPrevented) {
        // A listener cancelled the change, so the modal stays as it was. Bring v-model back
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
        cover(el)
      } else if (evt === 'shown') {
        isOpen.value = true
        if (pending === 'hide') hide()
        else emit('update:modelValue', true)
      } else if (evt === 'hide') {
        isOpen.value = false
      } else {
        // Bootstrap assumes one modal at a time and has just unlocked the page. Keep it
        // marked as locked while a modal underneath this one is still open.
        if (document.querySelector('.modal.show')) document.body.classList.add('modal-open')
        uncover()
        if (pending === 'show') {
          show()
        } else {
          active.value = false
          emit('update:modelValue', false)
        }
      }
    }
  )

  modalControls.set(el, {show, hide})

  if (props.modelValue) show()
})

// Disposing an open modal would skip Bootstrap's own cleanup (backdrop, scroll lock on
// <body>), so an open modal is closed first and disposed once it reports `hidden`.
function teardown(modal: Modal, el: HTMLElement) {
  unbind()
  modalControls.delete(el)
  uncover()

  const once = (event: string, fn: () => void) => {
    const listener = (e: Event) => {
      if (e.target !== el) return
      el.removeEventListener(event, listener)
      fn()
    }
    el.addEventListener(event, listener)
  }

  if (!phase || phase === 'hidden') {
    modal.dispose()
    return
  }

  once('hidden.bs.modal', () => modal.dispose())
  if (phase === 'show') {
    // Still opening: Bootstrap ignores hide() until it has finished.
    once('shown.bs.modal', () => modal.hide())
    flushTransition(el.querySelector('.modal-dialog'))
  } else if (phase === 'shown') {
    modal.hide()
  }
}

const dialogClasses = computed(() =>
  [
    'modal-dialog',
    props.size ? `modal-${props.size}` : '',
    props.centered ? 'modal-dialog-centered' : '',
    props.scrollable ? 'modal-dialog-scrollable' : '',
    props.fullscreen === true
      ? 'modal-fullscreen'
      : typeof props.fullscreen === 'string'
        ? `modal-fullscreen-${props.fullscreen}-down`
        : '',
  ].filter(Boolean)
)

defineExpose({show, hide, toggle})
</script>

<template>
  <Teleport :to="teleportTo">
    <!-- `role`, `aria-modal` and `aria-hidden` are managed by Bootstrap as the modal opens and closes. -->
    <div
      v-bind="$attrs"
      ref="elRef"
      :class="['modal', {fade: !noFade, show: isOpen}, classes.root]"
      tabindex="-1"
      aria-hidden="true"
      :aria-labelledby="title && !$slots.header ? titleId : undefined"
    >
      <div :class="[dialogClasses, classes.dialog]">
        <div v-if="!lazy || active" :class="['modal-content', classes.content]">
          <div
            v-if="title || $slots.header || !noCloseButton"
            :class="['modal-header', classes.header]"
          >
            <slot name="header" :hide="hide">
              <h5 :id="titleId" class="modal-title">{{ title }}</h5>
            </slot>
            <button
              v-if="!noCloseButton"
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            />
          </div>
          <div :class="['modal-body', classes.body]">
            <slot :hide="hide" />
          </div>
          <div v-if="$slots.footer" :class="['modal-footer', classes.footer]">
            <slot name="footer" :hide="hide" />
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
