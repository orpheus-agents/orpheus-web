<script setup lang="ts">
import { onMounted, ref, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
// The native modal traps focus, closes on Escape and returns focus to the control that opened it.
const open = defineModel<boolean>({ required: true })
const props = defineProps<{ title: string; hint: string; warning?: string; action: string; cancel?: string; pending?: boolean; danger?: boolean }>()
const emit = defineEmits<{ confirm: [] }>()
const { t } = useI18n()
const id = useId()
const dialog = ref<HTMLDialogElement>()
function sync() {
  if (open.value === !!dialog.value?.open) return
  if (open.value) dialog.value?.showModal()
  else dialog.value?.close()
}
onMounted(sync)
watch(open, sync, { flush: 'post' })
function dismiss(event: Event) {
  if (props.pending) event.preventDefault()
  else open.value = false
}
</script>
<template>
  <dialog
    ref="dialog" role="alertdialog" :aria-labelledby="`${id}-title`" :aria-describedby="`${id}-hint`"
    class="m-auto w-[min(28rem,calc(100vw-2.5rem))] border border-line bg-surface-raised p-0 text-ink backdrop:bg-term/60"
    @cancel="dismiss" @close="open = false" @click.self="dismiss"
  >
    <div v-if="open" class="space-y-4 p-6">
      <h2 :id="`${id}-title`" class="panel-title wrap-anywhere">{{ title }}</h2>
      <div :id="`${id}-hint`" class="space-y-2 text-sm">
        <p class="text-muted">{{ hint }}</p>
        <p v-if="warning" class="text-danger-ink">{{ warning }}</p>
      </div>
      <div class="flex flex-wrap gap-3 pt-2">
        <button type="button" :class="danger ? 'button-danger' : 'button-primary'" :disabled="pending" @click="emit('confirm')">{{ action }}</button>
        <button type="button" class="button" autofocus :disabled="pending" @click="open = false">{{ cancel ?? t('templates.cancel') }}</button>
      </div>
    </div>
  </dialog>
</template>
