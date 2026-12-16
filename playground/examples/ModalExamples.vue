<script setup lang="ts">
import {h, ref} from 'vue'

import {BsModal} from '../../src/modal/index'
import {useModal} from '../../src/modal/useModal'
import {useToast} from '../../src/toast/useToast'

const toast = useToast()
const modal = useModal()

const showBasic = ref(false)
const showCentered = ref(false)
const showScrollable = ref(false)
const showStatic = ref(false)
const showFullscreen = ref(false)
const showPlain = ref(false)
const showLazy = ref(false)
const showGuarded = ref(false)
const showEditor = ref(false)
const allowClose = ref(false)

function handleBasicSave() {
  showBasic.value = false
  toast.success('Saved')
}

function onGuardedHide(e: Event) {
  if (!allowClose.value) e.preventDefault()
}

async function handleConfirmDelete() {
  const result = await modal.confirm({
    title: 'Delete item?',
    body: () => h('p', ['This action ', h('strong', 'cannot'), ' be undone.']),
    centered: true,
    confirmVariant: 'danger',
    confirmText: 'Delete',
  })
  if (result === 'confirm') toast.error('Item deleted.')
  else toast.info('Cancelled.')
}

async function handleDiscard() {
  const result = await modal.confirm({body: 'Discard your changes?', confirmText: 'Discard'})
  if (result === 'confirm') showEditor.value = false
}

async function handleAlert() {
  await modal.alert({title: 'Export finished', body: 'A string body is shown as <text>.'})
  toast.info('Alert closed.')
}
</script>

<template>
  <div class="vstack gap-5">
    <section>
      <h3 class="h5">Basic v-model</h3>
      <p class="text-body-secondary small mb-3">
        <code>v-model</code> syncs with Bootstrap's show/hide events.
      </p>
      <button class="btn btn-primary" @click="showBasic = true">Open</button>
      <BsModal v-model="showBasic" title="Settings">
        <p>Closing the modal (backdrop, X, or ESC) automatically syncs the ref back to false.</p>
        <template #footer>
          <button class="btn btn-secondary" @click="showBasic = false">Cancel</button>
          <button class="btn btn-primary" @click="handleBasicSave">Save</button>
        </template>
      </BsModal>
    </section>

    <section>
      <h3 class="h5">Centered + large</h3>
      <p class="text-body-secondary small mb-3"><code>centered</code> + <code>size="lg"</code>.</p>
      <button class="btn btn-outline-primary" @click="showCentered = true">Open</button>
      <BsModal v-model="showCentered" title="Centered" size="lg" centered>
        <p>Vertically centered via the <code>centered</code> prop.</p>
      </BsModal>
    </section>

    <section>
      <h3 class="h5">Scrollable body</h3>
      <p class="text-body-secondary small mb-3">
        The body scrolls independently of the viewport when content overflows.
      </p>
      <button class="btn btn-outline-primary" @click="showScrollable = true">Open</button>
      <BsModal v-model="showScrollable" title="Long content" scrollable>
        <p v-for="n in 30" :key="n">Paragraph {{ n }} — {{ 'lorem ipsum '.repeat(12) }}</p>
      </BsModal>
    </section>

    <section>
      <h3 class="h5">Static backdrop</h3>
      <p class="text-body-secondary small mb-3">
        Clicking the backdrop does not dismiss; use the footer buttons.
      </p>
      <button class="btn btn-outline-primary" @click="showStatic = true">Open</button>
      <BsModal v-model="showStatic" title="Static backdrop" static-backdrop>
        <p>The backdrop click is a no-op while this is open.</p>
        <template #footer>
          <button class="btn btn-secondary" @click="showStatic = false">Close</button>
        </template>
      </BsModal>
    </section>

    <section>
      <h3 class="h5">Fullscreen</h3>
      <button class="btn btn-outline-primary" @click="showFullscreen = true">Open</button>
      <BsModal v-model="showFullscreen" title="Fullscreen" fullscreen>
        <p>Takes the entire viewport. Useful for mobile-first flows.</p>
      </BsModal>
    </section>

    <section class="border-top pt-4">
      <h3 class="h5">No fade, no backdrop, no Escape</h3>
      <p class="text-body-secondary small mb-3">
        <code>no-fade</code>, <code>:backdrop="false"</code> and <code>:keyboard="false"</code> map
        to Bootstrap's options. With no title and <code>no-close-button</code>, no header is
        rendered. The default slot receives <code>hide</code>.
      </p>
      <button class="btn btn-outline-primary" @click="showPlain = true">Open</button>
      <BsModal
        id="plain-modal"
        v-model="showPlain"
        no-fade
        no-close-button
        :backdrop="false"
        :keyboard="false"
      >
        <template #default="{hide}">
          <p>Opens at once, leaves the page visible, and ignores Escape.</p>
          <button class="btn btn-secondary" @click="hide">Close</button>
        </template>
      </BsModal>
    </section>

    <section>
      <h3 class="h5">Lazy content</h3>
      <p class="text-body-secondary small mb-3">
        With <code>lazy</code>, the slots are rendered only while the modal is open, so their state
        starts fresh every time.
      </p>
      <button class="btn btn-outline-primary" @click="showLazy = true">Open</button>
      <BsModal id="lazy-modal" v-model="showLazy" title="Lazy" lazy>
        <input class="form-control" placeholder="Type, close and reopen: this is empty again" />
      </BsModal>
    </section>

    <section>
      <h3 class="h5">Cancelling <code>hide</code></h3>
      <p class="text-body-secondary small mb-3">
        A <code>@hide</code> listener can call <code>preventDefault()</code>. The modal stays open
        and <code>v-model</code> stays <code>true</code>:
        <code>{{ showGuarded }}</code>
      </p>
      <button class="btn btn-outline-primary" @click="showGuarded = true">Open</button>
      <BsModal
        id="guarded-modal"
        v-model="showGuarded"
        title="Unsaved changes"
        @hide="onGuardedHide"
      >
        <div class="form-check">
          <input id="allow-close" v-model="allowClose" class="form-check-input" type="checkbox" />
          <label class="form-check-label" for="allow-close">Allow this modal to close</label>
        </div>
        <template #footer>
          <button class="btn btn-secondary" @click="showGuarded = false">Close</button>
        </template>
      </BsModal>
    </section>

    <section class="border-top pt-4">
      <h3 class="h5">Programmatic: <code>useModal().show(id)</code></h3>
      <p class="text-body-secondary small mb-3">
        Opens a modal by its <code>id</code>, for a trigger that does not share state with it.
        Attributes such as <code>id</code> land on the <code>.modal</code> element.
      </p>
      <button class="btn btn-outline-primary" @click="modal.show('by-id-modal')">
        show('by-id-modal')
      </button>
      <BsModal id="by-id-modal" title="Opened by id">
        <p>No <code>v-model</code> is bound to this modal.</p>
        <template #footer>
          <button class="btn btn-secondary" @click="modal.hide('by-id-modal')">
            hide('by-id-modal')
          </button>
        </template>
      </BsModal>
    </section>

    <section>
      <h3 class="h5">Programmatic: <code>useModal().confirm()</code></h3>
      <p class="text-body-secondary small mb-3">
        Promise-based API — resolves to <code>'confirm'</code> or <code>'cancel'</code>. A string
        body is rendered as text; pass a VNode or a render function for markup.
      </p>
      <button class="btn btn-danger" @click="handleConfirmDelete">Delete item…</button>
    </section>

    <section>
      <h3 class="h5">A confirmation over an open modal</h3>
      <p class="text-body-secondary small mb-3">
        <code>confirm()</code> can be called while a modal is open. The question takes the focus and
        Escape; the modal underneath stays open and gets them back afterwards.
      </p>
      <button id="open-editor" class="btn btn-outline-primary" @click="showEditor = true">
        Open editor
      </button>
      <BsModal id="editor" v-model="showEditor" title="Editor">
        <input class="form-control" placeholder="Type something" />
        <template #footer>
          <button id="editor-discard" class="btn btn-outline-danger" @click="handleDiscard">
            Discard…
          </button>
          <button class="btn btn-primary" @click="showEditor = false">Save</button>
        </template>
      </BsModal>
    </section>

    <section>
      <h3 class="h5">Programmatic: <code>useModal().alert()</code></h3>
      <p class="text-body-secondary small mb-3">A message with a single button.</p>
      <button class="btn btn-outline-primary" @click="handleAlert">Show alert</button>
    </section>
  </div>
</template>
