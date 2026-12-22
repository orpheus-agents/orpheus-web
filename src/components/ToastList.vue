<script setup lang="ts">
import { Check, TriangleAlert, X } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import type { Toast } from '../composables/useToasts'
defineProps<{ toasts: readonly Toast[] }>()
defineEmits<{ dismiss: [id: number]; hold: [id: number]; release: [id: number] }>()
const { t } = useI18n()
</script>
<template>
  <div class="toasts" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts" :key="toast.id" class="toast" :data-kind="toast.kind"
        @mouseenter="$emit('hold', toast.id)" @mouseleave="$emit('release', toast.id)" @focusin="$emit('hold', toast.id)" @focusout="$emit('release', toast.id)"
      >
        <span class="toast-mark"><component :is="toast.kind === 'error' ? TriangleAlert : Check" class="size-5" aria-hidden="true" /></span>
        <span class="min-w-0 grow py-3 text-sm font-semibold wrap-break-word">{{ toast.message }}</span>
        <button type="button" class="toast-close" :aria-label="t('common.dismiss')" @click="$emit('dismiss', toast.id)">
          <X class="size-4" aria-hidden="true" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
