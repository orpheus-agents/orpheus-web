<script setup lang="ts">
import { useId } from 'vue'
import { useI18n } from 'vue-i18n'
const active = defineModel<boolean>({ required: true })
defineProps<{ hint: string }>()
const { t } = useI18n()
const id = useId()
</script>
<template>
  <div class="flex items-start gap-3">
    <input :id="id" v-model="active" type="checkbox" class="mt-0.5 h-4 w-4 accent-ink" :aria-describedby="`${id}-hint`">
    <div>
      <label :for="id" class="block text-sm">{{ t('templates.active') }}</label>
      <p :id="`${id}-hint`" class="text-xs text-muted">{{ hint }}</p>
    </div>
  </div>
</template>
