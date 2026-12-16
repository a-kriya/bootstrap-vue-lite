import {reactive} from 'vue'

import type {ToastEntry, ToastOptions} from './types'

// Module-level singleton queue — shared across all useToast() calls
const queue = reactive<ToastEntry[]>([])
let nextId = 0

/**
 * Programmatic toast API.
 *
 * Usage:
 *   const toast = useToast()
 *   toast.success('Saved!')
 *   toast.error('Something went wrong')
 *
 * The queue is rendered by `<BsToaster>`; mount one in the app. An entry stays in the queue
 * until its toast has finished hiding, whether it timed out, was closed or was dismissed.
 */
export function useToast() {
  function push(opts: ToastOptions): number {
    const id = ++nextId
    queue.push({...opts, id, show: true})
    return id
  }

  /** Hides a toast. It leaves the queue when its hide transition ends. */
  function dismiss(id: number) {
    const entry = queue.find((t) => t.id === id)
    if (entry) entry.show = false
  }

  /** Takes a toast out of the queue at once, without a transition. */
  function remove(id: number) {
    const idx = queue.findIndex((t) => t.id === id)
    if (idx !== -1) queue.splice(idx, 1)
  }

  function clear() {
    queue.splice(0, queue.length)
  }

  const success = (body: string, o?: Partial<ToastOptions>) =>
    push({body, variant: 'success', title: 'Success', ...o})

  const error = (body: string, o?: Partial<ToastOptions>) =>
    push({body, variant: 'danger', title: 'Error', ...o})

  const info = (body: string, o?: Partial<ToastOptions>) =>
    push({body, variant: 'info', title: 'Info', ...o})

  const warning = (body: string, o?: Partial<ToastOptions>) =>
    push({body, variant: 'warning', title: 'Warning', ...o})

  return {push, dismiss, remove, clear, success, error, info, warning, queue}
}
