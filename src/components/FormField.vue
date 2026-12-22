<script setup lang="ts">
import { computed, useId, useSlots } from 'vue'
/** `repeated` keeps the label for assistive technology only: the first row of a list already shows it. */
const props = defineProps<{ label: string; hint?: string; error?: string; repeated?: boolean }>()
const id = useId()
const slots = useSlots()
const attrs = computed(() => ({
  id,
  'aria-invalid': !!props.error,
  'aria-describedby': [(props.hint || slots.hint) && `${id}-hint`, props.error && `${id}-error`].filter(Boolean).join(' ') || undefined,
}))
</script>
<template>
  <div class="min-w-0">
    <label :for="id" class="field-label" :class="{ 'sm:sr-only': repeated }">{{ label }}</label>
    <slot :attrs="attrs" />
    <p v-if="hint || $slots.hint" :id="`${id}-hint`" class="field-hint"><slot name="hint">{{ hint }}</slot></p>
    <p v-if="error" :id="`${id}-error`" class="field-error">{{ error }}</p>
  </div>
</template>
