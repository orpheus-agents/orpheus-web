import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const sources = new Set<() => boolean>()
const unsaved = () => [...sources].some((dirty) => dirty())

/** Registers a form whose edits must not be lost by leaving the page. */
export function useUnsavedChanges(dirty: () => boolean) {
  sources.add(dirty)
  onUnmounted(() => sources.delete(dirty))
}
/** Call before navigating away from a record that was just created or deleted: its form no longer matters. */
export function forgetUnsavedChanges() { sources.clear() }

/** One guard for the whole application: asks before a navigation or a reload drops edits. */
export function useUnsavedGuard() {
  const router = useRouter()
  const asking = ref(false)
  let settle: ((leave: boolean) => void) | undefined
  function answer(leave: boolean) {
    asking.value = false
    settle?.(leave)
    settle = undefined
  }
  const stop = router.beforeEach((to, from) => {
    // Query changes stay on the same screen and keep its forms.
    if (to.path === from.path || !unsaved()) return true
    answer(false)
    asking.value = true
    return new Promise<boolean>((resolve) => { settle = resolve })
  })
  function beforeUnload(event: BeforeUnloadEvent) { if (unsaved()) event.preventDefault() }
  onMounted(() => window.addEventListener('beforeunload', beforeUnload))
  onUnmounted(() => {
    stop()
    answer(false)
    window.removeEventListener('beforeunload', beforeUnload)
  })
  return { asking, answer }
}
