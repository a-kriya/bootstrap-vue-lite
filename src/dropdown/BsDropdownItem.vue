<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    href?: string
    active?: boolean
    disabled?: boolean
    header?: boolean
    divider?: boolean
  }>(),
  {
    active: false,
    disabled: false,
    header: false,
    divider: false,
  }
)

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

function handleClick(e: MouseEvent) {
  // A link with a real `href` navigates; a placeholder or a disabled item does not.
  if (props.disabled || props.href === '#') e.preventDefault()
  if (!props.disabled) emit('click', e)
}
</script>

<template>
  <li v-if="divider"><hr class="dropdown-divider" /></li>
  <li v-else-if="header">
    <h6 class="dropdown-header"><slot /></h6>
  </li>
  <li v-else>
    <a
      v-if="href !== undefined"
      :class="['dropdown-item', active && 'active', disabled && 'disabled']"
      :href="href"
      :aria-disabled="disabled ? 'true' : undefined"
      @click="handleClick"
    >
      <slot />
    </a>
    <button
      v-else
      type="button"
      :class="['dropdown-item', active && 'active']"
      :disabled="disabled"
      @click="handleClick"
    >
      <slot />
    </button>
  </li>
</template>
