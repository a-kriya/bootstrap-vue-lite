<script setup lang="ts">
import BsToast from './BsToast.vue'
import BsToastContainer from './BsToastContainer.vue'
import type {ToastEntry, ToastPosition} from './types'
import {useToast} from './useToast'

// Renders the `useToast()` queue. Mount one per app: the queue is shared, so a second
// toaster would show every toast twice.
withDefaults(
  defineProps<{
    position?: ToastPosition
  }>(),
  {
    position: 'top-end',
  }
)

defineSlots<{
  default?(props: {toast: ToastEntry; dismiss: () => void}): any
}>()

const {queue, dismiss, remove} = useToast()
</script>

<template>
  <BsToastContainer :position="position">
    <BsToast
      v-for="t in queue"
      :key="t.id"
      :model-value="t.show"
      :title="t.title"
      :variant="t.variant"
      :delay="t.delay ?? 5000"
      :simple="!t.title"
      :no-close-button="t.noCloseButton"
      @hidden="remove(t.id)"
    >
      <slot :toast="t" :dismiss="() => dismiss(t.id)">{{ t.body }}</slot>
    </BsToast>
  </BsToastContainer>
</template>
