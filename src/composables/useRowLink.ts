import { useRouter, type RouteLocationRaw } from 'vue-router'

/** Opens a whole row or card. Nested links and controls handle their own clicks; selecting text is not a click. */
export function useRowLink() {
  const router = useRouter()
  return (to: RouteLocationRaw, event: MouseEvent) => {
    if ((event.target as HTMLElement).closest('a, button, input, label') || window.getSelection()?.toString()) return
    if (event.metaKey || event.ctrlKey) window.open(router.resolve(to).href, '_blank', 'noopener')
    else void router.push(to)
  }
}
