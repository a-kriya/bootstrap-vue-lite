<script setup lang="ts">
import {computed, ref} from 'vue'

import {vBsPopover} from '../../src/popover/index'

const password = ref('')

// Rebuilt on every keystroke, to show that an open popover follows its content.
const rules = computed(() => {
  const check = (ok: boolean, text: string) => `<li>${ok ? '✓' : '✗'} ${text}</li>`
  return (
    '<ul class="list-unstyled mb-0">' +
    check(password.value.length >= 8, 'At least 8 characters') +
    check(/\d/.test(password.value), 'A digit') +
    check(/[A-Z]/.test(password.value), 'An uppercase letter') +
    '</ul>'
  )
})
</script>

<template>
  <div class="vstack gap-5">
    <section>
      <h3 class="h5">Basic</h3>
      <p class="text-body-secondary small mb-3">
        <code>v-bs-popover="'content'"</code>. Bootstrap's defaults apply: opened by click, placed
        to the right.
      </p>
      <div class="d-flex gap-2 flex-wrap">
        <button id="pop-basic" v-bs-popover="'Some body text.'" class="btn btn-primary">
          Content only
        </button>
        <button
          id="pop-title"
          v-bs-popover.bottom="{title: 'Heads up', content: 'With a title, placed below.'}"
          class="btn btn-outline-primary"
        >
          Title and content
        </button>
      </div>
    </section>

    <section>
      <h3 class="h5">Triggers</h3>
      <p class="text-body-secondary small mb-3">
        <code>.hover</code> and <code>.focus</code> modifiers replace the click trigger.
      </p>
      <div class="d-flex gap-2 flex-wrap">
        <button
          id="pop-hover"
          v-bs-popover.hover.top="'Shown on hover'"
          class="btn btn-outline-secondary"
        >
          Hover
        </button>
        <button
          id="pop-focus"
          v-bs-popover.focus="'Shown while focused'"
          class="btn btn-outline-secondary"
        >
          Focus
        </button>
      </div>
    </section>

    <section class="border-top pt-4">
      <h3 class="h5">Live content</h3>
      <p class="text-body-secondary small mb-3">
        The content is reactive, also while the popover is open. With <code>.html</code> it is
        sanitized by Bootstrap.
      </p>
      <input
        id="pop-live"
        v-model="password"
        v-bs-popover.focus.html.bottom="{title: 'Password rules', content: rules}"
        class="form-control w-auto"
        type="text"
        placeholder="Type a password"
      />
    </section>
  </div>
</template>
