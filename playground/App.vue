<script setup lang="ts">
import {ref} from 'vue'

import 'bootstrap/dist/css/bootstrap.min.css'
import {BsToaster} from '../src/toast/index'
import CollapseExamples from './examples/CollapseExamples.vue'
import DropdownExamples from './examples/DropdownExamples.vue'
import ModalExamples from './examples/ModalExamples.vue'
import OffcanvasExamples from './examples/OffcanvasExamples.vue'
import PopoverExamples from './examples/PopoverExamples.vue'
import ToastExamples from './examples/ToastExamples.vue'
import TooltipExamples from './examples/TooltipExamples.vue'

const tabs = [
  {id: 'dropdown', label: 'Dropdown', component: DropdownExamples},
  {id: 'modal', label: 'Modal', component: ModalExamples},
  {id: 'offcanvas', label: 'Offcanvas', component: OffcanvasExamples},
  {id: 'toast', label: 'Toast', component: ToastExamples},
  {id: 'collapse', label: 'Collapse', component: CollapseExamples},
  {id: 'tooltip', label: 'Tooltip', component: TooltipExamples},
  {id: 'popover', label: 'Popover', component: PopoverExamples},
] as const

type TabId = (typeof tabs)[number]['id']

const active = ref<TabId>('dropdown')
</script>

<template>
  <div class="container py-4">
    <header class="mb-4">
      <h1 class="h3 mb-1">bootstrap-vue-lite Playground</h1>
      <p class="text-body-secondary mb-0">Live examples for each component.</p>
    </header>

    <ul class="nav nav-tabs mb-4">
      <li v-for="t in tabs" :key="t.id" class="nav-item">
        <a
          href="#"
          class="nav-link"
          :class="{active: active === t.id}"
          @click.prevent="active = t.id"
        >
          {{ t.label }}
        </a>
      </li>
    </ul>

    <template v-for="t in tabs" :key="t.id">
      <component :is="t.component" v-if="active === t.id" />
    </template>

    <!-- Renders every toast pushed through useToast(), from any tab. -->
    <BsToaster position="bottom-end" />
  </div>
</template>
