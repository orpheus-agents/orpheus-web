<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { RouteLocationRaw } from 'vue-router'
import { usePinnedBar } from '../composables/usePinnedBar'
import { useUnsavedChanges } from '../composables/useUnsavedChanges'
/** `create` names the button of a new record; `back` is where its Cancel leads. */
const props = defineProps<{ dirty: boolean; pending: boolean; saveDisabled?: boolean; create?: string; back?: RouteLocationRaw; pendingLabel?: string }>()
const emit = defineEmits<{ submit: []; reset: [] }>()
const { t } = useI18n()
const root = ref<HTMLFormElement>()
const bar = ref<HTMLElement>()
let submitted: HTMLElement | null = null
useUnsavedChanges(() => props.dirty)
/** Leads to the first rejected field, or gives focus back to where the form was submitted from. */
async function settle() {
  await nextTick()
  const invalid = root.value?.querySelector<HTMLElement>('[aria-invalid="true"]:not(:disabled)')
    ?? root.value?.querySelector<HTMLElement>('.field-error')
  if (invalid) {
    if (invalid.matches('.field-error')) invalid.tabIndex = -1
    invalid.focus({ preventScroll: true })
    invalid.scrollIntoView?.({ block: 'center' })
  } else if (submitted?.isConnected && document.activeElement === document.body) submitted.focus({ preventScroll: true })
}
function submit() {
  submitted = document.activeElement as HTMLElement | null
  emit('submit')
  if (!props.pending) void settle()
}
/** A browser leaves a focused field where it is when only the pinned bar covers it. A mouse press on a button must not move the page. */
function uncover(target: EventTarget | null) {
  if (props.dirty && target instanceof HTMLElement && target.matches(':focus-visible')) target.scrollIntoView?.({ block: 'nearest' })
}
/** The first edit pins the bar, and a wrapped button makes it taller: either may cover the field being edited. */
usePinnedBar(bar, () => props.dirty, (element) => {
  const active = document.activeElement
  if (!active || !root.value?.contains(active) || element.contains(active)) return
  const [field, cover] = [active.getBoundingClientRect(), element.getBoundingClientRect()]
  if (field.bottom > cover.top && field.top < cover.bottom) uncover(active)
})
watch(() => props.pending, (pending) => { if (!pending) void settle() })
</script>
<template>
  <form ref="root" class="panel" novalidate autocomplete="off" @submit.prevent="submit">
    <fieldset :disabled="pending" class="min-w-0" @focusin="uncover($event.target)"><slot /></fieldset>
    <!-- The bar follows the reader only while there is something to save. -->
    <div ref="bar" class="form-actions" :class="{ pinned: dirty }">
      <button type="submit" class="button-primary" :disabled="pending || saveDisabled || (!create && !dirty)">
        {{ pending ? pendingLabel ?? t('catalog.saving') : create ?? t('catalog.save') }}
      </button>
      <slot name="actions">
        <RouterLink v-if="back" :to="back" class="button">{{ t('templates.cancel') }}</RouterLink>
        <button v-else-if="dirty" type="button" class="button" :disabled="pending" @click="emit('reset')">{{ t('catalog.discard') }}</button>
      </slot>
    </div>
  </form>
</template>
