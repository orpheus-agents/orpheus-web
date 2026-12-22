import { inject, onUnmounted, provide, readonly, ref, type InjectionKey } from 'vue'

export type ToastKind = 'success' | 'error'
type Source = symbol | string
export type Toast = { id: number; kind: ToastKind; message: string; source: Source }
/** A failure takes longer to read and to act on. */
const LIFETIME: Record<ToastKind, number> = { success: 5000, error: 12_000 }
const key: InjectionKey<ReturnType<typeof provideToasts>> = Symbol('toasts')
export function provideToasts() {
  const toasts = ref<Toast[]>([])
  const timers = new Map<number, ReturnType<typeof setTimeout>>()
  const held = new Set<number>()
  let nextId = 0
  function start({ id, kind }: Toast) {
    clearTimeout(timers.get(id))
    timers.set(id, setTimeout(() => dismiss(id), LIFETIME[kind]))
  }
  function drop(unwanted: (toast: Toast) => boolean) {
    const removed: number[] = []
    toasts.value = toasts.value.filter((toast) => {
      if (!unwanted(toast)) return true
      clearTimeout(timers.get(toast.id))
      timers.delete(toast.id)
      // A removed element never reports that the pointer or the focus has left it.
      removed.push(toast.id)
      return false
    })
    removed.forEach(release)
  }
  const dismiss = (id: number) => drop((toast) => toast.id === id)
  /** The latest outcome of an operation replaces its previous one; failures of other operations stay. */
  function push(source: Source, kind: ToastKind, message: string) {
    drop((toast) => toast.source === source || (kind === 'success' && toast.kind === kind && toast.message === message))
    const toast = { id: ++nextId, kind, message, source }
    toasts.value.push(toast)
    if (!held.size) start(toast)
  }
  function clear(source: Source) {
    drop((toast) => toast.source === source)
  }
  /** Keeps all messages on the page while the reader points at one of them; a removed one may still be fading out. */
  function hold(id: number) {
    if (!toasts.value.some((toast) => toast.id === id)) return
    held.add(id)
    timers.forEach(clearTimeout)
  }
  function release(id: number) {
    if (held.delete(id) && !held.size) toasts.value.forEach(start)
  }
  const api = { toasts: readonly(toasts), push, clear, dismiss, hold, release }
  provide(key, api)
  onUnmounted(() => {
    timers.forEach(clearTimeout)
    timers.clear()
  })
  return api
}
/** Reports one operation. Call it once for each independent action, so that none hides the failure of another. */
export function useToasts(source: Source = Symbol('operation')) {
  const api = inject(key)
  if (!api) throw new Error('Toast provider is missing')
  return {
    push: (kind: ToastKind, message: string) => api.push(source, kind, message),
    clear: () => api.clear(source),
  }
}
