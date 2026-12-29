<script setup lang="ts">
import {onBeforeUnmount, onMounted, ref} from 'vue'

import {BsModal} from '../../src/modal/index'
import {vBsTooltip} from '../../src/tooltip/index'

const label = ref('Edit me while hovering')
const disabled = ref(false)
const showTarget = ref(true)
const showModal = ref(false)

// A title that keeps changing, to show that an open tooltip follows it without flicker.
const seconds = ref(0)
let timer: ReturnType<typeof setInterval>
onMounted(() => (timer = setInterval(() => seconds.value++, 1000)))
onBeforeUnmount(() => clearInterval(timer))

const html = '<strong>Bold</strong> and <em>emphasis</em>'
</script>

<template>
  <div class="vstack gap-5">
    <section>
      <h3 class="h5">Basic</h3>
      <p class="text-body-secondary small mb-3">
        <code>v-bs-tooltip="'text'"</code>. With no value, the element's
        <code>title</code> attribute is used.
      </p>
      <div class="d-flex gap-2 flex-wrap">
        <button id="tip-basic" v-bs-tooltip="'Saves the document'" class="btn btn-primary">
          Value
        </button>
        <button id="tip-attr" v-bs-tooltip class="btn btn-outline-primary" title="From the title">
          Title attribute
        </button>
      </div>
    </section>

    <section>
      <h3 class="h5">Placement and trigger modifiers</h3>
      <p class="text-body-secondary small mb-3">
        <code>.top</code> <code>.bottom</code> <code>.left</code> <code>.right</code>
        <code>.auto</code> and <code>.hover</code> <code>.focus</code> <code>.click</code>
        <code>.manual</code>.
      </p>
      <div class="d-flex gap-2 flex-wrap">
        <button v-bs-tooltip.top="'Top'" class="btn btn-outline-secondary">Top</button>
        <button v-bs-tooltip.right="'Right'" class="btn btn-outline-secondary">Right</button>
        <button v-bs-tooltip.bottom="'Bottom'" class="btn btn-outline-secondary">Bottom</button>
        <button v-bs-tooltip.left="'Left'" class="btn btn-outline-secondary">Left</button>
        <button id="tip-click" v-bs-tooltip.click="'Opened by click'" class="btn btn-outline-dark">
          Click
        </button>
      </div>
    </section>

    <section>
      <h3 class="h5">Lined up with an end</h3>
      <p class="text-body-secondary small mb-3">
        A side followed by <code>-start</code> or <code>-end</code>, as a modifier or as
        <code>placement</code>. Bootstrap itself only has the four sides.
      </p>
      <div class="d-flex gap-2 flex-wrap">
        <button
          id="tip-bottom-start"
          v-bs-tooltip.bottom-start="'Lined up with the start of the button'"
          class="btn btn-outline-secondary px-5"
        >
          Bottom start
        </button>
        <button
          id="tip-bottom-end"
          v-bs-tooltip.bottom-end="'Lined up with the end of the button'"
          class="btn btn-outline-secondary px-5"
        >
          Bottom end
        </button>
        <button
          id="tip-right-start"
          v-bs-tooltip="{title: 'Two lines,<br>from the top', html: true, placement: 'right-start'}"
          class="btn btn-outline-secondary py-4"
        >
          Right start
        </button>
      </div>
    </section>

    <section>
      <h3 class="h5">Interactive</h3>
      <p class="text-body-secondary small mb-3">
        With <code>.interactive</code> the tooltip stays open while the pointer is over it, so that
        its text can be selected.
      </p>
      <div class="d-flex gap-2 flex-wrap">
        <button
          id="tip-interactive"
          v-bs-tooltip.interactive="'Session 6f1d2c9a-41be, select me'"
          class="btn btn-outline-secondary"
        >
          Interactive
        </button>
        <button
          id="tip-interactive-click"
          v-bs-tooltip.click.interactive="'Opened and closed by click'"
          class="btn btn-outline-dark"
        >
          Interactive, by click
        </button>
      </div>
    </section>

    <section>
      <h3 class="h5">Options object and HTML</h3>
      <p class="text-body-secondary small mb-3">
        An object takes Bootstrap's own options, such as <code>customClass</code> and
        <code>delay</code>. With <code>.html</code> the title is sanitized by Bootstrap.
      </p>
      <div class="d-flex gap-2 flex-wrap">
        <button
          id="tip-options"
          v-bs-tooltip.bottom="{title: 'Wide and slow', customClass: 'tip-wide', delay: 300}"
          class="btn btn-outline-secondary"
        >
          Options
        </button>
        <button id="tip-html" v-bs-tooltip.html="html" class="btn btn-outline-secondary">
          HTML
        </button>
      </div>
    </section>

    <section class="border-top pt-4">
      <h3 class="h5">Reactive title</h3>
      <p class="text-body-secondary small mb-3">
        The title is reactive, also while the tooltip is showing.
      </p>
      <div class="d-flex gap-2 flex-wrap align-items-center">
        <input v-model="label" class="form-control w-auto" />
        <button id="tip-reactive" v-bs-tooltip="label" class="btn btn-outline-primary">
          Typed title
        </button>
        <button
          id="tip-ticking"
          v-bs-tooltip="`Open for ${seconds}s`"
          class="btn btn-outline-primary"
        >
          Ticking title
        </button>
        <button id="tip-bound" v-bs-tooltip :title="label" class="btn btn-outline-primary">
          Bound title attribute
        </button>
      </div>
    </section>

    <section>
      <h3 class="h5">Disabled and removed</h3>
      <p class="text-body-secondary small mb-3">
        <code>disabled</code> keeps the tooltip from showing. Removing the element disposes the
        tooltip, also while it is showing.
      </p>
      <div class="d-flex gap-3 flex-wrap align-items-center">
        <div class="form-check">
          <input id="tip-off" v-model="disabled" class="form-check-input" type="checkbox" />
          <label class="form-check-label" for="tip-off">Disabled</label>
        </div>
        <button
          id="tip-disabled"
          v-bs-tooltip="{title: 'Enabled', disabled}"
          class="btn btn-outline-secondary"
        >
          Hover me
        </button>
        <button
          v-if="showTarget"
          id="tip-removable"
          v-bs-tooltip.click="'Click again to remove me'"
          class="btn btn-outline-danger"
          @click="$event.detail > 1 && (showTarget = false)"
        >
          Double-click to remove
        </button>
        <button v-else class="btn btn-link" @click="showTarget = true">Restore</button>
      </div>
    </section>

    <section>
      <h3 class="h5">Inside a modal</h3>
      <p class="text-body-secondary small mb-3">
        Bootstrap hides the tooltip when its modal closes.
      </p>
      <button class="btn btn-outline-primary" @click="showModal = true">Open</button>
      <BsModal v-model="showModal" title="Tooltip in a modal">
        <button id="tip-in-modal" v-bs-tooltip="'Inside the modal'" class="btn btn-primary">
          Hover me
        </button>
      </BsModal>
    </section>
  </div>
</template>

<style>
.tip-wide {
  --bs-tooltip-max-width: 320px;
}
</style>
