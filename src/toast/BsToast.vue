<script setup lang="ts">
import type {Toast} from 'bootstrap'
import {ref, computed, watch, nextTick, onMounted, onBeforeUnmount} from 'vue'

import {bindEvents} from '../core/events'
import {useBootstrapInstance} from '../core/useBootstrap'

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    title?: string
    delay?: number
    variant?: string
    simple?: boolean
    noCloseButton?: boolean
  }>(),
  {
    modelValue: false,
    title: '',
    delay: 5000,
    variant: '',
    simple: false,
    noCloseButton: false,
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
const bsOptions = ref({
  autohide: props.delay > 0,
  delay: props.delay,
})

const {instance} = useBootstrapInstance<Toast>(elRef, 'Toast', bsOptions)

const show = () => instance.value?.show()
const hide = () => instance.value?.hide()

watch(
  () => props.modelValue,
  async (value) => {
    await nextTick()
    if (value) show()
    else hide()
  }
)

let unbind = () => {}

onMounted(() => {
  const el = elRef.value
  if (!el) return
  unbind = bindEvents(el, 'toast', ['show', 'shown', 'hide', 'hidden'] as const, (evt, e) => {
    el.dataset.status = evt
    emit(evt as 'show', e)
    if (evt === 'shown') emit('update:modelValue', true)
    if (evt === 'hidden') emit('update:modelValue', false)
  })

  if (props.modelValue) show()
})

onBeforeUnmount(() => unbind())

defineExpose({show, hide})

const toastClasses = computed(() =>
  ['toast', props.variant ? 'text-bg-' + props.variant : ''].filter(Boolean)
)
</script>

<template>
  <div
    v-if="simple"
    ref="elRef"
    :class="toastClasses"
    role="alert"
    aria-live="assertive"
    aria-atomic="true"
  >
    <div class="d-flex">
      <div class="toast-body"><slot /></div>
      <button
        v-if="!noCloseButton"
        type="button"
        class="btn-close me-2 m-auto"
        aria-label="Close"
        data-bs-dismiss="toast"
      />
    </div>
  </div>

  <div
    v-else
    ref="elRef"
    :class="toastClasses"
    role="alert"
    aria-live="assertive"
    aria-atomic="true"
  >
    <div class="toast-header">
      <slot name="header">
        <strong class="me-auto">{{ title }}</strong>
      </slot>
      <button
        v-if="!noCloseButton"
        type="button"
        class="btn-close"
        aria-label="Close"
        data-bs-dismiss="toast"
      />
    </div>
    <div class="toast-body"><slot /></div>
  </div>
</template>
