import { onScopeDispose, watch, type Ref } from 'vue'

const heights = new Map<HTMLElement, number>()
/** The page may hold several forms; the tallest pinned bar decides how much room to keep. */
function publish() {
  const style = document.documentElement.style
  if (heights.size) style.setProperty('--pinned-bar', `${Math.max(...heights.values())}px`)
  else style.removeProperty('--pinned-bar')
}
/**
 * Publishes the real height of a pinned bar as `--pinned-bar`: buttons wrap differently in every language and width.
 * `resized` runs after each measurement, including the one made when the bar becomes pinned.
 */
export function usePinnedBar(bar: Ref<HTMLElement | undefined>, pinned: () => boolean, resized: (bar: HTMLElement) => void) {
  let release = () => {}
  watch([bar, pinned], ([element, active]) => {
    release()
    release = () => {}
    if (!element || !active || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      heights.set(element, element.offsetHeight)
      publish()
      resized(element)
    })
    observer.observe(element)
    release = () => {
      observer.disconnect()
      heights.delete(element)
      publish()
    }
  }, { immediate: true, flush: 'post' })
  onScopeDispose(() => release())
}
