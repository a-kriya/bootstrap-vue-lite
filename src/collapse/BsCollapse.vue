<script setup lang="ts">
import type {Collapse} from 'bootstrap'
import {ref, watch, onMounted, onBeforeUnmount} from 'vue'

import {bindEvents} from '../core/events'
import {useBootstrapInstance} from '../core/useBootstrap'

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    horizontal?: boolean
    tag?: string
    /**
     * Bootstrap's `parent` option: opening this collapse closes the other open collapses
     * under that element (accordion behaviour). Read once, when the collapse is created.
     */
    parent?: string | Element
  }>(),
  {
    modelValue: false,
    horizontal: false,
    tag: 'div',
    parent: undefined,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'show': [event: Event]
  'shown': [event: Event]
  'hide': [event: Event]
  'hidden': [event: Event]
}>()

const elRef = ref<HTMLElement | null>(null)

// Mirrors Bootstrap's `show` class, so that a class change coming from the parent does not
// remove it (Vue rewrites the whole class attribute). It follows `shown` and `hidden`, the
// points at which Bootstrap has finished swapping its own transition classes. A collapse
// whose model starts true is rendered open, without an opening animation.
const isShown = ref(props.modelValue)

// True between Bootstrap's `show`/`shown` and `hide`/`hidden` events. Used by
// the watcher to reject mid-transition changes.
const isTransitioning = ref(false)

const {instance} = useBootstrapInstance<Collapse>(elRef, 'Collapse', {
  toggle: false,
  ...(props.parent ? {parent: props.parent} : {}),
})

let unbind = () => {}

onMounted(() => {
  const el = elRef.value
  if (!el) return
  if (isShown.value) el.dataset.status = 'shown'
  unbind = bindEvents(el, 'collapse', ['show', 'shown', 'hide', 'hidden'] as const, (evt, e) => {
    el.dataset.status = evt
    if (evt === 'show' || evt === 'hide') isTransitioning.value = true
    if (evt === 'shown' || evt === 'hidden') {
      isTransitioning.value = false
      isShown.value = evt === 'shown'
    }
    emit(evt as 'show', e)
    if (evt === 'shown') emit('update:modelValue', true)
    if (evt === 'hidden') emit('update:modelValue', false)
  })
})

onBeforeUnmount(() => unbind())

// Mid-transition v-model changes are rejected to match Bootstrap's native
// behavior (clicks during a collapse animation are no-ops). To avoid a visible
// frame where the parent's v-model sits at the rejected value, we revert it
// synchronously via `flush: 'sync'` + an `emit('update:modelValue', oldVal)`.
// The `reverting` flag breaks the loop: the revert-emit re-triggers this same
// watcher, and that second invocation must be skipped.
let reverting = false
watch(
  () => props.modelValue,
  (val, oldVal) => {
    if (reverting) {
      reverting = false
      return
    }
    if (!instance.value) return
    if (isTransitioning.value) {
      reverting = true
      emit('update:modelValue', oldVal)
      return
    }
    if (val) instance.value.show()
    else instance.value.hide()
  },
  {flush: 'sync'}
)

const show = () => instance.value?.show()
const hide = () => instance.value?.hide()
const toggle = () => instance.value?.toggle()

defineExpose({show, hide, toggle, isTransitioning})
</script>

<template>
  <component
    :is="tag"
    ref="elRef"
    :class="['collapse', {'collapse-horizontal': horizontal, 'show': isShown}]"
    role="region"
  >
    <slot />
  </component>
</template>
