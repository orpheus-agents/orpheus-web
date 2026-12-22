import { onUnmounted } from 'vue'

const DELAY = 300

/** Applies a text filter once typing pauses; leaving the page drops the pending change. */
export function useTypingDelay(apply: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined
  const cancel = () => clearTimeout(timer)
  function restart() {
    cancel()
    timer = setTimeout(apply, DELAY)
  }
  onUnmounted(cancel)
  return { restart, cancel }
}
