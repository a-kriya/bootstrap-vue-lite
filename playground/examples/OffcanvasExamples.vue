<script setup lang="ts">
import {ref} from 'vue'

import {BsOffcanvas} from '../../src/offcanvas/index'
import type {BsOffcanvasProps} from '../../src/offcanvas/index'

const placements = ['start', 'end', 'top', 'bottom'] as const

const showBasic = ref(false)
const placement = ref<NonNullable<BsOffcanvasProps['placement']>>('end')
const showLazy = ref(false)
const showScroll = ref(false)
const showGuarded = ref(false)
const allowClose = ref(false)

function guard(event: Event) {
  if (!allowClose.value) event.preventDefault()
}
</script>

<template>
  <div class="vstack gap-5">
    <section>
      <h3 class="h5">Basic v-model</h3>
      <p class="text-body-secondary small mb-3">
        The panel slides in from the edge named by <code>placement</code>, which can change while it
        is open. <code>v-model</code>: <code>{{ showBasic }}</code>
      </p>
      <div class="d-flex flex-wrap align-items-center gap-2">
        <button class="btn btn-outline-primary" @click="showBasic = true">Open</button>
        <label class="visually-hidden" for="offcanvas-placement">Placement</label>
        <select id="offcanvas-placement" v-model="placement" class="form-select w-auto">
          <option v-for="p in placements" :key="p" :value="p">{{ p }}</option>
        </select>
      </div>
      <BsOffcanvas id="basic-offcanvas" v-model="showBasic" title="Basic" :placement="placement">
        <p>Close it with the button, the Escape key or a click on the backdrop.</p>
        <div class="btn-group" role="group" aria-label="Placement">
          <button
            v-for="p in placements"
            :key="p"
            type="button"
            class="btn btn-outline-secondary"
            :class="{active: placement === p}"
            @click="placement = p"
          >
            {{ p }}
          </button>
        </div>
      </BsOffcanvas>
    </section>

    <section>
      <h3 class="h5">Lazy content and a header slot</h3>
      <p class="text-body-secondary small mb-3">
        With <code>lazy</code>, the slots are rendered only while the panel is open, so their state
        starts fresh every time. The <code>header</code> slot replaces the title.
      </p>
      <button class="btn btn-outline-primary" @click="showLazy = true">Open</button>
      <BsOffcanvas id="lazy-offcanvas" v-model="showLazy" placement="end" lazy>
        <template #header="{hide}">
          <button type="button" class="btn btn-sm btn-outline-secondary" @click="hide">Back</button>
        </template>
        <input class="form-control" placeholder="Type, close and reopen: this is empty again" />
      </BsOffcanvas>
    </section>

    <section>
      <h3 class="h5">Page stays usable</h3>
      <p class="text-body-secondary small mb-3">
        <code>scroll</code> with <code>:backdrop="false"</code> leaves the page scrollable and
        clickable beside the panel.
      </p>
      <button class="btn btn-outline-primary" @click="showScroll = !showScroll">Toggle</button>
      <BsOffcanvas
        id="scroll-offcanvas"
        v-model="showScroll"
        title="Beside the page"
        placement="end"
        scroll
        :backdrop="false"
      >
        <p class="mb-0">The page behind this panel still scrolls.</p>
      </BsOffcanvas>
    </section>

    <section>
      <h3 class="h5">Cancelling <code>hide</code></h3>
      <p class="text-body-secondary small mb-3">
        A <code>@hide</code> listener can call <code>preventDefault()</code>. The panel stays open
        and <code>v-model</code> stays <code>true</code>:
        <code>{{ showGuarded }}</code>
      </p>
      <button class="btn btn-outline-primary" @click="showGuarded = true">Open</button>
      <BsOffcanvas
        id="guarded-offcanvas"
        v-model="showGuarded"
        title="Guarded"
        placement="bottom"
        @hide="guard"
        @hidden="allowClose = false"
      >
        <div class="form-check">
          <input id="allow-close" v-model="allowClose" class="form-check-input" type="checkbox" />
          <label class="form-check-label" for="allow-close">Allow this panel to close</label>
        </div>
      </BsOffcanvas>
    </section>
  </div>
</template>
