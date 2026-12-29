# bootstrap-vue-lite

> Lightweight Vue wrappers for Bootstrap JS components

## Demo

Live playground: **https://a-kriya.github.io/bootstrap-vue-lite/**

## Philosophy

Unlike monolithic Bootstrap + Vue libraries, this package is built around a
**simple import → use** workflow.

Each component is a standalone module with zero global state, designed to
mirror Bootstrap’s JavaScript behavior while fitting naturally into Vue’s
composition or options APIs.

## Install

```bash
npm install bootstrap-vue-lite bootstrap@5.3
```

Don't forget to import Bootstrap CSS in your entry file:

```ts
import 'bootstrap/dist/css/bootstrap.min.css'
```

## Usage

### Option 1: Direct Import (local usage)

```vue
<script setup lang="ts">
import {BsModal} from 'bootstrap-vue-lite/modal'
import {ref} from 'vue'

const show = ref(false)
</script>

<template>
  <button @click="show = true">Open</button>
  <BsModal v-model="show" title="Hello">
    <p>Modal content here.</p>
  </BsModal>
</template>
```

### Option 2: Plugin (global registration)

```ts
import {ModalPlugin} from 'bootstrap-vue-lite/modal'
import {createApp} from 'vue'

const app = createApp(App)
app.use(ModalPlugin)
```

### Option 3: Composable (programmatic)

```ts
import {useCollapse} from 'bootstrap-vue-lite/collapse'
import {useModal} from 'bootstrap-vue-lite/modal'
import {useToast} from 'bootstrap-vue-lite/toast'

const toast = useToast()
const modal = useModal()
const collapse = useCollapse()

toast.success('It worked!')

const result = await modal.confirm({
  title: 'Are you sure?',
  body: 'This cannot be undone.',
  confirmText: 'Delete',
  confirmVariant: 'danger',
})
// result is 'confirm' | 'cancel'

await modal.alert({title: 'Done', body: 'The export has finished.'})

// Open or close a component by its element id, from anywhere
modal.show('settings') // <BsModal id="settings">
collapse.toggle('details') // <BsCollapse id="details">
```

Toasts pushed through `useToast()` are rendered by `<BsToaster>`. Mount one in your app:

```vue
<BsToaster position="top-end" />
```

A string passed as the `body` of `confirm()` or `alert()` is shown as text. Pass a VNode or a
render function for markup.

A modal can be opened while another one is open, for example `confirm()` called from inside a
modal. The new one takes the focus and the Escape key; the one underneath cannot be used until
it closes, and then gets the focus back.

`BsOffcanvas` takes the same `v-model`, `title`, `lazy` and `backdrop` as `BsModal`, plus
`placement` (`start`, `end`, `top`, `bottom`) and Bootstrap's `scroll`. Opening a modal over an
open offcanvas is not supported: both trap the focus.

### Option 4: Directive

```vue
<script setup lang="ts">
import {vBsPopover} from 'bootstrap-vue-lite/popover'
import {vBsTooltip} from 'bootstrap-vue-lite/tooltip'
</script>

<template>
  <button v-bs-tooltip="'Saves the document'">Save</button>
  <button v-bs-tooltip.bottom="{title: label, customClass: 'wide'}">Options</button>
  <button v-bs-tooltip title="Read from the title attribute">Title</button>
  <button v-bs-popover.hover="{title: 'Heads up', content: 'Popover body'}">Info</button>
</template>
```

The value is a string (the tooltip's title, the popover's content) or an object of Bootstrap's
own options, plus `disabled` and `interactive`. Modifiers set the placement (`top`, `bottom`,
`left`, `right`, `auto`), the triggers (`hover`, `focus`, `click`, `manual`), `html` and
`interactive`. Titles and content are reactive, also while the tip is showing. In the Options
API, register a directive with `directives: {BsTooltip: vBsTooltip}`, or globally with
`app.use(TooltipPlugin)`.

Two things go beyond Bootstrap's own options:

- A placement can line the tip up with one end of the element instead of its middle: a side
  followed by `-start` or `-end`, as in `v-bs-tooltip.bottom-end` or `{placement: 'top-start'}`.
- `interactive` keeps the tip open while the pointer is over it, so that its text can be
  selected and its links followed. Such a tip hides a moment (100 ms) after the pointer leaves,
  which is the time the pointer has to get from the element to the tip.

## Components

| Package      | Components                                 | Directive      | Composable      |
| ------------ | ------------------------------------------ | -------------- | --------------- |
| `/collapse`  | `BsCollapse`                               | —              | `useCollapse()` |
| `/dropdown`  | `BsDropdown`, `BsDropdownItem`             | —              | —               |
| `/modal`     | `BsModal`                                  | —              | `useModal()`    |
| `/offcanvas` | `BsOffcanvas`                              | —              | —               |
| `/popover`   | —                                          | `v-bs-popover` | —               |
| `/toast`     | `BsToast`, `BsToastContainer`, `BsToaster` | —              | `useToast()`    |
| `/tooltip`   | —                                          | `v-bs-tooltip` | —               |

Every component that wraps a Bootstrap JS instance exposes a `data-status` attribute
on its root element reflecting the current transition state (`show` / `shown` /
`hide` / `hidden`, plus `hide-prevented` on modals and offcanvases). This is useful for CSS
targeting and E2E tests. The directives set `data-tooltip-status` and
`data-popover-status` on their host element instead, since that element may already
carry a component's `data-status`.

## Upgrading from 0.1

- `useModal().confirm()` renders a string `body` as text, not HTML. Pass a VNode or a render
  function for markup.
- The `useToast()` queue no longer empties itself on a timer. Render it with `<BsToaster>`,
  or, if you render it yourself, call `remove(id)` on each toast's `hidden` event. `dismiss(id)`
  now hides the toast with its transition; `remove(id)` takes it out at once.
- Attributes on `BsModal` and `BsToastContainer` (`id`, `class`, `data-*`) now land on the
  `.modal` and `.toast-container` elements. They were dropped before.
- `BsDropdown`'s unused `split` prop is removed.
- `BsDropdownItem` wraps dividers and headers in an `<li>`, and an item with a real `href` now
  navigates.
- A `BsCollapse` whose model starts `true` is rendered open instead of animating open on mount.

## License

MIT
